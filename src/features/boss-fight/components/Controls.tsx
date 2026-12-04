import { ChevronLeft, ChevronRight, Shield, Diamond, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { registry } from '../assets';
import { ACTIONS, type Action } from '../game/pip';
import type { Engine, HudState } from '../game/engine';
const keys:Record<Action,string>={bite:'J',tail:'K',wind:'U / L',spell:'I',dodge:'SPACE'};
export function Controls({engine,state}:{engine:Engine|null;state:HudState}) {
 const active=state.phase==='fight'&&!state.paused;
 const movement=(direction:'moveLeft'|'moveRight',value:boolean)=>{if(engine)engine[direction]=value;};
 return <div className="arena-controls">
  <div className="movement-pad"><span className="control-eyebrow">MOVE</span><div className="movement-buttons">{(['moveLeft','moveRight'] as const).map((direction,i)=><Button key={direction} variant="ghost" className="move-button" aria-label={i===0?'Move left':'Move right'} disabled={!active} onPointerDown={ev=>{ev.currentTarget.setPointerCapture(ev.pointerId);movement(direction,true);}} onPointerUp={()=>movement(direction,false)} onPointerCancel={()=>movement(direction,false)} onLostPointerCapture={()=>movement(direction,false)}>{i===0?<ChevronLeft/>:<ChevronRight/>}<kbd>{i===0?'A':'D'}</kbd></Button>)}</div></div>
  <div className="arena-bottom-title"><span>MOONLIT MUSHROOM SWAMP</span><small>THE CODING TRIALS · FINAL ENCOUNTER</small></div>
  <div className="attack-pad">
   <Button variant="ghost" className="dodge-button" aria-label="Dodge" title="Dodge (Space / S)" disabled={!active||state.cooldowns.dodge>0} onPointerDown={ev=>{ev.preventDefault();engine?.act('dodge');}}><Shield/><span>DODGE</span><kbd>SPACE</kbd>{state.cooldowns.dodge>0&&<span className="dodge-countdown">{(state.cooldowns.dodge/1000).toFixed(1)}</span>}</Button>
   {(['tail','wind','spell','bite'] as const).map(action=>{const left=state.cooldowns[action],fraction=left/ACTIONS[action].cooldown;return <div key={action} className={`stone-control ${action}-control`}><Button variant="ghost" className={`attack-stone ${action}-stone`} aria-label={`${action[0]?.toUpperCase()}${action.slice(1)} attack`} title={`${action.toUpperCase()} (${keys[action]})`} disabled={!active||left>0||(action==='spell'&&state.stones===0)} onPointerDown={ev=>{ev.preventDefault();engine?.act(action);}}><img src={registry[`stone-${action}`].url} alt="" draggable={false}/>{left>0&&<span className="cooldown-mask" style={{background:`conic-gradient(var(--arena-ink) ${fraction*360}deg, transparent 0)`}}><strong>{(left/1000).toFixed(1)}</strong></span>}{action==='spell'&&<span className="spell-badge"><Diamond size={10}/>{state.stones}</span>}</Button><span className="attack-label">{action.toUpperCase()} <kbd>{keys[action]}</kbd></span></div>;})}
  </div>
  {state.finisher&&<Button className="finisher-button" onClick={()=>engine?.finish()}><Zap/>FINISH WITH PYTHON STONES<kbd>F</kbd></Button>}
 </div>;
}
