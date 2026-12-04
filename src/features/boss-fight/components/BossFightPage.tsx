import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Diamond, Maximize, Volume2, VolumeX, Smartphone, Play, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { preload, type SpriteMap } from '../assets';
import { Engine, type HudState } from '../game/engine';
import { GameAudio } from '../game/audio';
import { drawArena, readPalette } from '../game/effects';
import { clampStones, victoryScore, victoryStars, type Action } from '../game/pip';
import { canEnter, readProgress, saveVictory } from '../progress';
import { mapUrl, mapBossDefeatedUrl } from '../runtime-urls';
import { Hud } from './Hud';
import { Controls } from './Controls';
import { ResultScreen } from './ResultScreen';
const initialHud: HudState={phase:'intro',hp:100,bossHp:240,time:99,stones:5,totalStones:5,cooldowns:{bite:0,tail:0,wind:0,spell:0,dodge:0},combo:0,message:'',paused:false,enraged:false,win:false,warning:false,finisher:false};
export function BossFightPage() {
 const stage=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),engine=useRef<Engine|null>(null),audio=useRef<GameAudio|null>(null),sprites=useRef<SpriteMap|null>(null);
 const [hud,setHud]=useState(initialHud),[scale,setScale]=useState(1),[portrait,setPortrait]=useState(false),[loading,setLoading]=useState(0),[error,setError]=useState(''),[lesson,setLesson]=useState(1),[debug,setDebug]=useState(false),[muted,setMuted]=useState(false),[guarded,setGuarded]=useState(false),[savedError,setSavedError]=useState('');
 const sync=()=>{if(engine.current)setHud(engine.current.hud());};
 const pause=()=>{const e=engine.current;if(e?.phase==='fight'){e.paused=!e.paused;e.moveLeft=false;e.moveRight=false;sync();}};
 const back=()=>{window.location.href=mapUrl(hud.phase==='over'&&!hud.win?victoryScore(hud.hp,hud.stones):undefined);};
 const start=()=>{audio.current?.unlock();engine.current?.start();sync();};
 const rematch=()=>{const count=engine.current?.totalStones??5;const next=new Engine(count,name=>audio.current?.play(name));next.portrait=portrait;engine.current=next;next.start();sync();};
 useEffect(()=>{
  const query=new URLSearchParams(window.location.search),n=Math.max(1,Math.min(99,Number(query.get('lesson'))||1));setLesson(n);const isDebug=query.get('debug')==='1';setDebug(isDebug);
  const progress=readProgress(),existing=progress[String(n)];const practice=query.has('stones')||!existing&&n===1;
  if(!canEnter(n,practice,progress)){setGuarded(true);return;}
  const count=clampStones(query.has('stones')?Number(query.get('stones')):existing?.stonesEarned??5);
  const a=new GameAudio();audio.current=a;const e=new Engine(count,name=>a.play(name));engine.current=e;setHud(e.hud());
  const resize=()=>{const width=window.innerWidth,height=window.innerHeight;const vertical=height>width;e.portrait=vertical;if(engine.current)engine.current.portrait=vertical;setPortrait(vertical);setScale(Math.min(width/1280,height/720));};resize();window.addEventListener('resize',resize);
  let disposed=false,frame=0,last=0,lastHud=0;
  preload(setLoading).then(({sprites:map,failed})=>{if(disposed)return;sprites.current=map;const critical=['bg-main','pip-idle','gloon-idle'] as const;const criticalFailed=failed.filter(k=>(critical as readonly string[]).includes(k));if(criticalFailed.length){setError(`The arena artwork could not load. Missing: ${criticalFailed.join(', ')}. Please try again.`);return;}if(failed.length)console.warn('[BossFight] some sprites failed to load:',failed.join(', '));const element=stage.current,context=canvas.current?.getContext('2d');if(!element||!context)return;const colors=readPalette(element);
   const loop=(now:number)=>{if(disposed)return;const current=engine.current;if(current){const elapsed=last?now-last:16;current.fps=Math.round(1000/Math.max(1,elapsed));current.step(elapsed);drawArena(context,map,current,colors,isDebug);if(now-lastHud>65){setHud(current.hud());lastHud=now;}}last=now;frame=requestAnimationFrame(loop);};frame=requestAnimationFrame(loop);
  }).catch(()=>{if(!disposed)setError('The arena artwork could not load. Please try again.');});
  const actions:Record<string,Action>={j:'bite',k:'tail',u:'wind',l:'wind',i:'spell',' ':'dodge',s:'dodge'};
  const keydown=(event:KeyboardEvent)=>{if(event.target instanceof HTMLInputElement)return;const key=event.key.toLowerCase(),current=engine.current;if(!current)return;
   if(['arrowleft','arrowright',' ','escape'].includes(key))event.preventDefault();
   if(key==='a'||key==='arrowleft')current.moveLeft=true;if(key==='d'||key==='arrowright')current.moveRight=true;
   if(event.repeat)return;const action=actions[key];if(action)current.act(action);if(key==='f')current.finish();if((key==='p'||key==='escape')&&current.phase==='fight'){current.paused=!current.paused;current.moveLeft=false;current.moveRight=false;}setHud(current.hud());
  };
  const keyup=(event:KeyboardEvent)=>{const current=engine.current;if(!current)return;const key=event.key.toLowerCase();if(key==='a'||key==='arrowleft')current.moveLeft=false;if(key==='d'||key==='arrowright')current.moveRight=false;};
  const blur=()=>{const current=engine.current;if(current){current.moveLeft=false;current.moveRight=false;if(current.phase==='fight')current.paused=true;setHud(current.hud());}};
  const visibility=()=>{if(document.hidden)blur();};window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);
  // URL-gated debug hook supports deterministic combat verification without waiting for real time.
  if(isDebug)Object.assign(window,{__bossFight:{get engine(){return engine.current;},act:(action:Action)=>engine.current?.act(action),sim:(ms:number)=>{for(let t=0;t<ms;t+=16)engine.current?.step(Math.min(16,ms-t));},snapshot:()=>engine.current?.hud()}});
  return()=>{disposed=true;cancelAnimationFrame(frame);a.close();window.removeEventListener('resize',resize);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);if(isDebug)Reflect.deleteProperty(window,'__bossFight');};
 },[]);
 const complete=()=>{try{const stars=victoryStars(hud.hp),score=victoryScore(hud.hp,hud.stones);saveVictory(lesson,hud.totalStones,hud.stones,stars,score);window.location.href=mapBossDefeatedUrl(stars,score);}catch{setSavedError('Your browser blocked saving. Allow site storage, then continue.');}};
 return <main className="arena-shell" onContextMenu={event=>event.preventDefault()}>
  <div className="arena-stage" ref={stage} style={{transform:`translate(-50%, -50%) scale(${scale})`}} data-scene-ready={loading===1&&!error?'true':'false'}>
   <canvas ref={canvas} width={1280} height={720} className="arena-canvas" aria-label="Pip and Gloon fighting in a moonlit mushroom swamp"/>
   <div className="arena-topline"><Button variant="ghost" className="arena-back" onClick={back}><ArrowLeft/><span>THE PYTHON PATH</span></Button><span className="arena-brand">PIP<span> & </span>PYTHON</span><div className="top-actions"><Button variant="ghost" size="icon" aria-label={muted?'Unmute sounds':'Mute sounds'} title={muted?'Unmute':'Mute'} onClick={()=>{if(audio.current)audio.current.muted=!muted;setMuted(!muted);}}>{muted?<VolumeX/>:<Volume2/>}</Button><Button variant="ghost" size="icon" aria-label="Fullscreen" title="Fullscreen" onClick={()=>{if(document.fullscreenElement)void document.exitFullscreen();else void document.documentElement.requestFullscreen().catch(()=>{});}}><Maximize/></Button></div></div>
   <Hud state={hud} lesson={lesson} pause={pause}/>
   <Controls engine={engine.current} state={hud}/>
   {hud.combo>=2&&hud.phase==='fight'&&<div className="combo-counter"><strong>{hud.combo}</strong><span>HITS</span></div>}
   {hud.message&&!hud.paused&&<div key={hud.message} className={`fight-announcement ${hud.message==='DIZZY!'?'dizzy-announcement':''}`} role="status">{hud.message}</div>}
   {hud.phase==='intro'&&loading===1&&!guarded&&<div className="intro-screen"><div className="encounter-label"><span/>LESSON {String(lesson).padStart(2,'0')} · FINAL BOSS<span/></div><p className="intro-pretitle">THE SWAMP HAS A GUARDIAN.</p><h1>GLOON<span>THE SLUG</span></h1><p className="intro-story">Your coding trials brought you here.<br/>Now let your Python Stones do the talking.</p><div className="intro-stones"><Diamond fill="currentColor"/><strong>{hud.stones}</strong><span>PYTHON STONES</span></div><Button className="gold-button intro-fight" onClick={start}>FIGHT!<ArrowRight/></Button><p className="intro-tip">Spells spend a stone. Save one for the finishing blow.</p><div className="fighter-title pip-title"><span>YOUR HERO</span><strong>PIP</strong></div><div className="fighter-title gloon-title"><span>THE FINAL BOSS</span><strong>GLOON</strong></div></div>}
   {loading<1&&!error&&!guarded&&<div className="screen-overlay loading-screen"><span className="ornament">✦</span><h1>ENTERING THE SWAMP</h1><div className="loading-track"><span style={{width:`${loading*100}%`}}/></div><p>{Math.round(loading*100)}%</p></div>}
   {(error||guarded)&&<div className="screen-overlay"><div className="result-content"><h1>{guarded?'TRIALS FIRST':'ONE MOMENT'}</h1><p>{guarded?'Complete this lesson’s coding trials before facing its boss.':error}</p><Button className="gold-button" onClick={guarded?back:()=>window.location.reload()}>{guarded?'BACK TO PATH':'TRY AGAIN'}</Button></div></div>}
   {hud.paused&&<div className="screen-overlay pause-screen"><div className="result-content"><p className="arena-eyebrow">TAKE A BREATHER, HERO</p><h1>PAUSED</h1><div className="pause-controls"><span><kbd>A / D</kbd> MOVE</span><span><kbd>J</kbd> BITE</span><span><kbd>K</kbd> TAIL</span><span><kbd>U / L</kbd> WIND</span><span><kbd>I</kbd> SPELL</span><span><kbd>SPACE / S</kbd> DODGE</span><span><kbd>F</kbd> FINISHER</span></div><Button className="gold-button" onClick={pause}><Play/>RESUME</Button><div className="pause-secondary"><Button variant="ghost" className="quiet-button" onClick={rematch}><RotateCcw/>RESTART</Button><Button variant="ghost" className="quiet-button" onClick={back}><X/>LEAVE FIGHT</Button></div><Button variant="ghost" className="quiet-button" onClick={()=>{if(audio.current)audio.current.muted=!muted;setMuted(!muted);}}>{muted?<VolumeX/>:<Volume2/>}{muted?'SOUND OFF':'SOUND ON'}</Button></div></div>}
   {hud.phase==='over'&&<ResultScreen state={hud} lesson={lesson} rematch={rematch} back={back} complete={complete}/>}
   {savedError&&<p className="save-error" role="alert">{savedError}</p>}
   {debug&&<div className="debug-panel"><strong>DEBUG · {engine.current?.fps??0} FPS</strong><label>Stones<input type="number" min="0" max="9" aria-label="Debug stones" value={hud.stones} onChange={ev=>{if(engine.current)engine.current.stones=clampStones(Number(ev.target.value));sync();}}/></label><label>Gloon HP<input type="number" min="0" max="240" aria-label="Debug boss health" value={hud.bossHp} onChange={ev=>{if(engine.current){engine.current.gloon.hp=Math.max(0,Math.min(240,Number(ev.target.value)));if(engine.current.gloon.hp===0)engine.current.ko();}sync();}}/></label></div>}
  </div>
  {portrait&&<div className="rotate-overlay"><Smartphone/><span className="arena-eyebrow">A BIG FIGHT NEEDS A WIDE SCREEN</span><h1>Rotate your phone<br/>to landscape</h1><p>Your fight is paused. Pip will wait for you.</p></div>}
 </main>;
}
