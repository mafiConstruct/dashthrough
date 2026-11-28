// Pure game logic (no rendering). Deterministic given seed. 60 Hz fixed step.
export const W=480,H=320,DT=1/60;
export const PF={x0:10,y0:18,x1:W-10,y1:H-18}; // playfield: HUD bands above/below, margin left/right
export const P={speed:90,dashSpeed:300,dashTime:0.15,dashCd:0.9,pr:4,er:5,hitFreeze:3,dashKills:true,dashBuf:0.1};
export function mkRng(s){let a=s>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
// Difficulty ramp (starting values, NOT validated with players): phase 1 0-20s drifters only; phase 2 20-45s + streakers; phase 3 45s+ faster, denser.
export const GUARD=false; // experimental shielded enemy: kept in ../proto-dash-guard, off in the candidate
export const RAMP=[{t:0,spawn:1.2,speed:38,streak:0},{t:20,spawn:0.9,speed:48,streak:6},{t:45,spawn:0.55,speed:62,streak:3.5}];
export const phase=t=>{let r=RAMP[0];for(const x of RAMP)if(t>=x.t)r=x;return r;};
export function init(seed){return{rnd:mkRng(seed),t:0,p:{x:W/2,y:H/2,fx:1,fy:0,dash:0,cd:0,dx:0,dy:0,buf:0},e:[],spawnT:0.5,streakT:20,guardT:45,bonus:0,kills:0,combo:0,alive:true,freeze:0,events:[]};}
export function step(s,inp){ // inp {mx,my,dash}
  s.events.length=0;
  if(!s.alive)return;
  if(inp.dash)s.p.buf=P.dashBuf;if(s.freeze>0){s.freeze--;return;}
  const p=s.p;s.t+=DT;
  let mx=inp.mx||0,my=inp.my||0;const m=Math.hypot(mx,my);if(m>0){mx/=m;my/=m;p.fx=mx;p.fy=my;}
  p.cd=Math.max(0,p.cd-DT);p.inv=Math.max(0,(p.inv||0)-DT);
  if(p.buf>0&&p.cd<=0&&p.dash<=0){p.buf=0;p.dash=P.dashTime;p.cd=P.dashCd;p.dx=p.fx;p.dy=p.fy;s.events.push('dash');}p.buf=Math.max(0,p.buf-DT);
  if(p.dash>0){p.x+=p.dx*P.dashSpeed*DT;p.y+=p.dy*P.dashSpeed*DT;p.dash-=DT;}
  else{p.x+=mx*P.speed*DT;p.y+=my*P.speed*DT;}
  p.x=Math.max(PF.x0+4,Math.min(PF.x1-4,p.x));p.y=Math.max(PF.y0+5,Math.min(PF.y1-5,p.y));
  s.spawnT-=DT;
  if(s.spawnT<=0){s.spawnT=phase(s.t).spawn;const side=(s.rnd()*4)|0,u=s.rnd();
    const x=side===0?PF.x0:side===1?PF.x1:PF.x0+u*(PF.x1-PF.x0),y=side===2?PF.y0:side===3?PF.y1:PF.y0+u*(PF.y1-PF.y0);
    s.e.push({x,y,a:Math.atan2(p.y-y,p.x-x),sp:phase(s.t).speed});}
  s.guardT-=DT;
  if(GUARD&&s.t>=45&&s.guardT<=0){s.guardT=9;const side=(s.rnd()*4)|0,u=s.rnd();
    const x=side===0?PF.x0:side===1?PF.x1:PF.x0+u*(PF.x1-PF.x0),y=side===2?PF.y0:side===3?PF.y1:PF.y0+u*(PF.y1-PF.y0);
    s.e.push({type:'g',x,y,a:Math.atan2(p.y-y,p.x-x),sp:36});}
  s.streakT-=DT;
  if(s.t>20&&s.streakT<=0){s.streakT=phase(s.t).streak;const side=(s.rnd()*4)|0,u=s.rnd();
    const x=side===0?PF.x0:side===1?PF.x1:PF.x0+u*(PF.x1-PF.x0),y=side===2?PF.y0:side===3?PF.y1:PF.y0+u*(PF.y1-PF.y0);
    s.e.push({type:'s',x,y,a:0,sp:130,warn:0.7,tx:p.x,ty:p.y});}
  for(const o of s.e){
    if(o.type==='s'){ if(o.warn>0){o.warn-=DT;o.a=Math.atan2(o.ty-o.y,o.tx-o.x);if(o.warn<=0)o.a=Math.atan2(p.y-o.y,p.x-o.x);continue;}
      o.x+=Math.cos(o.a)*o.sp*DT;o.y+=Math.sin(o.a)*o.sp*DT;continue;}
    const ta=Math.atan2(p.y-o.y,p.x-o.x);let d=ta-o.a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
    const mt=1.6*DT;o.a+=Math.max(-mt,Math.min(mt,d));o.x+=Math.cos(o.a)*o.sp*DT;o.y+=Math.sin(o.a)*o.sp*DT;}
  const keep=[];
  for(const o of s.e){if(o.type==='s'){if(o.warn>0){keep.push(o);continue;}if(o.x<PF.x0-30||o.x>PF.x1+30||o.y<PF.y0-30||o.y>PF.y1+30)continue;}
    const d=Math.hypot(o.x-p.x,o.y-p.y);
    if(d<P.pr+P.er){
      if(p.dash>0&&o.type==='g'&&((p.x-o.x)*Math.cos(o.a)+(p.y-o.y)*Math.sin(o.a))>0){const nx=(p.x-o.x)/(d||1),ny=(p.y-o.y)/(d||1);p.dash=0;p.inv=0.15;p.x=o.x+nx*(P.pr+P.er+8);p.y=o.y+ny*(P.pr+P.er+8);s.events.push('clang');keep.push(o);continue;}
      if(p.inv>0){keep.push(o);continue;}
      if(p.dash>0){ if(!P.dashKills){keep.push(o);continue;} s.kills++;s.combo++;if(o.type==='s')s.bonus+=5;s.freeze=P.hitFreeze;s.events.push('kill');s.lastKill={x:o.x,y:o.y,t:s.t};continue;} else {s.alive=false;s.events.push('dead');s.cause={cd:p.cd,ready:p.cd<=0,ex:o.x,ey:o.y};} }
    keep.push(o);}
  s.e=keep;
}
export const score=s=>Math.floor(s.t)+5*s.kills+s.bonus;
