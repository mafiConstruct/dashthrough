import Phaser from 'phaser';
import {init,step,score,W,H,DT,PF} from './sim.js';
// Keep Space and arrows from scrolling the page when the game is embedded (itch.io)
window.addEventListener('mousedown',()=>window.focus());
const COL={bg:0x0b0716,pl:0xe8e0ff,plD:0x8f7fd0,plR:0x7a6fb0,en:0x7a2238,enH:0xb0405a,eye:0xff5a5a,cd:0xffe08a,tr:0x4b3d6e,wall:0x4b3d6e,txt:'#ffe08a',dim:'#8f7fd0'};
const FONT={fontFamily:'monospace',resolution:1};
// ---- sound: synthesized WebAudio, NOT listened to by the author
const snd={ctx:null,muted:false,
 init(){if(this.ctx)return;try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){this.muted=true;}},
 tone(f,d,type='square',v=0.04,f2){if(!this.ctx||this.muted)return;const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(this.ctx.destination);o.start(t);o.stop(t+d+0.02);},
 dash(){this.tone(300,0.15,'square',0.035,900);},
 kill(){this.tone(660,0.07,'square',0.05);setTimeout(()=>this.tone(990,0.09,'square',0.05),60);},
 dead(){this.tone(220,0.5,'sawtooth',0.06,60);},
 ready(){this.tone(1200,0.04,'triangle',0.02);}};
const best=()=>{try{return +localStorage.getItem('dashthrough_best')||0}catch(e){return 0}};
const saveBest=v=>{try{localStorage.setItem('dashthrough_best',String(v))}catch(e){}};
const drawBg=(g)=>{g.fillStyle(0x0b0716,1);g.fillRect(0,0,W,H);g.lineStyle(1,0x1a1332,1);for(let x=PF.x0;x<=PF.x1;x+=20)g.lineBetween(x,PF.y0,x,PF.y1);for(let y=PF.y0;y<=PF.y1;y+=20)g.lineBetween(PF.x0,y,PF.x1,y);
 for(let i=0;i<7;i++){g.fillStyle(0x000000,0.16);g.fillRect(0,0,W,i*3+1);g.fillRect(0,H-i*3-1,W,i*3+1);g.fillRect(0,0,i*3+1,H);g.fillRect(W-i*3-1,0,i*3+1,H);}};
const drawEn=(g,x,y,fr,A,dx)=>{g.fillStyle(COL.enH,A);g.fillRect(x-4,y-6,2,2);g.fillRect(x+3,y-6,2,2);g.fillStyle(COL.en,A);g.fillRect(x-4,y-4,9,8);g.fillRect(x-4+fr,y+4,2,1);g.fillRect(x+fr,y+4,2,1);g.fillRect(x+3-fr,y+4,2,1);g.fillStyle(COL.enH,A);g.fillRect(x-4,y-4,9,1);g.fillStyle(0x2a0a16,A);g.fillRect(x-3,y-3,3,1);g.fillRect(x+1,y-3,3,1);g.fillRect(x-2,y+1,5,1);g.fillStyle(COL.eye,A);g.fillRect(x-3+dx,y-2,2,2);g.fillRect(x+1+dx,y-2,2,2);};
const drawHero=(g,hx,hy,rdy,dashing,ex)=>{if(dashing){g.fillStyle(0x0b0716,1);g.fillRect(hx-9,hy-5,19,11);g.fillStyle(0xffffff,1);g.fillRect(hx-8,hy-4,15,9);g.fillStyle(0x7fe8ff,1);g.fillRect(hx-1+ex*2,hy-1,3,3);return;}
 g.fillStyle(0x0b0716,1);g.fillRect(hx-5,hy-8,11,15);g.fillStyle(rdy?COL.pl:COL.plR,1);g.fillRect(hx-4,hy-4,9,9);g.fillRect(hx-3,hy-5,7,1);g.fillStyle(COL.plD,1);g.fillRect(hx-4,hy+3,9,2);g.fillRect(hx-3,hy+5,3,1);g.fillRect(hx+1,hy+5,3,1);g.fillStyle(0x1a1030,1);g.fillRect(hx-3,hy-3,7,3);g.fillStyle(rdy?0x7fe8ff:0x4a5a80,1);g.fillRect(hx-2+ex,hy-3,2,2);g.fillRect(hx+1+ex,hy-3,2,2);g.fillStyle(COL.plD,1);g.fillRect(hx,hy-7,1,2);g.fillStyle(rdy?COL.cd:0x4b3d6e,1);g.fillRect(hx-1,hy-8,3,2);};
