import type { SpriteKey, SpriteMap } from '../assets';
import type { Engine } from './engine';
export type Palette = Record<'gold'|'cyan'|'lilac'|'orange'|'red'|'ink'|'cream'|'mist', string>;
export function readPalette(element: HTMLElement): Palette {
 const css=getComputedStyle(element); return Object.fromEntries(['gold','cyan','lilac','orange','red','ink','cream','mist'].map(k=>[k,css.getPropertyValue(`--arena-${k}`).trim()])) as Palette;
}
export function drawArena(ctx: CanvasRenderingContext2D, sprites: SpriteMap, e: Engine, colors: Palette, debug: boolean) {
 const {pip:p,gloon:g}=e;ctx.clearRect(0,0,1280,720);
 const background=sprites.get('bg-main');if(background)ctx.drawImage(background.image,0,0,1280,720);
 ctx.save();
 const pan=((p.x+g.x)/2-640)*.05;
 const shakeX=Math.sin(e.clock*.11)*e.shake,shakeY=Math.cos(e.clock*.17)*e.shake*.65;
 if(e.phase==='ko'&&e.win){ctx.translate(640,360);ctx.scale(1.07,1.07);ctx.translate(-640,-360);}
 ctx.translate(-pan+shakeX,shakeY);
 // Stage fog and grounded contact shadows.
 const fog=ctx.createLinearGradient(0,545,0,690);fog.addColorStop(0,'transparent');fog.addColorStop(1,colors.ink);ctx.globalAlpha=.38;ctx.fillStyle=fog;ctx.fillRect(0,545,1280,175);ctx.globalAlpha=1;
 function shadow(x:number,y:number,width:number){ctx.save();ctx.fillStyle=colors.ink;ctx.globalAlpha=.55;ctx.filter='blur(9px)';ctx.beginPath();ctx.ellipse(x,y+1,width/2,17,0,0,Math.PI*2);ctx.fill();ctx.restore();}
 shadow(p.x,612,230);shadow(g.x,630,380);
 const sprite=(key:SpriteKey,x:number,floor:number,breath:number,flash:number,skew=0)=>{
  const s=sprites.get(key);if(!s)return;ctx.save();ctx.translate(x,floor);ctx.transform(1,0,skew,breath,0,0);if(flash>0)ctx.filter='brightness(2.5)';ctx.drawImage(s.image,-s.anchorX,-s.height,s.width,s.height);ctx.restore();
 };
 const idleP=p.pose==='pip-idle'||p.pose==='pip-tired',idleG=g.pose==='gloon-idle';
 sprite(p.pose,p.x,612,idleP?1+Math.sin(e.clock*.0034)*.014:1,p.flash,(e.moveLeft||e.moveRight)&&!p.busy?(e.moveRight?.07:-.07):0);
 sprite(g.pose,g.x,630,idleG?1+Math.sin(e.clock*.0024)*.014:1,g.flash);
 if(e.dizzy>0){const stars=sprites.get('fx-stars');if(stars){ctx.save();ctx.globalAlpha=.8+.2*Math.sin(e.clock*.006);ctx.drawImage(stars.image,g.x-144,250,288,133);ctx.restore();}}
 for(const shot of e.projectiles){ctx.save();ctx.translate(shot.x,shot.y);if(shot.kind==='slime'){ctx.shadowBlur=25;ctx.shadowColor=colors.lilac;ctx.fillStyle=colors.lilac;ctx.beginPath();ctx.ellipse(0,0,24,19,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.35;ctx.fillRect(0,-10,65,20);}
 else if(shot.kind==='stone'){ctx.rotate(e.clock*.007);ctx.shadowBlur=24;ctx.shadowColor=colors.gold;ctx.fillStyle=colors.gold;ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(13,0);ctx.lineTo(0,17);ctx.lineTo(-13,0);ctx.closePath();ctx.fill();}
 else {const s=sprites.get(shot.kind==='wind'?'fx-wind':'fx-vortex');if(s){ctx.globalCompositeOperation='screen';if(shot.kind==='spell')ctx.rotate(Math.sin(shot.age*.005)*.15);ctx.drawImage(s.image,-s.width/2,-s.height/2);}}ctx.restore();}
 for(const n of e.numbers){ctx.save();const progress=1-n.life/900;ctx.globalAlpha=Math.max(0,n.life/900);ctx.translate(n.x,n.y-progress*90);ctx.scale(1+progress*.3,1+progress*.3);ctx.font='bold 36px "Barlow Condensed", sans-serif';ctx.textAlign='center';ctx.fillStyle=colors[n.color as 'gold'|'red'];ctx.shadowBlur=9;ctx.shadowColor=colors.ink;ctx.fillText(n.text,0,0);ctx.restore();}
 ctx.save();ctx.globalCompositeOperation='screen';for(const particle of e.particles)if(particle.active){ctx.globalAlpha=Math.min(1,particle.life/300);ctx.fillStyle=colors[particle.color as keyof Palette]??colors.gold;ctx.fillRect(particle.x,particle.y,particle.size,particle.size);}
 for(let i=0;i<40;i++){const x=(i*137.7+Math.sin(e.clock*.0005+i)*35)%1280,y=180+(i*67.3)%390+Math.sin(e.clock*.0007+i*3)*17;ctx.globalAlpha=.25+.5*Math.abs(Math.sin(i+e.clock*.0008));ctx.fillStyle=i%3===0?colors.gold:colors.cyan;ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(x,y,1.2+i%3*.4,0,Math.PI*2);ctx.fill();}ctx.restore();
 const foreground=sprites.get('bg-foreground');if(foreground){ctx.globalAlpha=.24;ctx.drawImage(foreground.image,0,0,1280,720);ctx.globalAlpha=1;}
 if(e.warning){ctx.save();ctx.font='900 94px "Barlow Condensed", sans-serif';ctx.textAlign='center';ctx.fillStyle=colors.red;ctx.shadowBlur=22;ctx.shadowColor=colors.red;ctx.globalAlpha=.65+.35*Math.sin(e.clock*.024);ctx.fillText('!',g.x,220);ctx.restore();}
 if(debug){ctx.save();ctx.strokeStyle=colors.cyan;ctx.strokeRect(p.x-90,350,180,262);ctx.strokeRect(g.x-150,300,300,330);ctx.beginPath();ctx.moveTo(0,612);ctx.lineTo(1280,612);ctx.stroke();ctx.restore();}
 ctx.restore();
 const vignette=ctx.createRadialGradient(640,330,240,640,360,740);vignette.addColorStop(0,'transparent');vignette.addColorStop(1,colors.ink);ctx.globalAlpha=.7;ctx.fillStyle=vignette;ctx.fillRect(0,0,1280,720);ctx.globalAlpha=1;
 if(p.hp<30&&e.phase==='fight'){ctx.globalAlpha=.1+.08*Math.sin(e.clock*.003);ctx.strokeStyle=colors.red;ctx.lineWidth=45;ctx.strokeRect(0,0,1280,720);ctx.globalAlpha=1;}
 if(e.redFlash>0||e.whiteFlash>0){ctx.fillStyle=e.whiteFlash>0?colors.cream:colors.red;ctx.globalAlpha=e.whiteFlash>0?e.whiteFlash/220:e.redFlash/900;ctx.fillRect(0,0,1280,720);ctx.globalAlpha=1;}
}
