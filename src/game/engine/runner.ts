import type { Question } from "../data/questions";
import PythonWorker from "./python.worker?worker";

export type RunResult = {
  status: "ok" | "error" | "timeout";
  stdout: string;
  stderr: string;
  codeIssues?: string[];
};

/** How long learner code may run before we treat it as an infinite loop. */
const EXEC_TIMEOUT_MS = 8000;
/** How long the Pyodide runtime may take to download and boot on first run.
 *  Pyodide pulls ~15MB of WASM + the Python stdlib zip, so give it room. */
const LOAD_TIMEOUT_MS = 120000;

interface Pending {
  resolve: (result: RunResult) => void;
  timer: number;
}

interface WorkerMessage {
  type?: "ready" | "load-error";
  message?: string;
  id?: number;
  result?: RunResult;
}

let worker: Worker | null = null;
let readyPromise: Promise<void> | null = null;
let resolveReady: (() => void) | null = null;
let rejectReady: ((reason: Error) => void) | null = null;
let loadTimer = 0;
let seq = 0;
const pending = new Map<number, Pending>();

function settlePending(message: string) {
  for (const [id, entry] of pending) {
    window.clearTimeout(entry.timer);
    entry.resolve({ status: "error", stdout: "", stderr: message });
    pending.delete(id);
  }
}

function disposeWorker() {
  if (worker) worker.terminate();
  window.clearTimeout(loadTimer);
  worker = null;
  readyPromise = null;
  resolveReady = null;
  rejectReady = null;
}

function getWorker(): { worker: Worker; ready: Promise<void> } {
  if (worker && readyPromise) return { worker, ready: readyPromise };

  // Create lazily on the client; this module is also imported during SSR.
  worker = new PythonWorker();

  readyPromise = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
    loadTimer = window.setTimeout(
      () =>
        reject(
          new Error(
            "The Python engine is still loading (first run downloads ~15MB). Wait a moment and try again.",
          ),
        ),
      LOAD_TIMEOUT_MS,
    );
  });

  worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
    const data = event.data;
    if (data?.type === "ready") {
      window.clearTimeout(loadTimer);
      resolveReady?.();
      return;
    }
    if (data?.type === "load-error") {
      rejectReady?.(new Error(data.message || "The Python engine failed to load."));
      return;
    }
    if (typeof data?.id === "number" && data.result) {
      const entry = pending.get(data.id);
      if (entry) {
        window.clearTimeout(entry.timer);
        pending.delete(data.id);
        entry.resolve(data.result);
      }
    }
  };

  worker.onerror = (err) => {
    console.error("[py-engine] worker error:", err.message, err.filename, err.lineno);
    const message = err.message
      ? `The Python engine failed to start: ${err.message}`
      : "The Python engine failed to start.";
    rejectReady?.(new Error(message));
    settlePending(message);
    disposeWorker();
  };

  return { worker, ready: readyPromise };
}

export async function warmPythonEngine(): Promise<void> {
  if (typeof Worker === "undefined") {
    throw new Error("This browser cannot run Python (no Web Worker support).");
  }
  const { ready } = getWorker();
  try {
    await ready;
  } catch (err) {
    disposeWorker();
    throw err;
  }
}

export async function runCode(code: string, q: Question): Promise<RunResult> {
  if (typeof Worker === "undefined") {
    return {
      status: "error",
      stdout: "",
      stderr: "This browser cannot run Python (no Web Worker support).",
    };
  }

  let engine: { worker: Worker; ready: Promise<void> };
  try {
    engine = getWorker();
  } catch (err) {
    return {
      status: "error",
      stdout: "",
      stderr: err instanceof Error ? err.message : "The Python engine failed to start.",
    };
  }
  const { worker: w, ready } = engine;
  try {
    await ready;
  } catch (err) {
    disposeWorker();
    return {
      status: "error",
      stdout: "",
      stderr: err instanceof Error ? err.message : "The Python engine failed to start.",
    };
  }

  const id = ++seq;
  const test = q.test.kind === "stdout" ? q.test : undefined;
  return new Promise<RunResult>((resolve) => {
    const timer = window.setTimeout(() => {
      pending.delete(id);
      // The worker is stuck (likely an infinite loop) — kill and respawn it.
      disposeWorker();
      resolve({ status: "timeout", stdout: "", stderr: "" });
    }, EXEC_TIMEOUT_MS);
    pending.set(id, { resolve, timer });
    w.postMessage({
      id,
      code,
      stdin: test?.stdin ?? "",
      requirements: test?.requirements ?? [],
    });
  });
}
