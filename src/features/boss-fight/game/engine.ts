import type { SpriteKey } from '../assets';
import { ACTIONS, PIP, canFinish, clampStones, type Action } from './pip';
import { GLOON, bossCooldown, shouldEnrage } from './gloon';
export type Phase = 'intro' | 'countdown' | 'fight' | 'finisher' | 'ko' | 'over';
export type Fighter = { x: number; hp: number; pose: SpriteKey; token: number; busy: boolean; velocity: number; invulnerable: number; flash: number; hurt: boolean };
export type Particle = { active: boolean; x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number };
export type Projectile = { kind: 'wind' | 'spell' | 'slime' | 'stone'; x: number; y: number; vx: number; active: boolean; age: number };
export type FloatText = { x: number; y: number; text: string; color: string; life: number };
type Job = { remaining: number; run: () => void; owner?: Fighter; token?: number };
export type HudState = { phase: Phase; hp: number; bossHp: number; time: number; stones: number; totalStones: number; cooldowns: Record<Action, number>; combo: number; message: string; paused: boolean; enraged: boolean; win: boolean; warning: boolean; finisher: boolean };
export class Engine {
  pip: Fighter = { x: PIP.startX, hp: 100, pose: 'pip-idle', token: 0, busy: false, velocity: 0, invulnerable: 0, flash: 0, hurt: false };
  gloon: Fighter = { x: GLOON.startX, hp: 240, pose: 'gloon-idle', token: 0, busy: false, velocity: 0, invulnerable: 0, flash: 0, hurt: false };
  phase: Phase = 'intro'; paused = false; portrait = false; clock = 0; timer = 99000; stones: number; totalStones: number;
  cooldowns: Record<Action, number> = { bite: 0, tail: 0, wind: 0, spell: 0, dodge: 0 };
  moveLeft = false; moveRight = false; enraged = false; dizzy = 0; combo = 0; comboTime = 0; message = ''; messageTime = 0;
  warning = false; shake = 0; hitStop = 0; redFlash = 0; whiteFlash = 0; timeScale = 1; win = false; fps = 60;
  bossWait = 1900; phaseTime = 0; jobs: Job[] = []; projectiles: Projectile[] = [];
  particles: Particle[] = Array.from({length: 240}, () => ({active:false,x:0,y:0,vx:0,vy:0,life:0,maxLife:1,color:'gold',size:3}));
  numbers: FloatText[] = [];
  constructor(stones = 5, public sound: (name: string) => void = () => {}) { this.stones = clampStones(stones); this.totalStones = this.stones; }
  hud(): HudState { return {phase:this.phase,hp:this.pip.hp,bossHp:this.gloon.hp,time:Math.ceil(this.timer/1000),stones:this.stones,totalStones:this.totalStones,cooldowns:{...this.cooldowns},combo:this.combo,message:this.message,paused:this.paused,enraged:this.enraged,win:this.win,warning:this.warning,finisher:this.phase==='fight' && canFinish(this.gloon.hp,this.stones)}; }
  later(delay: number, run: () => void, owner?: Fighter) { this.jobs.push(owner ? {remaining:delay,run,owner,token:owner.token} : {remaining:delay,run}); }
  say(text: string, duration = 1400) { this.message = text; this.messageTime = duration; }
  start() { if(this.phase !== 'intro') return; this.phase = 'countdown'; this.say('ROUND 1',1100); this.later(1100,()=>this.say('FIGHT!',1000)); this.later(2100,()=> {this.phase='fight';this.message='';}); this.sound('click'); }
  burst(x: number, y: number, color: string, count = 14) {
    let n=0; for(const p of this.particles) { if(p.active) continue; const angle=Math.random()*Math.PI*2,speed=80+Math.random()*260; Object.assign(p,{active:true,x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-100,life:500+Math.random()*400,maxLife:900,color,size:2+Math.random()*5}); if(++n>=count) break; }
  }
  idle(f: Fighter) { f.busy=false;f.hurt=false;f.velocity=0;f.pose=f===this.pip ? (f.hp<30?'pip-tired':'pip-idle') : this.dizzy>0?'gloon-dizzy':'gloon-idle'; }
  act(action: Action): boolean {
    const p=this.pip, spec=ACTIONS[action];
    if(this.phase!=='fight'||this.paused||this.portrait||this.cooldowns[action]>0||p.hurt||(p.busy&&action!=='dodge')||(action==='spell'&&this.stones===0)) return false;
    p.token++;p.busy=true;p.velocity=0;this.cooldowns[action]=spec.cooldown;this.sound(action);
    const pose=(key: SpriteKey)=>{p.pose=key;};
    if(action==='bite') {
      pose('pip-ready');this.later(130,()=>{pose('pip-dash');p.velocity=560;},p);
      this.later(300,()=>{pose('pip-bite-hit');p.velocity=0;if(this.gloon.x-p.x<=380)this.hitBoss(14,30,'bite');},p);
      this.later(470,()=>pose('pip-ready'),p);
    } else if(action==='tail') {
      pose('pip-tail-windup');this.later(240,()=>{pose('pip-tail-whip');if(this.gloon.x-p.x<=340)this.hitBoss(18,120,'tail');},p);
    } else if(action==='wind') {
      pose('pip-wind-charge');this.later(320,()=>{pose('pip-wind-release');this.projectiles.push({kind:'wind',x:p.x+160,y:492,vx:1000,active:true,age:0});},p);
    } else if(action==='spell') {
      this.stones--;pose('pip-spell-cast');this.later(420,()=>{pose('pip-spell-release');this.projectiles.push({kind:'spell',x:p.x+170,y:502,vx:1150,active:true,age:0});},p);
    } else { pose('pip-dodge');p.invulnerable=450;p.velocity=-460; }
    this.later(spec.duration,()=>this.idle(p),p);return true;
  }
  hitBoss(base: number, knock: number, attack: string) {
    const g=this.gloon;if(this.phase!=='fight')return;
    const damage=base*(this.dizzy>0?1.5:1);g.hp=Math.max(0,g.hp-damage);g.x=Math.min(1190,g.x+knock);g.flash=120;this.hitStop=70;this.shake=attack==='tail'?15:8;this.combo++;this.comboTime=1600;
    this.numbers.push({x:g.x,y:360,text:String(damage),color:'gold',life:900});this.burst(g.x-80,475,attack==='wind'?'cyan':attack==='tail'?'orange':'gold');this.sound('hit');
    if(g.hp===0){this.ko();return;}
    if(shouldEnrage(g.hp,this.enraged)) { this.enraged=true;g.token++;g.busy=true;g.pose='gloon-roar';this.warning=false;this.dizzy=0;this.say('GLOON IS ENRAGED!',1900);this.shake=16;this.sound('roar');this.later(900,()=>this.idle(g),g); }
    else if(attack==='spell') { g.token++;g.busy=true;g.pose='gloon-dizzy';this.warning=false;this.dizzy=3400;this.say('DIZZY!');this.burst(g.x,310,'lilac',24);this.later(3400,()=>{this.dizzy=0;this.idle(g);this.bossWait=900;},g); }
    else if(attack==='tail') { g.token++;g.busy=true;g.pose=this.dizzy>0?'gloon-dizzy':'gloon-hurt';this.warning=false;this.later(this.dizzy>0?this.dizzy:380,()=>{this.dizzy=0;this.idle(g);this.bossWait=Math.max(500,this.bossWait);},g); }
  }
  hitPip(damage: number) {
    const p=this.pip;if(p.invulnerable>0||this.phase!=='fight')return;
    p.hp=Math.max(0,p.hp-damage);p.token++;p.busy=true;p.hurt=true;p.velocity=-480;p.invulnerable=700;p.flash=150;p.pose=damage<15?'pip-hurt-light':'pip-hurt-heavy';this.combo=0;this.redFlash=250;this.hitStop=90;this.shake=15;
    this.burst(p.x,450,'red');this.numbers.push({x:p.x,y:340,text:String(damage),color:'red',life:900});this.sound('hurt');
    if(p.hp===0){p.pose='pip-defeated';this.phase='ko';this.phaseTime=0;this.win=false;this.timeScale=.5;this.say('DEFEATED',1600);this.jobs=[];return;}
    this.later(damage<15?320:460,()=>this.idle(p),p);
  }
  bossAttack(slam: boolean) {
    const g=this.gloon;g.token++;g.busy=true;g.pose='gloon-roar';this.warning=true;this.sound('roar');
    this.later(slam?620:480,()=>{
      this.warning=false;g.pose=slam?'gloon-slam':'gloon-spit';
      if(slam){this.shake=20;this.burst(g.x-170,630,'lilac',24);this.sound('slam');if(g.x-this.pip.x<=460)this.hitPip(18);}
      else this.projectiles.push({kind:'slime',x:g.x-240,y:535,vx:-(this.enraged?680:560),active:true,age:0});
    },g);
    this.later(slam?1380:1260,()=>{this.idle(g);this.bossWait=bossCooldown(Math.random(),this.enraged);},g);
  }
  finish(): boolean {
    if(this.phase!=='fight'||this.paused||this.portrait||!canFinish(this.gloon.hp,this.stones))return false;
    const count=this.stones;this.stones=0;this.phase='finisher';this.pip.token++;this.gloon.token++;this.jobs=[];this.warning=false;this.pip.velocity=0;this.pip.pose='pip-spell-cast';this.say('PYTHON STONES!',2200);this.sound('spell');
    for(let i=0;i<count;i++)this.later(i*130,()=>{this.projectiles.push({kind:'stone',x:210+i*24,y:155,vx:(this.gloon.x-210-i*24)/.75,active:true,age:0});this.sound('stone');});
    this.later((count-1)*130+750,()=>{this.whiteFlash=220;this.pip.pose='pip-spell-release';this.gloon.hp=0;this.ko();});return true;
  }
  ko() { this.jobs=[];this.phase='ko';this.phaseTime=0;this.win=true;this.gloon.pose='gloon-defeated';this.pip.velocity=0;this.warning=false;this.timeScale=.3;this.shake=26;this.say('K.O.',2500);this.burst(this.gloon.x,470,'gold',40);this.sound('ko'); }
  step(raw: number) {
    const real=Math.min(50,Math.max(0,raw));if(this.paused||this.portrait)return;
    this.clock+=real;this.shake*=Math.exp(-real/220);this.redFlash=Math.max(0,this.redFlash-real);this.whiteFlash=Math.max(0,this.whiteFlash-real);
    for(const n of this.numbers)n.life-=real;this.numbers=this.numbers.filter(n=>n.life>0);
    for(const p of this.particles)if(p.active){p.life-=real;p.x+=p.vx*real/1000;p.y+=p.vy*real/1000;p.vy+=380*real/1000;if(p.life<=0)p.active=false;}
    if(this.phase==='ko') {this.phaseTime+=real;if(this.win&&this.phaseTime>=1500)this.pip.pose='pip-victory';if(this.phaseTime>=(this.win?3000:1200)){this.phase='over';this.timeScale=1;this.sound(this.win?'victory':'hurt');}return;}
    if(this.phase==='intro'||this.phase==='over')return;
    if(this.hitStop>0){this.hitStop-=real;return;}
    const dt=real*this.timeScale;
    this.messageTime-=dt;if(this.messageTime<=0)this.message='';
    const pending=this.jobs;this.jobs=[];
    for(const job of pending){if(job.owner&&job.owner.token!==job.token)continue;job.remaining-=dt;if(job.remaining<=0)job.run();else this.jobs.push(job);}
    if(this.phase!=='fight'&&this.phase!=='finisher')return;
    if(this.phase==='fight') {
      this.timer=Math.max(0,this.timer-dt);if(this.timer===0){this.win=false;this.phase='ko';this.phaseTime=-800;this.timeScale=1;this.say('TIME UP',1800);this.jobs=[];return;}
      for(const action of Object.keys(this.cooldowns) as Action[])this.cooldowns[action]=Math.max(0,this.cooldowns[action]-dt);
      for(const f of [this.pip,this.gloon]){f.invulnerable=Math.max(0,f.invulnerable-dt);f.flash=Math.max(0,f.flash-dt);}
      this.comboTime-=dt;if(this.comboTime<=0)this.combo=0;this.dizzy=Math.max(0,this.dizzy-dt);
      const p=this.pip,g=this.gloon;
      const velocity=p.busy?p.velocity:((this.moveRight?1:0)-(this.moveLeft?1:0))*270;
      p.x=Math.max(150,Math.min(g.x-250,p.x+velocity*dt/1000));
      if(p.pose==='pip-dodge'||p.hurt)p.velocity*=Math.exp(-dt/120);
      if(!g.busy) {const distance=g.x-p.x;if(distance>370)g.x-=120*(this.enraged?1.4:1)*dt/1000;else if(distance<320)g.x+=70*dt/1000;
        this.bossWait-=dt;if(this.bossWait<=0)this.bossAttack(distance<440&&Math.random()<.65);}
      g.x=Math.max(p.x+250,Math.min(1190,g.x));
    }
    for(const shot of this.projectiles){if(!shot.active)continue;shot.age+=dt;shot.x+=shot.vx*dt/1000;
      if(shot.kind==='stone'){shot.y=155+(480-155)*Math.min(1,shot.age/750);if(shot.age>=750){shot.active=false;this.burst(this.gloon.x,480,'gold',20);} }
      else if(shot.kind==='slime'){if(Math.abs(shot.x-this.pip.x)<85&&this.pip.invulnerable<=0){shot.active=false;this.hitPip(12);} }
      else if(shot.x+(shot.kind==='wind'?173:124)>=this.gloon.x-150){shot.active=false;this.hitBoss(shot.kind==='wind'?16:6,shot.kind==='wind'?60:0,shot.kind==='wind'?'wind':'spell');}
      if(shot.x < -300||shot.x>1500)shot.active=false;
    }
    this.projectiles=this.projectiles.filter(s=>s.active);
  }
}
