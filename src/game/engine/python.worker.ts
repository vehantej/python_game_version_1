import type { RunResult } from "./runner";
import type { CodeRequirement } from "../data/questions";

const PYODIDE_VERSION = "0.28.3";
const BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

interface PyodideApi {
  globals: { set: (key: string, value: unknown) => void; get: (key: string) => unknown };
  runPython: (code: string) => unknown;
}

declare const loadPyodide: (opts: { indexURL: string }) => Promise<PyodideApi>;

const ctx = self as DedicatedWorkerGlobalScope;

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));

let pyodidePromise: Promise<PyodideApi> | null = null;
let ready = false;

async function loadPyodideApi(): Promise<PyodideApi> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const { loadPyodide } = await import(/* @vite-ignore */ `${BASE}pyodide.mjs`);
      return loadPyodide({ indexURL: BASE });
    })();
  }
  const py = await pyodidePromise;
  if (!ready) {
    ready = true;
    ctx.postMessage({ type: "ready" });
  }
  return py;
}

void loadPyodideApi().catch((err) => {
  ctx.postMessage({ type: "load-error", message: errorMessage(err) });
});

// Runs the learner's code with stdout/stderr captured, then exposes the results
// back to JS via globals. exec() keeps the learner's namespace isolated.
const RUNNER = `
import ast, io, json, sys, traceback
_out = io.StringIO()
_err = io.StringIO()
_old_out, _old_err, _old_in = sys.stdout, sys.stderr, sys.stdin
sys.stdout, sys.stderr = _out, _err
sys.stdin = io.StringIO(_pa_stdin)
_status = "ok"
_issues = []

def _target_has_name(target, name):
    if isinstance(target, ast.Name):
        return target.id == name
    if isinstance(target, (ast.Tuple, ast.List)):
        return any(_target_has_name(item, name) for item in target.elts)
    return False

try:
    _tree = ast.parse(_pa_user_code, filename="terminal.py")
    for _requirement in json.loads(_pa_requirements_json):
        if _requirement.get("kind") != "assigned-and-printed":
            continue
        _name = _requirement["name"]
        _assigned = False
        _printed = False
        for _node in ast.walk(_tree):
            if isinstance(_node, ast.Assign):
                _targets = _node.targets
                _assigned = _assigned or (
                    any(_target_has_name(_target, _name) for _target in _targets)
                )
            elif isinstance(_node, ast.AnnAssign):
                _assigned = _assigned or (
                    _target_has_name(_node.target, _name)
                )
            if isinstance(_node, ast.Call) and isinstance(_node.func, ast.Name) and _node.func.id == "print":
                _values = _node.args + [_keyword.value for _keyword in _node.keywords]
                _printed = _printed or any(
                    isinstance(_child, ast.Name) and _child.id == _name
                    for _value_node in _values
                    for _child in ast.walk(_value_node)
                )
        if not _assigned:
            _issues.append("Assign " + _name + " to the requested value.")
        if not _printed:
            _issues.append("Use " + _name + " in print().")
    exec(compile(_tree, "terminal.py", "exec"), {})
except SystemExit:
    pass
except BaseException:
    _status = "error"
    traceback.print_exc()
finally:
    sys.stdout, sys.stderr = _old_out, _old_err
    sys.stdin = _old_in
_pa_out = _out.getvalue()
_pa_err = _err.getvalue()
_pa_status = _status
_pa_issues_json = json.dumps(_issues)
`;

ctx.onmessage = async (
  event: MessageEvent<{
    id: number;
    code: string;
    stdin?: string;
    requirements?: CodeRequirement[];
  }>,
) => {
  const { id, code, stdin = "", requirements = [] } = event.data;
  const result: RunResult = { status: "ok", stdout: "", stderr: "" };
  let py: PyodideApi;
  try {
    py = await loadPyodideApi();
  } catch (err) {
    ctx.postMessage({ type: "load-error", message: errorMessage(err) });
    return;
  }
  try {
    py.globals.set("_pa_user_code", code);
    py.globals.set("_pa_stdin", stdin);
    py.globals.set("_pa_requirements_json", JSON.stringify(requirements));
    py.runPython(RUNNER);
    result.status = py.globals.get("_pa_status") === "error" ? "error" : "ok";
    result.stdout = String(py.globals.get("_pa_out") ?? "");
    result.stderr = String(py.globals.get("_pa_err") ?? "");
    const issues = JSON.parse(String(py.globals.get("_pa_issues_json") ?? "[]"));
    if (Array.isArray(issues) && issues.every((issue) => typeof issue === "string")) {
      result.codeIssues = issues;
    }
  } catch (err) {
    result.status = "error";
    result.stderr = errorMessage(err);
  }
  ctx.postMessage({ id, result });
};
