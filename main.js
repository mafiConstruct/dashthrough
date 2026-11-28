if(this.paused){this.acc=0;this.dashPress=false;this.s.p.buf=0;import Phaser from 'phaser';
import {init,step,score,W,H,DT,PF} from './sim.js';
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
class Title extends Phaser.Scene{
 create(){const t=this.add;t.text(W/2,70,'DASHTHROUGH',{...FONT,fontSize:'28px',color:COL.txt}).setOrigin(.5);
  t.text(W/2,104,'dash through the swarm',{...FONT,fontSize:'10px',color:COL.dim}).setOrigin(.5);
  t.text(W/2,160,'arrows / WASD  move\nSPACE / Z      dash (cannot be hurt while dashing)\ndash INTO drifters to destroy them',{...FONT,fontSize:'10px',color:'#e8e0ff',align:'left',lineSpacing:4}).setOrigin(.5);
  t.text(W/2,222,'best '+best(),{...FONT,fontSize:'10px',color:COL.dim}).setOrigin(.5);
  this.go=t.text(W/2,262,'press SPACE to start',{...FONT,fontSize:'12px',color:COL.txt}).setOrigin(.5);
  t.text(W/2,H-12,'M mute   (sound is synthesized)',{...FONT,fontSize:'8px',color:COL.dim}).setOrigin(.5);
  const go=()=>{snd.init();this.scene.start('play');};const kb=this.input.keyboard;kb.on('keydown-SPACE',go);kb.on('keydown-Z',go);kb.addKey('M').on('down',()=>{snd.init();snd.muted=!snd.muted;});window.__title=this;}
 update(t){this.go.setAlpha(Math.floor(t/500)%2?0.35:1);
  }
}
class Play extends Phaser.Scene{
 constructor(){super('play');}
 create(){const qs=new URLSearchParams(location.search);this.s=init(qs.get('seed')?+qs.get('seed'):(Math.random()*1e9)|0);
  this.bursts=[];this.trail=[];this.acc=0;this.deadT=0;this.wasReady=true;this.best=best();this.saved=false;
  this.g=this.add.graphics();
  this.k=this.input.keyboard.addKeys({l:'LEFT',r:'RIGHT',u:'UP',d:'DOWN',a:'A',dd:'D',w:'W',s:'S'});const kb=this.input.keyboard;const act=()=>{if(this.s.alive){this.dashPress=true;}else if(this.deadT>0.6){this.scene.restart();}};kb.on('keydown-SPACE',act);kb.on('keydown-Z',act);kb.addKey('R').on('down',()=>this.scene.restart());kb.addKey('P').on('down',()=>{if(this.s.alive)this.paused=!this.paused;});kb.on('keydown-M',()=>{snd.muted=!snd.muted;});
  this.lbl=this.add.text(74,H-13,'DASH',{...FONT,fontSize:'8px',color:COL.dim});
  this.hud=this.add.text(10,3,'',{...FONT,fontSize:'10px',color:COL.txt});
  this.msg=this.add.text(W/2,H-52,'',{...FONT,fontSize:'12px',color:COL.txt,align:'center'}).setOrigin(.5);
  this.dashPress=false;this.paused=false;window.__g=this;}
 update(t,dt){const k=this.k,s=this.s;
  if(this.paused){this.acc=0;this.msg.setText('paused   P to resume   M mute '+(snd.muted?'(muted)':'(sound on)'));this.msg.setBackgroundColor('#0b0716');this.msg.setPosition(W/2,H/2-70);return;}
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
  const f=1-Math.min(1,p.cd/0.9);g.fillStyle(0x2a2142,1);g.fillRect(10,H-8,60,4);g.fillStyle(f>=1?COL.cd:COL.plD,1);g.fillRect(10,H-8,R(60*f),4);this.lbl.setColor(f>=1?COL.txt:COL.dim);
  this.hud.setText(`TIME ${Math.floor(s.t)}  KILLS ${s.kills}  SCORE ${score(s)}  BEST ${this.best}${snd.muted?'  MUTED':''}  P pause`);
  this.msg.setPadding(4,2,4,2);this.msg.setBackgroundColor(s.alive?null:'#0b0716');
  this.msg.setText(s.alive?(s.t<4?'move: arrows/WASD   dash: SPACE/Z\ndash THROUGH them (you cant be hurt mid-dash)':''):`caught. dash: ${s.cause&&s.cause.ready?'was ready':'was recharging ('+s.cause.cd.toFixed(1)+'s)'}\nscore ${score(s)}   SPACE or R to restart`);}
}
const game=new Phaser.Game({type:Phaser.WEBGL,width:W,height:H,parent:'game',pixelArt:true,backgroundColor:'#0b0716',scene:[Title,Play],scale:{mode:Phaser.Scale.NONE}});
window.__game=game;window.__snd=snd;
// integer scale in DEVICE pixels (studio units 6-7)
const fit=()=>{const d=devicePixelRatio,k=Math.max(1,Math.floor(Math.min(innerWidth*d/W,innerHeight*d/H)));const c=game.canvas;if(!c)return;c.style.width=(W*k/d)+'px';c.style.height=(H*k/d)+'px';};
addEventListener('resize',fit);setTimeout(fit,50);setTimeout(fit,500);