const cap=(g,x,y,w,h)=>{g.fillStyle(0x07040f,1);g.fillRect(x,y+2,w,h);g.fillStyle(0x4b3d6e,1);g.fillRect(x,y,w,h);g.fillStyle(0x2a2142,1);g.fillRect(x+2,y+2,w-4,h-4);};
class Title extends Phaser.Scene{
 create(){const t=this.add;this.bg=t.graphics();drawBg(this.bg);this.g=t.graphics();
  t.text(W/2,40,'DASHTHROUGH',{...FONT,fontSize:'28px',color:COL.txt}).setOrigin(.5);
  t.text(W/2,70,'dash through the swarm',{...FONT,fontSize:'10px',color:COL.dim}).setOrigin(.5);
  const L=(x,y,s,c)=>t.text(x,y,s,{...FONT,fontSize:'8px',color:c||'#e8e0ff'}).setOrigin(.5);
  this.caps=[[110,218,'W'],[92,236,'A'],[110,236,'S'],[128,236,'D']];
  for(const c of this.caps)L(c[0]+8,c[1]+8,c[2]);
  L(110,266,'move','#e8e0ff');
  L(250,236,'SPACE','#ffe08a');L(250,266,'dash: you cannot be hurt','#e8e0ff');
  L(390,266,'dash INTO them: destroyed','#ff9aa8');
  this.go=t.text(W/2,294,'press SPACE to start',{...FONT,fontSize:'12px',color:COL.txt}).setOrigin(.5);
  t.text(W-8,8,'best '+best(),{...FONT,fontSize:'8px',color:COL.dim}).setOrigin(1,0);
  t.text(8,H-10,'M mute (sound is synthesized)',{...FONT,fontSize:'8px',color:COL.dim}).setOrigin(0,.5);
  this.keys=this.input.keyboard.addKeys({space:'SPACE',z:'Z',m:'M'});this.input.keyboard.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');window.__title=this;}
 update(t){const J=Phaser.Input.Keyboard.JustDown;if(J(this.keys.space)||J(this.keys.z)){snd.init();this.scene.start('play');return;}if(J(this.keys.m)){snd.init();snd.muted=!snd.muted;}this.go.setAlpha(Math.floor(t/500)%2?0.35:1);
  const g=this.g,R=Math.round;g.clear();
  for(const c of this.caps)cap(g,c[0],c[1],16,16);cap(g,222,228,56,16);
  g.fillStyle(0x2a2142,1);g.fillRect(366,222,48,22);g.fillStyle(COL.en,1);g.fillRect(372,228,9,8);g.fillStyle(0xffffff,1);g.fillRect(392,228,14,8);
  const p=t%3600,X0=60,X1=420,ys=118;let hx=X0;
  const ds=1000,dd=260;
  if(p>=ds&&p<ds+dd)hx=X0+(p-ds)/dd*(X1-X0);else if(p>=ds+dd&&p<2800)hx=X1;else if(p>=2800)hx=X1-(p-2800)/800*(X1-X0);
  const dashing=p>=ds&&p<ds+dd,fr=((t/200)|0)%2;
  if(dashing){for(let k=1;k<9;k++){g.fillStyle(COL.tr,1-k/9);g.fillRect(R(hx-k*9)-3,ys-3,6,6);}}
  const xs=[130,200,270,340];
  xs.forEach((x,i)=>{const hit=p>=ds&&hx>=x&&p<2800,bob=Math.sin(t/300+i)*3;
   if(p>=2800&&!hit){drawEn(g,x,R(ys+bob),fr,Math.min(1,(p-2800)/800),1);return;}
   if(!hit){drawEn(g,x,R(ys+bob),fr,1,1);return;}
   const age=(p-(ds+(x-X0)/(X1-X0)*dd));if(age<420){const r=R(age/420*14)+3;g.lineStyle(1,0xffe08a,1-age/420);g.strokeRect(x-r,ys-r,2*r,2*r);}});
  drawHero(g,R(hx),ys,!(p>=ds+dd&&p<2000),dashing,1);
 }
}
class Play extends Phaser.Scene{
 constructor(){super('play');}
 create(){const qs=new URLSearchParams(location.search);this.s=init(qs.get('seed')?+qs.get('seed'):(Math.random()*1e9)|0);
  this.bursts=[];this.trail=[];this.acc=0;this.deadT=0;this.wasReady=true;this.best=best();this.saved=false;
  this.bgl=this.add.graphics().setDepth(-5);drawBg(this.bgl);this.g=this.add.graphics();
  this.k=this.input.keyboard.addKeys({l:'LEFT',r:'RIGHT',u:'UP',d:'DOWN',a:'A',dd:'D',w:'W',s:'S',space:'SPACE',z:'Z',rr:'R',p:'P',m:'M'});this.input.keyboard.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
  this.lbl=this.add.text(76,H-13,'DASH',{...FONT,fontSize:'8px',color:COL.dim});
  this.hud=this.add.text(10,3,'',{...FONT,fontSize:'10px',color:COL.txt});this.hudC=this.add.text(W/2,2,'',{...FONT,fontSize:'14px',color:'#ffffff'}).setOrigin(.5,0);this.hudR=this.add.text(W-10,3,'',{...FONT,fontSize:'10px',color:COL.dim}).setOrigin(1,0);this.hint=this.add.text(W-10,H-13,'P pause   M mute',{...FONT,fontSize:'8px',color:COL.dim}).setOrigin(1,0);
  this.msg=this.add.text(W/2,H-52,'',{...FONT,fontSize:'12px',color:COL.txt,align:'center'}).setOrigin(.5);
  this.dashPress=false;this.paused=false;window.__g=this;}
 update(t,dt){const k=this.k,s=this.s,J=Phaser.Input.Keyboard.JustDown;
  if(J(k.m))snd.muted=!snd.muted;
  if(J(k.p)&&s.alive)this.paused=!this.paused;
  if(J(k.rr)){this.scene.restart();return;}
  if(!this.paused&&(J(k.space)||J(k.z))){if(s.alive)this.dashPress=true;else if(this.deadT>0.6){this.scene.restart();return;}}
  if(this.paused){this.acc=0;this.dashPress=false;this.s.p.buf=0;this.msg.setText('paused   P to resume   M mute '+(snd.muted?'(muted)':'(sound on)'));this.msg.setBackgroundColor('#0b0716');this.msg.setPosition(W/2,H/2-70);return;}
  if(this.msg.y!==H-52){this.msg.setPosition(W/2,H-52);this.msg.setBackgroundColor(null);}
  this.acc+=Math.min(dt,100)/1000;
  while(this.acc>=DT){this.acc-=DT;
   const mx=(k.r.isDown||k.dd.isDown?1:0)-(k.l.isDown||k.a.isDown?1:0),my=(k.d.isDown||k.s.isDown?1:0)-(k.u.isDown||k.w.isDown?1:0);
   const inp=window.__bot?window.__bot(s):{mx,my,dash:this.dashPress};this.dashPress=false;
   step(s,inp);if(!s.alive)this.deadT+=DT;
   if(s.p.dash>0)this.trail.push({x:s.p.x,y:s.p.y,a:1});
   for(const tr of this.trail)tr.a-=0.12;this.trail=this.trail.filter(x=>x.a>0);
   for(const b of this.bursts)b.a-=0.08;this.bursts=this.bursts.filter(b=>b.a>0);
   for(const e of s.events){
    if(e==='dash')snd.dash();if(e==='clang')snd.tone(160,0.1,'square',0.05,90);
    if(e==='kill'){this.bursts.push({x:s.lastKill.x,y:s.lastKill.y,a:1});snd.kill();}
    if(e==='dead'){snd.dead();const sc=score(s);if(sc>this.best){this.best=sc;saveBest(sc);}}}
   const rdy=s.p.cd<=0&&s.p.dash<=0;if(rdy&&!this.wasReady&&s.alive)snd.ready();this.wasReady=rdy;}
  this.draw();}
 draw(){const g=this.g,s=this.s,p=s.p,R=Math.round;g.clear();
  // playfield frame
  g.lineStyle(1,COL.wall,1);g.strokeRect(PF.x0-1,PF.y0-1,PF.x1-PF.x0+2,PF.y1-PF.y0+2);
  for(const tr of this.trail){g.fillStyle(COL.tr,tr.a);g.fillRect(R(tr.x)-3,R(tr.y)-3,6,6);}
  const A=s.alive?1:0.3;for(const o of s.e){const x=R(o.x),y=R(o.y);
   if(o.type==='s'){if(o.warn>0){{const r=6+(((o.warn*14)|0)%2);g.lineStyle(1,0xffa040,A);g.strokeRect(x-r,y-r,2*r+1,2*r+1);g.lineBetween(x,y,R(x+Math.cos(o.a)*60),R(y+Math.sin(o.a)*60));}}
     else{g.fillStyle(0xff9020,A);g.fillRect(x-6,y-3,13,7);g.fillRect(x-3,y-6,7,13);g.fillStyle(0xfff0c0,A);g.fillRect(x-1,y-1,3,3);}continue;}
   if(o.type==='g'){const c=Math.cos(o.a),sn=Math.sin(o.a),fr=((s.t*4)|0)%2;
    g.fillStyle(0x2a3f7a,A);g.fillRect(x-4,y-4,9,8);g.fillRect(x-4+fr,y+4,2,1);g.fillRect(x+fr,y+4,2,1);g.fillRect(x+3-fr,y+4,2,1);
    g.fillStyle(0x4a63b0,A);g.fillRect(x-4,y-4,9,1);g.fillStyle(0x0b0716,A);g.fillRect(x-2,y-2,5,2);g.fillStyle(0xff5a5a,A);g.fillRect(x-2+Math.sign(c|0||c),y-2,1,1);g.fillRect(x+1+Math.sign(c|0||c),y-2,1,1);
    g.fillStyle(0xbfe0ff,A);for(let k=-5;k<=5;k++){g.fillRect(R(x+c*8-sn*k),R(y+sn*8+c*k),2,2);}   // shield wall on the facing side
    continue;}
   {const dx=Math.cos(o.a)>0.3?1:Math.cos(o.a)<-0.3?-1:0,fr=((s.t*5)|0)%2;
    g.fillStyle(COL.enH,A);g.fillRect(x-4,y-6,2,2);g.fillRect(x+3,y-6,2,2);               // horns
    g.fillStyle(COL.en,A);g.fillRect(x-4,y-4,9,8);g.fillRect(x-4+fr,y+4,2,1);g.fillRect(x+fr,y+4,2,1);g.fillRect(x+3-fr,y+4,2,1); // body + stepping feet
    g.fillStyle(COL.enH,A);g.fillRect(x-4,y-4,9,1);
    g.fillStyle(0x2a0a16,A);g.fillRect(x-3,y-3,3,1);g.fillRect(x+1,y-3,3,1);g.fillRect(x-2,y+1,5,1); // brows + mouth
    g.fillStyle(COL.eye,A);g.fillRect(x-3+dx,y-2,2,2);g.fillRect(x+1+dx,y-2,2,2);}}
  for(const b of this.bursts){const r=R((1-b.a)*10)+3;g.lineStyle(1,0xffe08a,b.a);g.strokeRect(R(b.x)-r,R(b.y)-r,2*r,2*r);}
  // hero on top, opaque; light rim so it reads against the wall and enemies
  const hx=R(p.x),hy=R(p.y);
  const rdy2=p.cd<=0&&p.dash<=0,ex=Math.abs(p.fx)>0.3?Math.sign(p.fx):0,ey=Math.abs(p.fy)>0.3?Math.sign(p.fy):0;
  if(p.dash>0){const hz=Math.abs(p.dx)>=Math.abs(p.dy),w=hz?15:9,h=hz?9:15;g.fillStyle(0x0b0716,1);g.fillRect(hx-((w>>1)+1),hy-((h>>1)+1),w+2,h+2);g.fillStyle(0xffffff,1);g.fillRect(hx-(w>>1),hy-(h>>1),w,h);g.fillStyle(0x7fe8ff,1);g.fillRect(hx-1+ex*2,hy-1+ey*2,3,3);}
  else{g.fillStyle(0x0b0716,1);g.fillRect(hx-5,hy-8,11,15);
   g.fillStyle(rdy2?COL.pl:COL.plR,1);g.fillRect(hx-4,hy-4,9,9);g.fillRect(hx-3,hy-5,7,1);   // body + rounded top
   g.fillStyle(COL.plD,1);g.fillRect(hx-4,hy+3,9,2);g.fillRect(hx-3,hy+5,3,1);g.fillRect(hx+1,hy+5,3,1); // belt + feet
   g.fillStyle(0x1a1030,1);g.fillRect(hx-3,hy-3,7,3);                                   // visor
   g.fillStyle(rdy2?0x7fe8ff:0x4a5a80,1);g.fillRect(hx-2+ex,hy-3+ey,2,2);g.fillRect(hx+1+ex,hy-3+ey,2,2); // eyes look where you face
   g.fillStyle(COL.plD,1);g.fillRect(hx,hy-7,1,2);g.fillStyle(rdy2?COL.cd:0x4b3d6e,1);g.fillRect(hx-1,hy-8,3,2);} // antenna lamp: lit = dash ready
  if(!s.alive&&s.cause){const c=s.cause;g.lineStyle(1,0xff5a5a,1);g.strokeRect(R(c.ex)-8,R(c.ey)-8,16,16);
   g.lineStyle(1,0xffffff,1);g.strokeRect(hx-7,hy-8,15,17);} // hero marker too, so it stays findable at edges
  const f=1-Math.min(1,p.cd/0.9);g.fillStyle(0x2a2142,1);g.fillRect(10,H-8,60,4);g.fillStyle(f>=1?COL.cd:COL.plD,1);g.fillRect(10,H-8,R(60*f),4);this.lbl.setColor(f>=1?COL.txt:COL.dim);this.lbl.setText(f>=1?'DASH READY':'DASH');g.lineStyle(1,COL.wall,1);g.strokeRect(9,H-9,62,6);
  this.hud.setText(`TIME ${Math.floor(s.t)}   KILLS ${s.kills}`);this.hudC.setText(`${score(s)}`);this.hudR.setText(`BEST ${this.best}${snd.muted?'  MUTED':''}`);
  this.msg.setPadding(4,2,4,2);this.msg.setBackgroundColor(s.alive?null:'#0b0716');
  this.msg.setText(s.alive?(s.t<4?'move: arrows/WASD   dash: SPACE/Z\ndash THROUGH them (you cant be hurt mid-dash)':''):`caught. dash: ${s.cause&&s.cause.ready?'was ready':'was recharging ('+s.cause.cd.toFixed(1)+'s)'}\nscore ${score(s)}   SPACE or R to restart`);}
}
const game=new Phaser.Game({type:Phaser.WEBGL,width:W,height:H,parent:'game',pixelArt:true,backgroundColor:'#0b0716',scene:[Title,Play],scale:{mode:Phaser.Scale.NONE}});
window.__game=game;window.__snd=snd;
// integer scale in DEVICE pixels (studio units 6-7)
const fit=()=>{const d=devicePixelRatio,k=Math.max(1,Math.floor(Math.min(innerWidth*d/W,innerHeight*d/H)));const c=game.canvas;if(!c)return;c.style.width=(W*k/d)+'px';c.style.height=(H*k/d)+'px';};
addEventListener('resize',fit);setTimeout(fit,50);setTimeout(fit,500);
