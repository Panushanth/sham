'use strict';
const canvas=document.querySelector('#portrait'),ctx=canvas.getContext('2d');
const settings={spacing:3.1,radius:105,force:3.8,spring:.045,friction:.84};
const mouse={x:-9999,y:-9999,active:false};let W,H,particles=[],start=0,tiltX=0,tiltY=0,ready=false;
const img=new Image();img.onload=()=>{ready=true;resize()};img.src=window.PORTRAIT_DATA;
function resize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);if(!ready)return;
const scale=Math.min(W*.88/img.width,H*.65/img.height),w=Math.round(img.width*scale),h=Math.round(img.height*scale),ox=(W-w)/2,oy=H*.08+(H*.65-h)/2;
const sample=document.createElement('canvas');sample.width=w;sample.height=h;const s=sample.getContext('2d');s.drawImage(img,0,0,w,h);const data=s.getImageData(0,0,w,h).data;particles=[];
const step=Math.max(2,Math.round(settings.spacing*(W<600?.8:1)));
for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){const i=(y*w+x)*4;const a=data[i+3]/255;const l=(data[i]*.299+data[i+1]*.587+data[i+2]*.114)/255;const b=Math.pow(Math.max(0,(l-.055)/.945),1.25)*a;if(b<.045)continue;particles.push({tx:ox+x,ty:oy+y,x:ox+x,y:oy+y,vx:0,vy:0,b,r:step*(.15+b*.30),delay:y/h*850+Math.random()*450,depth:Math.random()*.7+.3});}
const textCanvas=document.createElement('canvas');textCanvas.width=W;textCanvas.height=H;const t=textCanvas.getContext('2d');
const fontSize=Math.min(W*.145,H*.105,100);t.font=`bold ${fontSize}px Arial, sans-serif`;t.textAlign='center';t.textBaseline='middle';t.fillStyle='white';t.fillText('Sorry Bro',W/2,H*.83);
const td=t.getImageData(0,0,W,H).data;const ts=Math.max(2,Math.round(step*.8));
for(let y=Math.max(0,Math.floor(H*.83-fontSize));y<Math.min(H,H*.83+fontSize);y+=ts)for(let x=0;x<W;x+=ts){const b=td[(y*W+x)*4+3]/255;if(b<.2)continue;particles.push({tx:x,ty:y,x,y,vx:0,vy:0,b,r:ts*.39,delay:950+Math.random()*650,depth:.55});}
replay();}
function replay(){start=performance.now();for(const p of particles){p.x=p.tx+(Math.random()-.5)*W*.9;p.y=p.ty- H*(.2+Math.random()*.65);p.vx=p.vy=0;}}
function scatter(){for(const p of particles){const a=Math.random()*Math.PI*2,v=8+Math.random()*28;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;}}
function frame(now){ctx.fillStyle='#000';ctx.fillRect(0,0,W||innerWidth,H||innerHeight);const elapsed=now-start;tiltX+=((mouse.active?(mouse.x-W/2)*.025:0)-tiltX)*.07;tiltY+=((mouse.active?(mouse.y-H/2)*.025:0)-tiltY)*.07;
for(const p of particles){if(elapsed<p.delay)continue;const tx=p.tx+tiltX*p.depth,ty=p.ty+tiltY*p.depth;p.vx+=(tx-p.x)*settings.spring;p.vy+=(ty-p.y)*settings.spring;if(mouse.active){const dx=p.x-mouse.x,dy=p.y-mouse.y,dist=Math.hypot(dx,dy);if(dist<settings.radius){const f=(1-dist/settings.radius)*settings.force;const a=dist>.01?Math.atan2(dy,dx):0;p.vx+=Math.cos(a)*f;p.vy+=Math.sin(a)*f;}}p.vx*=settings.friction;p.vy*=settings.friction;p.x+=p.vx;p.y+=p.vy;const fade=Math.min(1,(elapsed-p.delay)/450);const light=Math.min(1,p.b*1.28);ctx.fillStyle=`rgba(255,255,255,${light*fade})`;ctx.fillRect(p.x,p.y,p.r*2,p.r*2);}
requestAnimationFrame(frame)}requestAnimationFrame(frame);
canvas.addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.active=true});canvas.addEventListener('pointerdown',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.active=true});for(const event of ['pointerleave','pointercancel','pointerup'])canvas.addEventListener(event,e=>{if(event!=='pointerup'||e.pointerType!=='mouse')mouse.active=false});window.addEventListener('blur',()=>mouse.active=false);window.addEventListener('resize',resize);document.querySelector('#replay').onclick=replay;document.querySelector('#burst').onclick=scatter;document.querySelector('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};window.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();scatter()}});
