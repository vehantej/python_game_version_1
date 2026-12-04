import { Pause, Diamond } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { registry } from '../assets';
import type { HudState } from '../game/engine';
export function Hud({state,lesson,pause}:{state:HudState;lesson:number;pause:()=>void}) {
 return <header className="arena-hud">
  <div className="fighter-hud pip-hud"><div className="portrait pip-portrait"><img src={registry['pip-idle'].url} alt="Pip" /></div><div className="fighter-details"><div className="fighter-name"><span>PIP</span><small>THE PYTHON HERO</small></div><div className="health-track"><div className="health-ghost" style={{width:`${state.hp}%`}}/><div className="health-fill pip-health" style={{width:`${state.hp}%`}}/></div><div className="health-caption"><span>{state.hp} / 100</span><span className="stone-count">{Array.from({length:state.totalStones},(_,i)=><Diamond key={i} className={i<state.stones?'stone-live':'stone-spent'} size={15} fill="currentColor"/>)}<small>{state.stones} STONES</small></span></div></div></div>
  <div className="timer-hud"><span className="round-label">ROUND 01</span><strong className={state.time<=20?'timer-danger':''}>{String(state.time).padStart(2,'0')}</strong><Button variant="ghost" size="icon" className="pause-button" aria-label="Pause fight" title="Pause (P)" onClick={pause} disabled={state.phase!=='fight'}><Pause/></Button></div>
  <div className="fighter-hud gloon-hud"><div className="portrait gloon-portrait"><img src={registry['gloon-idle'].url} alt="Gloon" /></div><div className="fighter-details"><div className="fighter-name"><span>GLOON</span><small>{state.enraged?'ENRAGED':'THE SLUG'}</small></div><div className="health-track"><div className="health-ghost" style={{width:`${state.bossHp/240*100}%`}}/><div className="health-fill gloon-health" style={{width:`${state.bossHp/240*100}%`}}/></div><div className="health-caption"><span>{state.bossHp} / 240</span><small>LESSON {String(lesson).padStart(2,'0')} BOSS</small></div></div></div>
 </header>;
}
