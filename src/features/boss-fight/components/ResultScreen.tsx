import { ArrowRight, RotateCcw, Star, Diamond, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { victoryScore, victoryStars } from '../game/pip';
import type { HudState } from '../game/engine';
export function ResultScreen({state,lesson,rematch,back,complete}:{state:HudState;lesson:number;rematch:()=>void;back:()=>void;complete:()=>void}) {
 const stars=victoryStars(state.hp);
 const score=victoryScore(state.hp,state.stones);
 return <div className={`screen-overlay result-screen ${state.win?'victory-screen':''}`}><div className="result-content"><div className="ornament">✦</div><p className="arena-eyebrow">{state.win?`LESSON ${lesson} COMPLETE`:'THE SWAMP CLAIMS ANOTHER'}</p><h1>{state.win?'VICTORY!':state.time===0?'TIME UP':'DEFEATED'}</h1>{state.win?<><div className="victory-stars">{[1,2,3].map(n=><Star key={n} fill="currentColor" className={n<=stars?'star-earned':'star-empty'}/>)}</div><p className="result-subtitle">A little Python. A legendary victory.</p><div className="result-stats"><span><strong>{score.toLocaleString()}</strong>SCORE</span><span><strong>{state.hp}</strong>HP REMAINING</span><span><strong><Diamond/>{state.stones} / {state.totalStones}</strong>STONES LEFT</span></div><Button className="gold-button" onClick={complete}>CONTINUE<ArrowRight/></Button></>:<><p className="result-subtitle">One more try, hero.</p><p className="result-hint">Run score: <strong>{score.toLocaleString()}</strong><br/>Dodge on the red ! warning, then counterattack.<br/>Save one Python Stone for the finishing blow.</p><Button className="gold-button" onClick={rematch}><RotateCcw/>REMATCH</Button><Button variant="ghost" className="quiet-button" onClick={back}><Map/>BACK TO PATH</Button></>}</div></div>;
}
