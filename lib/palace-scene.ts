// @ts-nocheck
/**
 * The Agaram Palace world: a Chettinad house modelled on the venue's own photos, its forecourt,
 * the lotus-pond muhurtham stage and the paddy fields behind. Built in code, no model files.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

export type PathKey = { t: number; p: [number, number, number]; l: [number, number, number] };

/** Camera path for the invitation film: fields, fountain, welcome board, door, hall, pond stage. */
export const STORY_PATH: PathKey[] = [
  { t: 0, p: [-62, 46, 96], l: [0, 0, -22] },
  { t: 0.14, p: [-30, 18, 52], l: [0, 2, -6] },
  { t: 0.273, p: [8.5, 2.1, 18.5], l: [0, 3.6, 0] },
  { t: 0.43, p: [6.0, 1.65, 11.8], l: [3.5, 2.7, 6.4] },
  { t: 0.56, p: [0, 1.95, 3.4], l: [0, 2.05, -8] },
  { t: 0.66, p: [0, 1.95, -6.2], l: [0, 1.7, -16] },
  { t: 0.73, p: [-1.6, 1.8, -13.0], l: [0.3, 1.3, -21] },
  { t: 1, p: [0, 1.7, -15.4], l: [0, 1.45, -21.5] },
];

export type Palace = {
  /** Draw one frame. p is 0..1 along the path, t is seconds for flames. */
  render: (p: number, t: number) => void;
  resize: (w: number, h: number) => void;
  dispose: () => void;
};

export async function createPalace(canvas: HTMLCanvasElement, opts: { path?: PathKey[]; light?: boolean } = {}): Promise<Palace> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const mobile = opts.light ?? matchMedia("(pointer:coarse)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
  const pm = new THREE.PMREMGenerator(renderer);
  const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;

  const scene=new THREE.Scene();

  /* ---------- canvas textures ---------- */
  const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
  function ctex(w,h,draw,{rep=true,srgb=true}={}){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
  function noise(g,w,h,a,n=3000,cols=['#000','#fff']){for(let i=0;i<n;i++){g.globalAlpha=a*rnd();g.fillStyle=cols[i%cols.length];const s=1+rnd()*3;g.fillRect(rnd()*w,rnd()*h,s,s)}g.globalAlpha=1}
  const T={};
  T.plaster=ctex(256,256,(g,w,h)=>{g.fillStyle='#f3efe7';g.fillRect(0,0,w,h);noise(g,w,h,.05,2500,['#c9bfae','#ffffff'])});
  T.granite=ctex(256,256,(g,w,h)=>{g.fillStyle='#9b958b';g.fillRect(0,0,w,h);noise(g,w,h,.35,9000,['#5e5a54','#c9c4ba','#7a746b']);g.strokeStyle='rgba(60,55,50,.35)';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2)});
  T.walk=ctex(256,256,(g,w,h)=>{g.fillStyle='#8f8b84';g.fillRect(0,0,w,h);noise(g,w,h,.25,6000,['#6c6862','#b3aea5']);g.strokeStyle='rgba(50,48,44,.5)';g.lineWidth=2;g.strokeRect(0,0,w,h/2);g.strokeRect(w/2,h/2,w/2,h/2);g.strokeRect(0,h/2,w/2,h/2)});
  T.teak=ctex(128,512,(g,w,h)=>{g.fillStyle='#6a3519';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.strokeStyle=`rgba(${30+rnd()*40},${12+rnd()*15},5,${.25+rnd()*.3})`;g.lineWidth=1+rnd()*2;g.beginPath();const x=rnd()*w;g.moveTo(x,0);g.bezierCurveTo(x+rnd()*10-5,h*.3,x+rnd()*10-5,h*.6,x+rnd()*8-4,h);g.stroke()}});
  T.ceil=ctex(512,256,(g,w,h)=>{g.fillStyle='#c27a44';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#b86e3a':'#c98650';g.fillRect(i*64,0,64,h)}noise(g,w,h,.08,2000,['#7a3e1c','#e0a070']);g.fillStyle='#5a2e14';g.fillRect(0,0,w,18);g.fillRect(0,h/2,w,14)});
  T.roof=ctex(256,256,(g,w,h)=>{g.fillStyle='#9a4428';g.fillRect(0,0,w,h);const rh=32,cw=32;for(let r=0;r<h/rh;r++)for(let c=0;c<w/cw;c++){const v=rnd()*24-12;const x=c*cw+(r%2?cw/2:0),y=r*rh;const gr=g.createLinearGradient(0,y,0,y+rh);gr.addColorStop(0,`rgb(${150+v},${68+v*.5},${42+v*.3})`);gr.addColorStop(.75,`rgb(${175+v},${85+v*.5},${55+v*.3})`);gr.addColorStop(1,`rgb(${95+v},${40},${26})`);g.fillStyle=gr;g.beginPath();g.moveTo(x,y);g.lineTo(x+cw,y);g.lineTo(x+cw,y+rh-4);g.quadraticCurveTo(x+cw/2,y+rh+3,x,y+rh-4);g.fill();g.fillStyle='rgba(255,220,190,.12)';g.fillRect(x+cw*.3,y+2,cw*.25,rh-8)}});
  T.pavers=ctex(512,512,(g,w,h)=>{g.fillStyle='#4e5054';g.fillRect(0,0,w,h);const pw=64,ph=32;for(let r=0;r<h/ph;r++)for(let c=-1;c<w/pw+1;c++){const x=c*pw+(r%2?pw/2:0),y=r*ph;const band=((c+r*2)>>2)%3;const base=band==0?[92,95,99]:band==1?[132,135,139]:[160,162,165];const v=rnd()*16-8;g.fillStyle=`rgb(${base[0]+v},${base[1]+v},${base[2]+v})`;g.beginPath();g.roundRect(x+2,y+2,pw-4,ph-4,5);g.fill();g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+5,y+4,pw-12,4)}});
  T.red=ctex(256,256,(g,w,h)=>{const s=w/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=rnd()*14-7;g.fillStyle=`rgb(${196+v},${84+v*.5},${64+v*.5})`;g.fillRect(i*s,j*s,s,s)}g.strokeStyle='rgba(120,40,25,.45)';g.lineWidth=2;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,h);g.stroke();g.beginPath();g.moveTo(0,i*s);g.lineTo(w,i*s);g.stroke()}g.fillStyle='#f6efe2';for(let i=0;i<=2;i++)for(let j=0;j<=2;j++){g.save();g.translate(i*s,j*s);for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.beginPath();g.ellipse(0,9,4,9,0,0,Math.PI*2);g.fill()}g.restore()}});
  T.athangudi=ctex(256,256,(g,w,h)=>{g.fillStyle='#efe2c4';g.fillRect(0,0,w,h);const s=w/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.save();g.translate(i*s,j*s);g.strokeStyle='#d26a2a';g.lineWidth=7;for(const[x,y]of[[0,0],[s,0],[0,s],[s,s]]){g.beginPath();g.arc(x,y,s*.42,0,Math.PI*2);g.stroke()}g.fillStyle='#b8362a';g.beginPath();g.moveTo(s/2,s*.28);g.lineTo(s*.72,s/2);g.lineTo(s/2,s*.72);g.lineTo(s*.28,s/2);g.fill();g.fillStyle='#e8a83a';g.beginPath();g.arc(s/2,s/2,s*.08,0,7);g.fill();g.restore()}});
  T.diamond=ctex(128,32,(g,w,h)=>{g.fillStyle='#f6efe2';g.fillRect(0,0,w,h);g.fillStyle='#b23a2a';for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x+8,4);g.lineTo(x+16,16);g.lineTo(x+8,28);g.lineTo(x,16);g.fill()}});
  T.grass=ctex(256,256,(g,w,h)=>{g.fillStyle='#4f7a2e';g.fillRect(0,0,w,h);noise(g,w,h,.4,9000,['#3d6324','#6c9a3c','#5a8a33'])});
  T.soil=ctex(128,128,(g,w,h)=>{g.fillStyle='#3e2f22';g.fillRect(0,0,w,h);noise(g,w,h,.4,2000,['#2a1f16','#5a4634'])});

  function drawWin(g,x,y,w,h){
    g.fillStyle='#f2a52b';g.fillRect(x-7,y-7,w+14,h+14);
    g.fillStyle='#fff';g.fillRect(x-3,y-3,w+6,h+6);
    g.fillStyle='#1f5aa8';g.fillRect(x,y,w,h);
    const b=Math.max(4,w*.07),vh=h*.18;
    g.fillStyle='#163f7a';for(let i=1;i<6;i++)g.fillRect(x+b,y+b+i*vh/6,w-2*b,2);
    const lw=(w-3*b)/2,ly=y+b+vh+b,lh=h-vh-3*b;
    for(let k=0;k<2;k++){const lx=x+b+k*(lw+b);g.fillStyle='#8ccf55';g.fillRect(lx,ly,lw,lh);g.fillStyle='#5aa33a';g.fillRect(lx+lw*.15,ly+lh*.06,lw*.7,lh*.4);g.fillRect(lx+lw*.15,ly+lh*.52,lw*.7,lh*.42);g.fillStyle='#1f5aa8';g.fillRect(lx+lw*.45,ly,lw*.1,lh)}
  }
  T.win=ctex(256,384,(g,w,h)=>{g.fillStyle='#f3efe7';g.fillRect(0,0,w,h);drawWin(g,14,14,w-28,h-28)},{rep:false});
  function panelRow(g,x0,x1,y,h){let x=x0,k=0;while(x<x1-h){if(k%2==0){g.fillStyle='#2f8a3a';g.fillRect(x,y,h,h);g.fillStyle='#f6c13a';g.fillRect(x+3,y+3,h-6,h-6);g.fillStyle='#e8681f';for(let a=0;a<4;a++){g.beginPath();g.ellipse(x+h/2+Math.cos(a*Math.PI/2)*h*.16,y+h/2+Math.sin(a*Math.PI/2)*h*.16,h*.13,h*.13,0,0,7);g.fill()}x+=h+10}else{const pw=h*2.6;g.fillStyle='#f2a52b';g.beginPath();g.roundRect(x,y+2,pw,h-4,h/2);g.fill();g.fillStyle='#c4232e';g.beginPath();g.roundRect(x+3,y+5,pw-6,h-10,h/2);g.fill();g.fillStyle='#fff';g.beginPath();g.roundRect(x+7,y+9,pw-14,h-18,h/2);g.fill();x+=pw+10}k++}}
  function bands(g,w,y,list){for(const[c,t]of list){g.fillStyle=c;g.fillRect(0,y,w,t);y+=t}return y}
  T.wing=ctex(1024,1075,(g,w,h)=>{
    const m=128,Y=v=>(8.4-v)*m;
    g.fillStyle='#f6f3ec';g.fillRect(0,0,w,h);noise(g,w,h,.03,1500,['#d8d0c2']);
    // plinth
    g.fillStyle='#f6efe2';g.fillRect(0,Y(.45),w,.45*m);g.fillStyle='#b23a2a';for(let x=0;x<w;x+=24){g.beginPath();g.moveTo(x+12,Y(.4));g.lineTo(x+24,Y(.22));g.lineTo(x+12,Y(.04));g.lineTo(x,Y(.22));g.fill()}
    bands(g,w,Y(.5),[['#1f4fa0',6],['#fff',4],['#c4232e',8]]);
    // floor band
    bands(g,w,Y(4.42),[['#f2a52b',8],['#fff',6],['#c4232e',12],['#fff',6],['#1f4fa0',8],['#2f8a3a',6]]);
    // top cornice
    bands(g,w,0,[['#c4232e',14],['#fff',6],['#f2a52b',10],['#fff',6],['#1f4fa0',8]]);
    // pilasters
    for(const px of[0,w-46]){g.fillStyle='#fff';g.fillRect(px,0,46,h);g.fillStyle='#c4232e';g.fillRect(px+18,46,10,h-46-.5*m);g.fillStyle='#f2a52b';g.fillRect(px+12,46,4,h-46-.5*m);g.fillRect(px+30,46,4,h-46-.5*m)}
    // panel rows
    panelRow(g,90,w-90,Y(.98),.34*m);panelRow(g,90,w-90,Y(4.92),.34*m);
    // windows + arches
    for(const cx of[2.1,5.9])for(const[sill,top]of[[1.15,3.05],[5.25,7.15]]){
      const ww=1.3*m,x=cx*m-ww/2,y=Y(top),hh=(top-sill)*m;
      drawWin(g,x,y,ww,hh);
      g.fillStyle='#c4232e';g.fillRect(x-14,Y(sill)+4,16,16);g.fillRect(x+ww-2,Y(sill)+4,16,16);
      g.fillStyle='#f2a52b';g.fillRect(x-18,Y(sill)+6,ww+36,6);
      const ay=Y(top)-.5*m,r=.72*m;
      for(const[c,rr]of[['#c4232e',r],['#fff',r-8],['#2f8a3a',r-12],['#fff',r-20],['#f2a52b',r-24],['#fff',r-28]]){g.fillStyle=c;g.beginPath();g.arc(cx*m,ay+r*.55,rr,Math.PI,0);g.fill()}
      g.fillStyle='#f6f3ec';g.fillRect(cx*m-r-2,ay+r*.55,2*r+4,.5*m)
    }
  },{rep:false});
  T.door=ctex(256,512,(g,w,h)=>{g.fillStyle='#3b2114';g.fillRect(0,0,w,h);for(let i=0;i<3;i++){const y=30+i*155;const gr=g.createLinearGradient(30,y,w-30,y+130);gr.addColorStop(0,'#5a3420');gr.addColorStop(1,'#2a160c');g.fillStyle=gr;g.beginPath();i==0?g.roundRect(30,y,w-60,130,[60,60,6,6]):g.roundRect(30,y,w-60,130,6);g.fill();g.strokeStyle='#1c0e07';g.lineWidth=5;g.stroke()}g.fillStyle='#c79a3c';for(const y of[200,206]){g.beginPath();g.arc(w-30,y+40,9,0,7);g.fill()}});
  T.stage=ctex(1536,512,(g,w,h)=>{
    g.fillStyle='#6b2a2c';g.fillRect(0,0,w,h);noise(g,w,h,.05,3000,['#4a1a1c','#8a3a3a']);
    const cw=420;g.fillStyle='#f4efe6';g.fillRect(w/2-cw/2,0,cw,h);
    g.strokeStyle='#d4a640';g.lineWidth=6;const cx=w/2,cy=h*.52;
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(Math.abs(i)+Math.abs(j)>2)continue;g.beginPath();g.arc(cx+i*34,cy+j*34,18,0,7);g.stroke()}
    g.strokeStyle='#3a2a20';g.lineWidth=4;g.beginPath();g.moveTo(cx,cy-110);g.lineTo(cx+110,cy);g.lineTo(cx,cy+110);g.lineTo(cx-110,cy);g.closePath();g.stroke();
    const pal=['#e8b0a0','#9bc7c0','#e4c27a','#c8d6e8','#f0c6c6'];
    for(const side of[-1,1])for(let r=0;r<2;r++)for(let c=0;c<3;c++){const x=w/2+side*(cw/2+60+c*120)-(side<0?80:0),y=60+r*220;g.fillStyle='#d4a640';g.beginPath();g.roundRect(x-6,y-6,92,152,[46,46,4,4]);g.fill();g.fillStyle=pal[(r*3+c)%5];g.beginPath();g.roundRect(x,y,80,140,[40,40,2,2]);g.fill();noise(g,0,0,0,0)}
    g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;for(const x of[w/2-cw/2+10,w/2+cw/2-10]){for(let y=10;y<h;y+=26){g.beginPath();g.arc(x,y,8,0,7);g.stroke()}}
  },{rep:false});
  T.kolam=ctex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=6;g.lineCap='round';const n=5,s=w/(n+1.2),o=(w-(n-1)*s)/2;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=o+i*s,y=o+j*s;if(Math.abs(i-2)+Math.abs(j-2)>2)continue;g.beginPath();g.arc(x,y,5,0,7);g.fill();g.beginPath();g.ellipse(x,y,s*.5,s*.22,Math.PI/4,0,7);g.stroke();g.beginPath();g.ellipse(x,y,s*.5,s*.22,-Math.PI/4,0,7);g.stroke()}g.lineWidth=5;g.beginPath();g.arc(w/2,h/2,w*.46,0,7);g.stroke();for(let a=0;a<16;a++){const x=w/2+Math.cos(a*Math.PI/8)*w*.46,y=h/2+Math.sin(a*Math.PI/8)*w*.46;g.beginPath();g.arc(x,y,16,0,7);g.stroke()}},{rep:false});
  T.frond=ctex(128,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#4f7a2a';g.lineWidth=5;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();for(let y=10;y<h;y+=9){const l=(w/2-4)*Math.sin(Math.PI*y/h)*.95+6;g.strokeStyle=y%2?'#5f8f32':'#4d7f2a';g.lineWidth=4;g.beginPath();g.moveTo(w/2,y);g.lineTo(w/2-l,y+26);g.moveTo(w/2,y);g.lineTo(w/2+l,y+26);g.stroke()}},{rep:false});
  T.fan=ctex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let a=0;a<28;a++){const t=Math.PI*(.05+.9*a/27);g.strokeStyle=a%2?'#4f7a2a':'#6a9a3a';g.lineWidth=9;g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2-Math.cos(t)*w*.5,h-Math.sin(t)*h*.95);g.stroke()}},{rep:false});
  T.banana=ctex(128,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#5f9a34';g.beginPath();g.ellipse(w/2,h/2,w*.48,h*.49,0,0,7);g.fill();g.strokeStyle='#d9e88a';g.lineWidth=4;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();g.strokeStyle='rgba(40,80,20,.4)';g.lineWidth=2;for(let y=10;y<h;y+=12){g.beginPath();g.moveTo(w/2,y);g.lineTo(4,y+20);g.moveTo(w/2,y);g.lineTo(w-4,y+20);g.stroke()}},{rep:false});
  T.glow=ctex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(.25,'rgba(255,180,90,.55)');gr.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)},{rep:false});
  T.flame=ctex(32,64,(g,w,h)=>{const gr=g.createRadialGradient(16,44,1,16,40,20);gr.addColorStop(0,'#fffbe0');gr.addColorStop(.4,'#ffc24a');gr.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=gr;g.beginPath();g.moveTo(16,2);g.quadraticCurveTo(30,40,16,62);g.quadraticCurveTo(2,40,16,2);g.fill()},{rep:false});

  /* ---------- materials ---------- */
  const S=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0,envMap:envTex,envMapIntensity:.3},o));
  const M={
   plaster:S({map:T.plaster,bumpMap:T.plaster,bumpScale:1.2}),granite:S({map:T.granite,bumpMap:T.granite,bumpScale:2,roughness:.75}),walk:S({map:T.walk}),teak:S({map:T.teak,roughness:.55}),
   ceil:S({map:T.ceil,roughness:.7}),ceilR:S({map:(()=>{const t=T.ceil.clone();t.center.set(.5,.5);t.rotation=Math.PI/2;return t})(),roughness:.7}),roofR:S({map:(()=>{const t=T.roof.clone();t.center.set(.5,.5);t.rotation=Math.PI/2;return t})(),bumpMap:(()=>{const t=T.roof.clone();t.center.set(.5,.5);t.rotation=Math.PI/2;return t})(),bumpScale:4,roughness:.8}),roof:S({map:T.roof,bumpMap:T.roof,bumpScale:4,roughness:.8,side:THREE.DoubleSide}),pavers:S({map:T.pavers,bumpMap:T.pavers,bumpScale:3,roughness:.9}),
   red:S({map:T.red,roughness:.45}),athangudi:S({map:T.athangudi,roughness:.35}),diamond:S({map:T.diamond}),grass:S({map:T.grass}),soil:S({map:T.soil}),
   white:S({color:'#f6f3ec'}),yellow:S({color:'#f2b632',roughness:.6}),redp:S({color:'#c4232e'}),bluep:S({color:'#1f4fa0'}),greenp:S({color:'#2f8a3a'}),
   gold:S({color:'#c9973a',metalness:1,roughness:.28,envMap:envTex,envMapIntensity:1.2}),
   water:S({color:'#2e5754',metalness:.35,roughness:.12,envMap:envTex,envMapIntensity:.9}),
   black:S({color:'#1c1c1e',roughness:.3}),cap:S({color:'#8a3a22',roughness:.7}),carpet:S({color:'#8a5a46',roughness:1}),skirt:S({color:'#b8955a',metalness:.3,roughness:.5}),
   win:S({map:T.win}),wing:S({map:T.wing}),door:S({map:T.door,roughness:.5}),stage:S({map:T.stage}),
   kolam:new THREE.MeshBasicMaterial({map:T.kolam,transparent:true,depthWrite:false}),
   frond:S({map:T.frond,alphaTest:.4,side:THREE.DoubleSide}),fan:S({map:T.fan,alphaTest:.4,side:THREE.DoubleSide}),banana:S({map:T.banana,alphaTest:.4,side:THREE.DoubleSide}),
   trunk:S({color:'#5e5348',roughness:1}),bananaTrunk:S({color:'#7a8f3e'}),cane:S({color:'#d9b77a',roughness:.9}),
   plant:S({color:'#ffffff',roughness:.8}),
  };
  const TILE={plaster:2,granite:.8,walk:1.2,teak:1,ceil:2.4,roof:1.6,pavers:2.2,red:.6,athangudi:.9,diamond:.6,grass:3,soil:1};
  const tileOf=m=>{for(const k in M)if(M[k]===m)return TILE[k];return 0};

  /* ---------- builders ---------- */
  const world=new THREE.Group();scene.add(world);
  function scaleUV(geo,w,h,d,t){if(!t)return geo;const uv=geo.attributes.uv;const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;uv.setXY(i,uv.getX(i)*dims[f][0]/t,uv.getY(i)*dims[f][1]/t)}return geo}
  function B(x0,x1,y0,y1,z0,z1,mat,{cast=true,recv=true,parent=world,tile=0}={}){
    const w=x1-x0,h=y1-y0,d=z1-z0;const g=new THREE.BoxGeometry(w,h,d);
    scaleUV(g,w,h,d,Array.isArray(mat)?tile:tileOf(mat));
    const m=new THREE.Mesh(g,mat);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.castShadow=cast;m.receiveShadow=recv;parent.add(m);return m}
  function plane(w,h,mat,x,y,z,ry=0,parent=world){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;parent.add(m);return m}
  function floorPlane(x0,x1,z0,z1,y,mat){const w=x1-x0,d=z1-z0,g=new THREE.PlaneGeometry(w,d);const t=tileOf(mat);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/t,uv.getY(i)*d/t);const m=new THREE.Mesh(g,mat);m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);m.receiveShadow=true;world.add(m);return m}
  function lathe(pts,seg=24){return new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg)}
  const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3();
  const mat4=(x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0,rz=0)=>new THREE.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));
  function kit(parts,places,{cast=true}={}){for(const p of parts){const im=new THREE.InstancedMesh(p.geo,p.mat,places.length);places.forEach((pl,i)=>im.setMatrixAt(i,pl.clone().multiply(p.m||new THREE.Matrix4())));im.castShadow=cast;im.receiveShadow=true;world.add(im)}}
  function inst(geo,mat,mats,colors){const im=new THREE.InstancedMesh(geo,mat,mats.length);mats.forEach((m,i)=>im.setMatrixAt(i,m));if(colors){colors.forEach((c,i)=>im.setColorAt(i,new THREE.Color(c)))}im.castShadow=false;im.receiveShadow=true;world.add(im);return im}
  function hipRoof(cx,cz,L,D,yE,yR,ry=0){
    // ridge along local x; L = length along ridge, D = depth across
    const hl=L/2,hd=D/2,ins=Math.min(hd,hl);const A=[-hl,yE,hd],Bv=[hl,yE,hd],C=[hl,yE,-hd],Dv=[-hl,yE,-hd],R0=[-hl+ins,yR,0],R1=[hl-ins,yR,0];
    const faces=[[A,Bv,R1,R0],[C,Dv,R0,R1],[Bv,C,R1],[Dv,A,R0]];const pos=[],uv=[],t=TILE.roof;
    const v3=a=>new THREE.Vector3(...a);
    for(const f of faces){const e0=v3(f[0]),e=v3(f[1]).sub(e0).normalize();const tri=f.length==4?[[0,1,2],[0,2,3]]:[[0,1,2]];
      for(let tr of tri){{const a=v3(f[tr[0]]),b=v3(f[tr[1]]),c=v3(f[tr[2]]);if(b.clone().sub(a).cross(c.clone().sub(a)).y<0)tr=[tr[0],tr[2],tr[1]]}for(const k of tr){const p=v3(f[k]);const rel=p.clone().sub(e0);const u=rel.dot(e);const vv=rel.clone().sub(e.clone().multiplyScalar(u)).length();pos.push(p.x,p.y,p.z);uv.push(u/t,vv/t)}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    const grp=new THREE.Group();grp.position.set(cx,0,cz);grp.rotation.y=ry;world.add(grp);
    const m=new THREE.Mesh(g,M.roof);m.castShadow=true;m.receiveShadow=true;grp.add(m);
    // half-round ridge and hip caps, like the real terracotta cappings
    for(const[a,b]of[[R0,R1],[A,R0],[Dv,R0],[Bv,R1],[C,R1]]){const pa=v3(a),pb=v3(b);if(pa.distanceTo(pb)<.01)continue;const len=pa.distanceTo(pb);
      const c=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,len,8,1,false,0,Math.PI),M.cap);c.position.copy(pa).add(pb).multiplyScalar(.5);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),pb.clone().sub(pa).normalize());c.rotateY(Math.PI/2);c.castShadow=true;grp.add(c)}
    // eave fascia board
    const fb=new THREE.Mesh(new THREE.BoxGeometry(L+.1,.18,.06),M.teak);fb.position.set(0,yE-.1,hd);grp.add(fb);const fb2=fb.clone();fb2.position.z=-hd;grp.add(fb2);
    return grp}
  function slope(x0,x1,zIn,zOut,yIn,yOut){
    // a lean-to tile slab, eave line parallel to x, running from zIn (yIn) to zOut (yOut)
    const dz=zOut-zIn,dy=yOut-yIn,len=Math.hypot(dz,dy),w=x1-x0;
    const g=new THREE.BoxGeometry(w,.12,len);scaleUV(g,w,.12,len,TILE.roof);
    const m=new THREE.Mesh(g,[M.teak,M.teak,M.roof,M.ceil,M.teak,M.teak]);m.position.set((x0+x1)/2,(yIn+yOut)/2,(zIn+zOut)/2);m.rotation.x=dz>=0?-Math.atan2(dy,dz):Math.atan2(dy,-dz);m.castShadow=true;m.receiveShadow=true;world.add(m);return m}

  /* ---------- pillar kits ---------- */
  function bracketParts(top){return[
   {geo:new THREE.BoxGeometry(.42,.22,.42),mat:M.teak,m:mat4(0,top-.3,0)},
   {geo:new THREE.BoxGeometry(1.15,.16,.3),mat:M.teak,m:mat4(0,top-.1,0)},
   {geo:new THREE.BoxGeometry(.3,.16,1.15),mat:M.teak,m:mat4(0,top-.1,0)},
   {geo:new THREE.BoxGeometry(.7,.1,.24),mat:M.teak,m:mat4(0,top-.24,0)}]}
  function granitePillar(H){return[
   {geo:new THREE.BoxGeometry(.5,.55,.5),mat:M.granite,m:mat4(0,.275,0)},
   {geo:new THREE.CylinderGeometry(.15,.17,H-1.1,8),mat:M.granite,m:mat4(0,.55+(H-1.1)/2,0)},
   {geo:new THREE.BoxGeometry(.4,.32,.4),mat:M.granite,m:mat4(0,1.35,0)},
   {geo:new THREE.BoxGeometry(.36,.26,.36),mat:M.granite,m:mat4(0,H-.75,0)},
   {geo:new THREE.CylinderGeometry(.19,.19,.06,12),mat:M.gold,m:mat4(0,H-.58,0)},
   ...bracketParts(H)]}
  function teakPillar(H){const sh=lathe([[0,0],[.25,0],[.25,.16],[.21,.22],[.2,.32],[.19,H*.35],[.16,H-.62],[.18,H-.55],[.15,H-.5],[.15,H-.4],[0,H-.4]],16);return[
   {geo:new THREE.CylinderGeometry(.27,.29,.18,12),mat:M.granite,m:mat4(0,.09,0)},
   {geo:sh,mat:M.teak,m:mat4(0,.18,0)},
   {geo:new THREE.CylinderGeometry(.215,.215,.06,16),mat:M.gold,m:mat4(0,.42,0)},
   {geo:new THREE.CylinderGeometry(.175,.175,.06,16),mat:M.gold,m:mat4(0,H-.38,0)},
   ...bracketParts(H)]}
  const P=(x,y,z,ry=0)=>mat4(x,y,z,ry);
  const glows=[];
  function glow(x,y,z,s=.9,base=1){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:T.glow,color:'#ffb35a',blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));sp.position.set(x,y,z);sp.scale.set(s,s,s);sp.userData.base=base;world.add(sp);glows.push(sp);return sp}

  /* ---------- ground & forecourt ---------- */
  floorPlane(-34,34,-6,62,0,M.pavers);floorPlane(-34,34,-40,-6,.01,M.grass);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),S({color:'#7a8a55'}));ground.rotation.x=-Math.PI/2;ground.position.y=-.02;world.add(ground);
  // compound walls
  B(-34.3,-34,0,2.3,-40,62,M.white);B(34,34.3,0,2.3,-40,62,M.white);B(-34.3,34.3,0,1.6,-40.3,-40,M.white);B(-34.4,34.4,1.6,1.72,-40.35,-39.95,M.granite);
  B(-34.4,-33.9,2.3,2.45,-40,62,M.granite);B(33.9,34.4,2.3,2.45,-40,62,M.granite);
  // lawns
  for(const s of[-1,1]){floorPlane(s<0?-34:26,s<0?-26:34,22,60,.03,M.grass)}
  floorPlane(-34,-24,-38,8,.03,M.grass);

  /* fountain */
  {
   const f=new THREE.Group();f.position.set(0,0,20);world.add(f);
   const add=(g,m,y=0)=>{const me=new THREE.Mesh(g,m);me.position.y=y;me.castShadow=true;me.receiveShadow=true;f.add(me);return me};
   add(new THREE.CylinderGeometry(3.3,3.3,.28,48),M.granite,.14);
   add(new THREE.CylinderGeometry(3.05,3.05,.3,48),M.grass,.16);
   add(new THREE.CylinderGeometry(1.75,1.75,.62,40),M.black,.31);
   add(new THREE.CylinderGeometry(1.6,1.6,.02,40),M.water,.58);
   const bowl=r=>{const g=lathe([[.12,0],[r*.55,.12],[r*.9,.3],[r,.46],[r*.96,.5],[r*.85,.4],[r*.5,.24],[0,.2]],96);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),rr=Math.hypot(x,z);if(rr<r*.5)continue;const th=Math.atan2(z,x);const k=1+.07*Math.abs(Math.cos(8*th))*(y/.5);p.setX(i,x*k);p.setZ(i,z*k);p.setY(i,y+.05*Math.abs(Math.cos(8*th))*(rr/r))}
    g.computeVertexNormals();return g};
   add(new THREE.CylinderGeometry(.32,.38,.9,20),M.white,.95);
   add(new THREE.CylinderGeometry(.33,.33,.08,20),M.greenp,.62);add(new THREE.CylinderGeometry(.34,.34,.06,20),M.yellow,.7);
   const WD=S({color:'#f6f3ec',side:THREE.DoubleSide});add(bowl(1.25),WD,1.25);
   add(new THREE.CylinderGeometry(.06+.2,.22,.7,16),M.white,2.0);add(new THREE.CylinderGeometry(.24,.24,.05,16),M.redp,1.78);add(new THREE.CylinderGeometry(.23,.23,.05,16),M.greenp,1.86);
   add(bowl(.95),WD,2.25);
   add(new THREE.CylinderGeometry(.17,.19,.6,16),M.white,2.95);add(new THREE.CylinderGeometry(.2,.2,.05,16),M.redp,2.72);
   add(bowl(.6),WD,3.15);
   add(new THREE.CylinderGeometry(.16,.12,.5,16),M.white,3.75);add(new THREE.CylinderGeometry(.17,.17,.05,16),M.redp,3.9);
   add(lathe([[0,0],[.16,.05],[.17,.2],[.1,.38],[0,.5]],16),M.yellow,4.0);
   const fl=[],fc=[];for(let i=0;i<180;i++){const a=rnd()*Math.PI*2,r=2.1+rnd()*.85;fl.push(mat4(Math.cos(a)*r,.4,20+Math.sin(a)*r,0,1,1,1));fc.push(['#e8417a','#f06aa0','#ffffff','#d9264a','#2f6f2a'][i%5])}
   inst(new THREE.SphereGeometry(.13,6,5),M.plant,fl,fc);
  }

  /* ---------- main building ---------- */
  const FL=.45; // veranda floor height
  // wings
  for(const s of[-1,1]){
    const x0=s<0?-15:7,x1=s<0?-7:15;
    B(x0,x1,0,8.4,-10,1.5,[M.plaster,M.plaster,M.white,M.plaster,M.wing,M.wing]);
    // side windows on outer side
    for(const z of[-2,-6])for(const y of[2.1,6.2])plane(1.25,1.9,M.win,s*15.02,y,z,s*Math.PI/2);
    // awnings over front windows
    for(const cx of[2.1,5.9])for(const y of[3.15,7.25]){const ax=x0+cx;const g=new THREE.BoxGeometry(1.75,.08,.75);scaleUV(g,1.75,.08,.75,TILE.roof);const a=new THREE.Mesh(g,[M.teak,M.teak,M.roof,M.teak,M.teak,M.teak]);a.position.set(ax,y,1.82);a.rotation.x=.42;a.castShadow=true;world.add(a)}
    // parapet
    B(x0,x1,8.4,8.55,1.2,1.5,M.white);B(x0,x1,8.95,9.12,1.2,1.5,M.redp);
    B(x0,x1,8.4,9.1,-10,-9.7,M.white);B(s<0?x0:x1-.3,s<0?x0+.3:x1,8.4,9.1,-10,1.5,M.white);B(s<0?x1-.3:x0,s<0?x1:x0+.3,8.4,9.1,-10,1.5,M.white);
    const bal=[];for(let x=x0+.45;x<x1-.3;x+=.24)bal.push(mat4(x,8.55,1.35));
    kit([{geo:lathe([[.06,0],[.09,.08],[.05,.18],[.1,.28],[.05,.38],[.07,.4]],8),mat:M.yellow}],bal,{cast:false});
    for(const cx of[x0+.15,x1-.15])for(const cz of[1.35,-9.85]){B(cx-.22,cx+.22,8.4,9.55,cz-.22,cz+.22,M.white);B(cx-.24,cx+.24,9.3,9.45,cz-.24,cz+.24,M.greenp);const u=new THREE.Mesh(lathe([[0,0],[.14,.04],[.16,.16],[.08,.3],[.03,.42],[0,.5]],12),M.yellow);u.position.set(cx,9.55,cz);world.add(u)}
    // wing wall lamps
    glow(x0+4,3.9,1.7,1.1,1);glow(x0+4,7.9,1.7,1.1,.8);
  }
  // ground veranda floor + steps
  B(-7,7,0,FL,-3,.7,[M.diamond,M.diamond,M.red,M.plaster,M.diamond,M.diamond],{tile:.6});
  for(let i=0;i<2;i++)B(-1.8,1.8,0,FL-.15*(i+1),.7+i*.4,1.1+i*.4,M.granite);
  // planting strips
  for(const s of[-1,1]){const xa=s<0?-15:1.8,xb=s<0?-1.8:15;B(xa,xb,0,.22,1.6,2.1,M.granite);B(xa,xb,0,.28,.7,1.6,M.soil,{cast:false})}
  {const pl=[],pc=[];for(let i=0;i<90;i++){let x=(rnd()*2-1)*14.6;if(Math.abs(x)<2.1)x+=x<0?-1.5:1.5;const z=.85+rnd()*.65,h=.45+rnd()*.45,col=['#5a1a2e','#8a2440','#2f5a24','#6a2a3a','#3f6a2a'][i%5];
    for(let k=0;k<7;k++){const a=k/7*Math.PI*2+rnd();pl.push(mat4(x,.28,z,a,1,h,1,.35+rnd()*.35,0));pc.push(col)}}
   const lg=new THREE.PlaneGeometry(.07,1,1,3);lg.translate(0,.5,0);const lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const y=lp.getY(i);lp.setX(i,lp.getX(i)*Math.sin(Math.PI*Math.min(1,y*1.05))*1.4+.0001);lp.setZ(i,.12*y*y)}lg.computeVertexNormals();
   inst(lg,S({color:'#ffffff',roughness:.6,side:THREE.DoubleSide}),pl,pc)}
  // core wall with door opening
  const ZW=-3;
  B(-7,-1,0,4.2,ZW-.3,ZW,M.plaster);B(1,7,0,4.2,ZW-.3,ZW,M.plaster);B(-1,1,3.4,4.2,ZW-.3,ZW,M.plaster);
  B(-1.2,-1,FL,3.5,ZW-.35,ZW+.05,M.teak);B(1,1.2,FL,3.5,ZW-.35,ZW+.05,M.teak);B(-1.2,1.2,3.4,3.6,ZW-.35,ZW+.05,M.teak);
  for(const x of[-4.6,-2.8,2.8,4.6])plane(1.15,1.75,M.win,x,2.15,ZW+.01);
  B(-7,-1.2,FL,FL+.14,ZW-.02,ZW+.02,M.diamond,{cast:false});B(1.2,7,FL,FL+.14,ZW-.02,ZW+.02,M.diamond,{cast:false});
  // doors
  const doors=[];for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(s*1,FL,ZW-.15);world.add(piv);const leaf=new THREE.Mesh(new THREE.BoxGeometry(1,2.95,.1),[M.teak,M.teak,M.teak,M.teak,M.door,M.door]);leaf.position.set(-s*.5,1.475,0);if(s>0)leaf.scale.x=-1;leaf.castShadow=true;piv.add(leaf);piv.userData.s=s;doors.push(piv)}
  // ground pillars + lower tile roof
  kit(granitePillar(4.2-FL),[-6,-4,-2,2,4,6].map(x=>P(x,FL,.25)));
  B(-7,7,3.95,4.2,-.05,.55,M.teak);
  slope(-7.2,7.2,.3,1.55,4.45,3.85);
  // upper veranda
  B(-7,7,4.2,4.45,-3,.6,[M.teak,M.teak,M.red,M.ceil,M.white,M.white],{tile:.6});
  B(-7,7,4.45,4.62,.3,.55,M.white);B(-7,7,4.62,4.68,.3,.55,M.bluep);
  B(-7,7,5.12,5.22,.3,.55,M.white);B(-7,7,5.22,5.28,.3,.55,M.redp);
  {const bal=[];for(let x=-6.85;x<6.9;x+=.22){if([-6,-4,-2,0,2,4,6].some(p=>Math.abs(p-x)<.2))continue;bal.push(mat4(x,4.68,.42))}
   kit([{geo:lathe([[.06,0],[.09,.08],[.05,.18],[.1,.28],[.05,.4],[.07,.44]],8),mat:M.yellow}],bal,{cast:false})}
  kit(teakPillar(3.45),[-6,-4,-2,0,2,4,6].map(x=>P(x,4.45,.42)));
  B(-7.3,7.3,7.9,8.15,.2,.7,M.teak);
  // upper block (hall ceiling) and upper wall
  B(-7,7,4.2,8.4,-10,-3,[M.plaster,M.plaster,M.white,M.ceil,M.plaster,M.plaster],{tile:2.4});
  for(const x of[-5,-2.6,2.6,5])plane(1.1,1.7,M.win,x,6.2,ZW+.01);
  {const d=new THREE.Mesh(new THREE.PlaneGeometry(1.4,2.6),M.door);d.position.set(0,5.75,ZW+.01);world.add(d)}
  for(const x of[-5,-1.3,1.3,5])glow(x,7.4,-2.7,.9,.9);
  // hipped roof
  hipRoof(0,-4.6,16.2,12.4,8.25,11.7);
  // hall interior
  B(-7,7,0,FL,-10,-3,[M.plaster,M.plaster,M.athangudi,M.plaster,M.plaster,M.plaster],{tile:.9});
  kit(teakPillar(4.2-FL),[-2.6,2.6].flatMap(x=>[-4.6,-6.5,-8.4].map(z=>P(x,FL,z))));
  for(const z of[-4.6,-6.5,-8.4])for(const x of[-5.6,5.6])glow(x,3.2,z,.6,.7);
  // hall back wall
  B(-7,-2,0,4.2,-10.3,-10,M.plaster);B(2,7,0,4.2,-10.3,-10,M.plaster);B(-2,2,3.4,4.2,-10.3,-10,M.plaster);
  B(-2.2,-2,FL,3.5,-10.35,-9.95,M.teak);B(2,2.2,FL,3.5,-10.35,-9.95,M.teak);
  for(const x of[-5,5])plane(1.1,1.6,M.win,x,2.1,-9.99,0);
  // banana trees + brass pots at entrance
  {const lf=[];for(const s of[-1,1]){const tx=s*2.35,tz=1.25;const tr=new THREE.Mesh(new THREE.CylinderGeometry(.11,.16,2.2,10),M.bananaTrunk);tr.position.set(tx,1.1+.2,tz);tr.castShadow=true;world.add(tr);for(let k=0;k<6;k++){const a=k/6*Math.PI*2+.3;lf.push(mat4(tx+Math.cos(a)*.45,2.5,tz+Math.sin(a)*.45,-a+Math.PI/2,1,1,1,0,(Math.PI/2-.5)*(1)))}}
   const g=new THREE.PlaneGeometry(.55,1.9,1,6);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,-.25*(y/.95)**2)}g.computeVertexNormals();
   const im=new THREE.InstancedMesh(g,M.banana,lf.length);lf.forEach((m,i)=>{const mm=m.clone();im.setMatrixAt(i,mm)});world.add(im);
   for(const s of[-1,1]){const k=new THREE.Mesh(lathe([[0,0],[.25,.05],[.33,.3],[.18,.6],[.12,.66],[.16,.72],[.05,1.25],[0,1.3]],20),M.gold);k.position.set(s*1.55,FL,.45);k.scale.setScalar(.7);world.add(k)}}
  // kolam at steps
  {const k=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.2),M.kolam);k.rotation.x=-Math.PI/2;k.position.set(0,.02,3.4);world.add(k)}
  // marigold strings along lower eave
  {const mm=[],mc=[];for(let x=-7;x<=7;x+=.14){const L=.35+((Math.sin(x*3.1)+1)/2)*.5;mm.push(mat4(x,3.82-L/2,1.5,0,1,L,1));mc.push(['#f28a1a','#fffdf2','#f6c21e','#fffdf2'][Math.round(x/.14+70)%4])}inst(new THREE.CylinderGeometry(.03,.03,1,6),M.plant,mm,mc)}

  /* ---------- side veranda block (right) ---------- */
  B(20,27,0,4.2,-6,22,M.plaster);
  B(17.5,20,0,FL,-6,22,[M.diamond,M.diamond,M.red,M.plaster,M.diamond,M.diamond],{tile:.6});
  kit(granitePillar(4-FL),[-4,-0.6,2.8,6.2,9.6,13,16.4,19.8].map(z=>P(17.85,FL,z,Math.PI/2)));
  B(17.6,18.1,3.75,4,-6,22,M.teak);
  hipRoof(23.3,8,29,11.6,3.85,6.6,Math.PI/2);
  for(const z of[-3,4.5,11,18])plane(1.1,1.7,M.win,19.99,2.2,z,-Math.PI/2);
  for(const z of[1,8,14.5])plane(1,2.3,M.door,19.99,1.6,z,-Math.PI/2);
  for(const z of[-2,5,12,19])glow(18.4,3.3,z,.7,.8);

  /* ---------- courtyard ---------- */
  const CZ=-18;
  // veranda floors
  B(-10,10,0,FL,-13,-10,M.red);B(-10,10,0,FL,-27,-23,M.red);B(-10,-5,0,FL,-23,-13,M.red);B(5,10,0,FL,-23,-13,M.red);
  B(-5,5,0,.3,-23,-13,M.walk);
  // pond
  B(-4,4,.05,.32,-14.2,-13.95,M.granite);B(-4,4,.05,.32,-22.05,-21.8,M.granite);B(-4,-3.75,.05,.32,-22,-14,M.granite);B(3.75,4,.05,.32,-22,-14,M.granite);
  {const w=new THREE.Mesh(new THREE.PlaneGeometry(7.5,7.6),M.water);w.rotation.x=-Math.PI/2;w.position.set(0,.31,CZ);world.add(w);
   const pd=[],pc=[];for(let i=0;i<150;i++){const x=(rnd()*2-1)*3.5,z=CZ+(rnd()*2-1)*3.6;if(Math.abs(x)<1.4&&Math.abs(z-CZ)<1.6&&rnd()<.8)continue;const s=.16+rnd()*.2;pd.push(mat4(x,.32+rnd()*.005,z,0,s,s,s,-Math.PI/2,rnd()*6));pc.push(['#4e8f2a','#6aa83a','#3f7a24','#7cb84a'][i%4])}
   inst(new THREE.CircleGeometry(1,14,.3,Math.PI*2-.6),M.plant,pd,pc);
   const lo=[];for(let i=0;i<26;i++){const x=(rnd()*2-1)*3.4,z=CZ+(rnd()*2-1)*3.5;lo.push(mat4(x,.42,z,rnd()*3))}
   inst(lathe([[0,0],[.05,.02],[.085,.08],[.07,.15],[.02,.2],[0,.19]],10),S({color:'#e8559a',roughness:.6}),lo)}
  // walls
  B(-10.4,-10,0,5.4,-27,-10,M.plaster);B(10,10.4,0,5.4,-27,-10,M.plaster);B(-10.4,10.4,0,5.4,-27.4,-27,M.plaster);
  for(const z of[-12,-25])for(const s of[-1,1])plane(1.1,1.7,M.win,s*9.99,2.3,z,-s*Math.PI/2);
  for(const z of[-15.5,-20.5])for(const s of[-1,1])plane(1.1,2.4,M.door,s*9.99,1.65,z,-s*Math.PI/2);
  // skirting
  B(-9.98,9.98,FL,FL+.14,-26.99,-26.95,M.diamond,{cast:false});
  // pillars
  {const gp=[],tp=[];for(const x of[-5,-1.7,1.7,5]){gp.push(P(x,FL,-13));gp.push(P(x,FL,-23))}for(const z of[-16.3,-19.7]){tp.push(P(-5,FL,z));tp.push(P(5,FL,z))}
   kit(granitePillar(3.6),gp);kit(teakPillar(3.6),tp);
   for(const p of[...gp,...tp]){_p.setFromMatrixPosition(p);glow(_p.x,3.55,_p.z,.55,1)}}
  // beams
  B(-5.2,5.2,3.95,4.2,-13.15,-12.85,M.teak);B(-5.2,5.2,3.95,4.2,-23.15,-22.85,M.teak);B(-5.15,-4.85,3.95,4.2,-23,-13,M.teak);B(4.85,5.15,3.95,4.2,-23,-13,M.teak);
  // roofs sloping inward
  slope(-10.4,10.4,-12.6,-10,4.15,5.45);
  slope(-10.4,10.4,-23.4,-27.4,4.15,5.45);
  {
   for(const s of[-1,1]){const x0=s*4.6,x1=s*10.4,dx=x1-x0,dy=1.3;const len=Math.hypot(dx,dy);const g=new THREE.BoxGeometry(len,.12,10);scaleUV(g,len,.12,10,TILE.roof);
    // rotate uv so tile rows run along z
    const m=new THREE.Mesh(g,[M.teak,M.teak,M.roofR,M.ceilR,M.teak,M.teak]);m.position.set((x0+x1)/2,4.15+dy/2,-18);m.rotation.z=Math.atan2(dy,dx)*(s>0?1:1);if(s<0)m.rotation.z=Math.atan2(-dy,dx)+Math.PI;m.rotation.z=s>0?Math.atan2(dy,Math.abs(dx)):-Math.atan2(dy,Math.abs(dx));m.castShadow=true;m.receiveShadow=true;world.add(m)}}
  // jasmine strings on inner eaves
  {const js=[],tips=[];const add=(x,z)=>{const L=.7+rnd()*.7;js.push(mat4(x,4.12-L/2,z,0,1,L,1));tips.push(mat4(x,4.12-L-.03,z))};
   for(let x=-5;x<=5;x+=.1){add(x,-12.55);add(x,-23.45)}for(let z=-13;z>=-23;z-=.1){add(-4.55,z);add(4.55,z)}
   inst(new THREE.CylinderGeometry(.014,.014,1,5),S({color:'#ffffff',roughness:.9}),js,js.map((_,i)=>['#fffdf2','#fffdf2','#f6a21e','#fffdf2','#f6c21e'][i%5]));
   inst(new THREE.SphereGeometry(.034,6,5),S({color:'#ffffff',roughness:.7}),tips,tips.map((_,i)=>i%3?'#c8143a':'#e84a7a'))}
  // stage at back
  B(-6,6,FL,FL+.5,-27,-24.5,[M.skirt,M.skirt,M.carpet,M.carpet,M.skirt,M.skirt]);
  {const st=new THREE.Mesh(new THREE.PlaneGeometry(12,3.9),M.stage);st.position.set(0,FL+.5+1.95,-26.98);world.add(st)}
  // bench (oonjal-style sofa)
  {const bz=-26.1,by=FL+.5;B(-1.1,1.1,by+.35,by+.45,bz-.35,bz+.35,M.teak);B(-1.1,1.1,by+.45,by+.55,bz-.3,bz+.3,M.white);
   B(-1.1,1.1,by+.45,by+1.15,bz-.38,bz-.3,M.cane);B(-1.15,-1.05,by+.35,by+.85,bz-.38,bz+.35,M.cane);B(1.05,1.15,by+.35,by+.85,bz-.38,bz+.35,M.cane);
   for(const x of[-1.02,1.02])for(const z of[bz-.3,bz+.3])B(x-.04,x+.04,by,by+.35,z-.04,z+.04,M.teak);
   const pots=[];for(const x of[-5.2,-4.2,-3.2,-2.2,2.2,3.2,4.2,5.2])pots.push(mat4(x,by,-25.4+((x*7)%2+2)%2*.5));
   kit([{geo:lathe([[0,0],[.16,0],[.22,.12],[.2,.28],[.14,.34],[.17,.38],[0,.38]],16),mat:M.gold},{geo:new THREE.SphereGeometry(.17,8,6),mat:S({color:'#eef2e4'}),m:mat4(0,.5,0,0,1,1.2,1)},{geo:new THREE.ConeGeometry(.2,.35,6),mat:S({color:'#4f7a2e'}),m:mat4(0,.42,0)}],pots)}
  // kuthuvilakku
  const lampY=FL;let lampLight,flames=[];
  {const g=lathe([[0,0],[.34,0],[.36,.04],[.3,.1],[.12,.16],[.07,.24],[.06,.55],[.1,.6],[.06,.66],[.05,1.05],[.09,1.1],[.05,1.14],[.05,1.28],[.12,1.3],[.3,1.36],[.32,1.4],[.08,1.4],[.06,1.5],[.1,1.56],[.03,1.72],[0,1.78]],32);
   const l=new THREE.Mesh(g,M.gold);l.position.set(-2.9,.55,-19.75);l.castShadow=true;world.add(l);
   for(let k=0;k<5;k++){const a=k/5*Math.PI*2;const f=new THREE.Sprite(new THREE.SpriteMaterial({map:T.flame,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));f.position.set(-2.9+Math.cos(a)*.28,.55+1.47,-19.75+Math.sin(a)*.28);f.scale.set(.08,.16,.08);world.add(f);flames.push(f)}
   glow(-2.9,.55+1.5,-19.75,1.4,1.2);
   lampLight=new THREE.PointLight('#ffa64a',0,9,1.6);lampLight.position.set(0,2.6,-18.8);world.add(lampLight);
   const ko=new THREE.Mesh(new THREE.PlaneGeometry(2,2),M.kolam);ko.rotation.x=-Math.PI/2;ko.position.set(0,FL+.012,-23.9);world.add(ko)}
  const hallLight=new THREE.PointLight('#ffb060',0,14,1.5);hallLight.position.set(0,3.6,-6.5);world.add(hallLight);
  const yardLight=new THREE.PointLight('#ffb060',0,18,1.4);yardLight.position.set(0,3.8,-18);world.add(yardLight);



  /* ---------- facade relief on the wings: cornices, sills, arch hoods, pilasters ---------- */
  for(const s of[-1,1]){
    const x0=s<0?-15:7,x1=s<0?-7:15,zf=1.5;
    B(x0-.12,x1+.12,8.18,8.4,zf,zf+.28,M.white);B(x0-.12,x1+.12,8.18,8.23,zf+.28,zf+.3,M.redp,{cast:false});
    B(x0-.06,x1+.06,4.3,4.46,zf,zf+.16,M.white);B(x0-.06,x1+.06,4.3,4.34,zf+.16,zf+.18,M.redp,{cast:false});
    B(x0-.04,x1+.04,.36,.5,zf,zf+.1,M.white);
    for(const px of[x0+.2,x1-.2]){B(px-.2,px+.2,.5,8.18,zf,zf+.09,M.white);B(px-.04,px+.04,.6,8.1,zf+.09,zf+.1,M.redp,{cast:false})}
    for(const cx of[2.1,5.9])for(const[sill,top]of[[1.15,3.05],[5.25,7.15]]){const x=x0+cx;
      B(x-.85,x+.85,sill-.1,sill,zf,zf+.2,M.white);B(x-.8,x+.8,sill-.14,sill-.1,zf,zf+.16,M.yellow,{cast:false});
      for(const sx of[-.72,.72])B(x+sx-.05,x+sx+.05,sill,top+.05,zf,zf+.07,M.yellow,{cast:false});
      const t=new THREE.Mesh(new THREE.TorusGeometry(.72,.045,6,24,Math.PI),M.redp);t.position.set(x,top+.62,zf+.05);world.add(t);
      const t2=new THREE.Mesh(new THREE.TorusGeometry(.62,.03,6,24,Math.PI),M.greenp);t2.position.set(x,top+.62,zf+.05);world.add(t2);
      // dark recess behind the painted window gives it depth
      B(x-.62,x+.62,sill+.05,top-.05,zf-.001,zf+.002,M.win,{cast:false}).visible=false;}
  }

  /* ---------- welcome board in front of the house ---------- */
  const cssVar=(n)=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const SERIF=cssVar('--font-serif')||'Georgia, serif',SCRIPT=cssVar('--font-script')||'cursive';
    await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]);
  T.board=ctex(768,1152,(g,w,h)=>{
    const path=()=>{g.beginPath();g.moveTo(24,h-24);g.lineTo(24,300);g.bezierCurveTo(24,120,200,24,w/2,24);g.bezierCurveTo(w-200,24,w-24,120,w-24,300);g.lineTo(w-24,h-24);g.closePath()};
    g.clearRect(0,0,w,h);path();const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#2b1a12');gr.addColorStop(1,'#1a0f0a');g.fillStyle=gr;g.fill();
    g.save();path();g.clip();g.globalAlpha=.08;for(let i=0;i<60;i++){g.strokeStyle='#8a5a3a';g.lineWidth=1+rnd()*2;g.beginPath();const y=rnd()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd()*20-10,w*.6,y+rnd()*20-10,w,y+rnd()*14-7);g.stroke()}g.restore();g.globalAlpha=1;
    g.strokeStyle='#d8aa4a';g.lineWidth=10;path();g.stroke();
    g.save();g.translate(w/2,h/2);g.scale(.93,.95);g.translate(-w/2,-h/2);g.lineWidth=3;path();g.stroke();g.restore();
    const gold=g.createLinearGradient(0,0,0,h);gold.addColorStop(0,'#f6dc8c');gold.addColorStop(.5,'#d9a640');gold.addColorStop(1,'#f0cc72');
    // peepal leaf
    g.fillStyle=gold;g.beginPath();g.moveTo(w/2,105);g.bezierCurveTo(w/2+70,120,w/2+80,190,w/2,250);g.bezierCurveTo(w/2-80,190,w/2-70,120,w/2,105);g.fill();
    g.strokeStyle='#2b1a12';g.lineWidth=2;g.beginPath();g.moveTo(w/2,120);g.lineTo(w/2,240);for(let k=0;k<5;k++){g.moveTo(w/2,140+k*20);g.lineTo(w/2-35+k*3,125+k*22);g.moveTo(w/2,140+k*20);g.lineTo(w/2+35-k*3,125+k*22)}g.stroke();
    // kolam knot
    g.strokeStyle=gold;g.lineWidth=3;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(Math.abs(i)+Math.abs(j)>1)continue;g.beginPath();g.arc(w/2+i*16,285+j*16,10,0,7);g.stroke()}
    g.textAlign='center';g.fillStyle=gold;
    g.font='500 30px serif';g.fillText('நல்வரவு',w/2,360);
    g.font=`600 30px ${SERIF}`;g.fillText('WELCOME TO THE WEDDING OF',w/2,410);
    g.font=`150px ${SCRIPT}`;g.fillText('Krithi',w/2,570);
    g.font=`italic 50px ${SERIF}`;g.fillText('weds',w/2,650);
    g.font=`150px ${SCRIPT}`;g.fillText('Ganesh',w/2,790);
    g.font='500 46px serif';g.fillText('கிருத்தி  ♥  கணேஷ்',w/2,860);
    g.fillRect(w/2-120,900,240,3);
    g.font=`600 40px ${SERIF}`;g.fillText('18 · 02 · 2027',w/2,960);
    g.font=`600 28px ${SERIF}`;g.fillText('MUHURTHAM  7:30 AM',w/2,1010);
    // corner kolam dots
    for(const[x,y]of[[90,1070],[w-90,1070]]){for(let a=0;a<8;a++){g.beginPath();g.arc(x+Math.cos(a*Math.PI/4)*22,y+Math.sin(a*Math.PI/4)*22,5,0,7);g.fill()}}
  },{rep:false});
  {
   const bx=3.6,bz=6.6,ry=.42,grp=new THREE.Group();grp.position.set(bx,0,bz);grp.rotation.y=ry;world.add(grp);
   const bm=S({map:T.board,alphaTest:.5,roughness:.45,side:THREE.DoubleSide});
   const bd=new THREE.Mesh(new THREE.PlaneGeometry(1.45,2.18),bm);bd.position.set(0,1.75,.02);bd.rotation.x=-.08;bd.castShadow=true;grp.add(bd);
   const back=new THREE.Mesh(new THREE.PlaneGeometry(1.45,2.18),S({color:'#1c110b',alphaMap:T.board,alphaTest:.5,side:THREE.DoubleSide}));back.position.set(0,1.75,-.01);back.rotation.x=-.08;grp.add(back);
   // easel
   for(const sx of[-.42,.42]){const l=new THREE.Mesh(new THREE.BoxGeometry(.06,2.55,.06),M.teak);l.position.set(sx,1.2,.06);l.rotation.x=-.1;l.castShadow=true;grp.add(l)}
   const rl=new THREE.Mesh(new THREE.BoxGeometry(.06,2.5,.06),M.teak);rl.position.set(0,1.18,-.42);rl.rotation.x=.24;grp.add(rl);
   const ledge=new THREE.Mesh(new THREE.BoxGeometry(1.4,.06,.14),M.teak);ledge.position.set(0,.62,.12);grp.add(ledge);
   // brass shelves with little lamps on the board edges
   const lampG=lathe([[0,0],[.045,0],[.03,.03],[.012,.05],[.012,.11],[.05,.13],[.055,.15],[0,.15]],12);
   for(const sx of[-.72,.72])for(const y of[1.2,1.6,2.0]){const sh=new THREE.Mesh(new THREE.BoxGeometry(.16,.025,.12),M.gold);sh.position.set(sx,y,.05);grp.add(sh);
     const lp=new THREE.Mesh(lampG,M.gold);lp.position.set(sx,y+.012,.05);grp.add(lp);
     const f=new THREE.Sprite(new THREE.SpriteMaterial({map:T.flame,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));f.scale.set(.035,.07,1);f.position.set(sx,y+.2,.05);grp.add(f);flames.push(f)}
   // tall brass lamp stands, banana bunches, flower urlis, banana plant behind
   const tall=lathe([[0,0],[.22,0],[.24,.05],[.12,.12],[.05,.18],[.05,.4],[.1,.46],[.05,.52],[.05,.8],[.11,.86],[.05,.92],[.05,1.2],[.12,1.26],[.05,1.32],[.05,1.5],[.09,1.55],[.02,1.75],[0,1.78]],20);
   for(const sx of[-1.05,1.05]){const t=new THREE.Mesh(tall,M.gold);t.position.set(sx,0,.15);t.castShadow=true;grp.add(t)}
   const bun=[],bunC=[];for(const sx of[-.75,.75])for(let i=0;i<26;i++){const a=rnd()*Math.PI*2,r=.06+rnd()*.12,y=.12+rnd()*.28;bun.push(new THREE.Matrix4().compose(new THREE.Vector3(sx+Math.cos(a)*r,y,.45+Math.sin(a)*r),new THREE.Quaternion().setFromEuler(new THREE.Euler(.5+rnd()*.5,a,0)),new THREE.Vector3(1,1,1)));bunC.push(rnd()<.6?'#9bbf3a':'#d9c23a')}
   const bi=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.022,.14,3,6),S({color:'#ffffff',roughness:.6}),bun.length);bun.forEach((m,i)=>{bi.setMatrixAt(i,m);bi.setColorAt(i,new THREE.Color(bunC[i]))});grp.add(bi);
   const urliG=lathe([[0,0],[.18,0],[.3,.08],[.34,.16],[.32,.18],[0,.18]],20);
   const fl=[],flc=[];
   for(const[sx,sz]of[[-1.45,.5],[1.45,.5],[-.35,.62],[.35,.62]]){const u=new THREE.Mesh(urliG,M.gold);u.position.set(sx,0,sz);grp.add(u);for(let i=0;i<30;i++){const a=rnd()*Math.PI*2,r=rnd()*.26;fl.push(new THREE.Vector3(sx+Math.cos(a)*r,.22+rnd()*.12,sz+Math.sin(a)*r));flc.push(['#ffffff','#f2f2e8','#e84a7a','#f06aa0','#3f7a2a'][i%5])}}
   const fi=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.055,0),S({color:'#ffffff',roughness:.8}),fl.length);fl.forEach((p,i)=>{fi.setMatrixAt(i,new THREE.Matrix4().makeTranslation(p.x,p.y,p.z));fi.setColorAt(i,new THREE.Color(flc[i]))});grp.add(fi);
   const k=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),M.kolam);k.rotation.x=-Math.PI/2;k.position.set(0,.015,1.1);grp.add(k);
   glow(bx,2.2,bz+.4,1.6,.9);
  }

  /* ---------- mango-leaf thoranam on the veranda and the main door ---------- */
  {
   const lf=[];const addRow=(x0,x1,y,z,step)=>{for(let x=x0;x<=x1;x+=step){lf.push(mat4(x,y,z,0,1,1,1,.15,(rnd()-.5)*.2))}};
   addRow(-7,7,3.62,1.68,.12);addRow(-1.15,1.15,3.25,-2.88,.1);addRow(-6.9,6.9,7.62,.72,.12);
   const g=new THREE.PlaneGeometry(.07,.26);g.translate(0,-.13,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*Math.sin(Math.PI*(-y/.26))*1.6)}
   const im=new THREE.InstancedMesh(g,S({color:'#3d7a24',roughness:.6,side:THREE.DoubleSide}),lf.length);lf.forEach((m,i)=>im.setMatrixAt(i,m));world.add(im);
   B(-7,7,3.6,3.64,1.66,1.7,S({color:'#c9a860'}),{cast:false});
   // garland columns either side of the main door
   const gb=[],gc=[];for(const sx of[-1.3,1.3])for(let y=.6;y<3.3;y+=.07){gb.push(new THREE.Vector3(sx,y,-2.85));gc.push(Math.floor(y/.07)%5==0?'#fffdf2':(Math.floor(y/.07)%2?'#f28a1a':'#f6c21e'))}
   const gi=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.065,0),S({color:'#ffffff',roughness:.8}),gb.length);gb.forEach((v,i)=>{gi.setMatrixAt(i,new THREE.Matrix4().makeTranslation(v.x,v.y,v.z));gi.setColorAt(i,new THREE.Color(gc[i]))});world.add(gi);
  }

  /* ---------- muhurtham stage built over the lotus pond ---------- */
  T.stageFloor=ctex(512,256,(g,w,h)=>{g.fillStyle='#f6f2ea';g.fillRect(0,0,w,h);g.strokeStyle='#7b4aa0';g.fillStyle='#7b4aa0';g.lineWidth=3;
    for(let x=32;x<w;x+=64)for(let y=32;y<h;y+=64){g.save();g.translate(x,y);for(let a=0;a<4;a++){g.rotate(Math.PI/2);g.beginPath();g.ellipse(0,10,4,10,0,0,7);g.fill()}g.beginPath();g.arc(0,0,20,0,7);g.stroke();g.restore()}},{rep:true});
  T.fascia=ctex(256,32,(g,w,h)=>{g.fillStyle='#1c1412';g.fillRect(0,0,w,h);g.fillStyle='#b8243a';for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x+8,3);g.lineTo(x+16,16);g.lineTo(x+8,29);g.lineTo(x,16);g.fill()}g.fillStyle='#d9a640';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)},{rep:true});
  {
   const z0=-19.15,z1=-21.8,top=.58;
   const sf=S({map:T.stageFloor,roughness:.5});const fa=S({map:T.fascia});
   const plat=B(-3.8,3.8,0,top,z1,z0,[fa,fa,sf,sf,fa,fa]);
   plat.material[4].map.repeat.set(4,1);
   // carved teak door backdrop with frame and cornice
   B(-1.35,1.35,top,top+3.1,z1+.02,z1+.18,M.teak);
   const dp=new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.6),M.door);dp.position.set(-.56,top+1.4,z1+.19);world.add(dp);const dp2=dp.clone();dp2.position.x=.56;world.add(dp2);
   B(-1.5,1.5,top+3.1,top+3.3,z1,z1+.3,M.teak);B(-1.6,1.6,top+3.3,top+3.4,z1-.02,z1+.34,M.gold);
   // red and marigold garland drapes either side of the door
   const gb=[],gc=[];for(const sx of[-1.25,-1.1,1.1,1.25])for(let y=top+.05;y<top+3.05;y+=.065){gb.push(new THREE.Vector3(sx,y,z1+.25));gc.push(Math.abs(sx)>1.2?(Math.floor(y/.065)%2?'#c8143a':'#e8304a'):(Math.floor(y/.065)%2?'#f28a1a':'#f6c21e'))}
   // swag over the door
   for(let i=0;i<=40;i++){const t=i/40,x=-1.25+2.5*t,y=top+3.0-.45*Math.sin(Math.PI*t);gb.push(new THREE.Vector3(x,y,z1+.27));gc.push(i%2?'#f28a1a':'#fffdf2')}
   const gi=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.06,0),S({color:'#ffffff',roughness:.8}),gb.length);gb.forEach((v,i)=>{gi.setMatrixAt(i,new THREE.Matrix4().makeTranslation(v.x,v.y,v.z));gi.setColorAt(i,new THREE.Color(gc[i]))});world.add(gi);
   // carved wooden settee with green cushions
   const sz=z1+.85,sy=top;
   B(-1.05,1.05,sy+.32,sy+.42,sz-.32,sz+.32,M.teak);B(-1,1,sy+.42,sy+.52,sz-.28,sz+.28,S({color:'#f4f0e4'}));
   B(-1.05,1.05,sy+.42,sy+1.05,sz-.34,sz-.26,M.cane);B(-.25,.25,sy+1.0,sy+1.2,sz-.34,sz-.26,M.teak);
   for(const sx of[-1.05,1.05]){B(sx-.06,sx+.06,sy+.4,sy+.78,sz-.32,sz+.3,M.cane);for(const zz of[sz-.28,sz+.28])B(sx-.04,sx+.04,sy,sy+.34,zz-.04,zz+.04,M.teak)}
   for(const sx of[-.45,.45])B(sx-.32,sx+.32,sy+.5,sy+.85,sz-.26,sz-.12,S({color:'#7f9a6a',roughness:.95}));
   // brass urns with white flowers on stands
   const urn=lathe([[0,0],[.14,0],[.2,.1],[.17,.32],[.1,.42],[.14,.5],[0,.5]],18);
   for(const sx of[-2.2,2.2,-1.75,1.75]){const h=Math.abs(sx)>2?.55:.25;B(sx-.16,sx+.16,top,top+h,z1+.5,z1+.82,S({color:'#c9a860',metalness:.6,roughness:.4}));
     const u=new THREE.Mesh(urn,M.gold);u.position.set(sx,top+h,z1+.66);world.add(u);
     for(let q=0;q<14;q++){const a=rnd()*Math.PI*2,r=rnd()*.17,fl=new THREE.Mesh(new THREE.SphereGeometry(.075+rnd()*.03,8,6),S({color:q%5?'#f7f4ea':'#f3a0b8',roughness:.9}));fl.position.set(sx+Math.cos(a)*r,top+h+.55+rnd()*.32,z1+.66+Math.sin(a)*r);world.add(fl)}
     const gr=new THREE.Mesh(new THREE.ConeGeometry(.26,.3,7),S({color:'#4f7a2e'}));gr.position.set(sx,top+h+.5,z1+.66);gr.rotation.x=Math.PI;world.add(gr)}
   // light mandap frame over the platform with a stepped carved crown
   const posts=[[-3.6,z0-.2],[3.6,z0-.2],[-3.6,z1+.2],[3.6,z1+.2]];
   kit(teakPillar(3.2),posts.map(([x,z])=>P(x,top,z)));
   const H=top+3.2;B(-3.75,3.75,H,H+.22,z0-.32,z0-.08,M.teak);B(-3.75,3.75,H,H+.22,z1+.08,z1+.32,M.teak);B(-3.75,-3.5,H,H+.22,z1,z0,M.teak);B(3.5,3.75,H,H+.22,z1,z0,M.teak);
   for(const[a,b,c,d]of[[-3.85,3.85,z0-.1,z0+.02],[-3.85,3.85,z1-.02,z1+.1],[-3.85,-3.73,z1,z0],[3.73,3.85,z1,z0]])B(a,b,H+.22,H+.3,c,d,M.gold);
   for(let k=0;k<3;k++){const ins=.5+k*.55;B(-3.6+ins,3.6-ins,H+.3+k*.28,H+.58+k*.28,z1+ins*.35,z0-ins*.35,M.teak);B(-3.62+ins,3.62-ins,H+.55+k*.28,H+.6+k*.28,z0-ins*.35-.04,z0-ins*.35+.02,M.gold)}
   const kal=lathe([[0,0],[.12,0],[.16,.1],[.1,.2],[.06,.26],[.09,.32],[.02,.48],[0,.5]],14);
   for(const x of[-1.6,0,1.6]){const k=new THREE.Mesh(kal,M.gold);k.position.set(x,H+1.14,(z0+z1)/2);world.add(k)}
   for(const[x,z]of posts){const k=new THREE.Mesh(kal,M.gold);k.position.set(x,H+.3,z);world.add(k)}
   // dense jasmine curtain with rose tips on the front beam
   const js=[],tp=[];for(let x=-3.5;x<=3.5;x+=.07){const L=.45+.5*Math.abs(Math.sin(x*1.7));js.push(mat4(x,H-L/2,z0-.2,0,1,L,1));tp.push(mat4(x,H-L-.03,z0-.2))}
   inst(new THREE.CylinderGeometry(.016,.016,1,5),S({color:'#fffdf2',roughness:.9}),js);
   inst(new THREE.SphereGeometry(.04,6,5),S({color:'#c8143a',roughness:.7}),tp);
   // marigold swags between the front posts
   const sw=[],swc=[];for(let s=0;s<3;s++){const xa=-3.6+s*2.4,xb=xa+2.4;for(let i=0;i<=34;i++){const t=i/34;sw.push(new THREE.Vector3(xa+(xb-xa)*t,H-.05-.5*Math.sin(Math.PI*t),z0-.12));swc.push(i%3?'#f28a1a':'#f6c21e')}}
   const swi=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07,0),S({color:'#ffffff',roughness:.8}),sw.length);sw.forEach((v,i)=>{swi.setMatrixAt(i,new THREE.Matrix4().makeTranslation(v.x,v.y,v.z));swi.setColorAt(i,new THREE.Color(swc[i]))});world.add(swi);
   // pair of tall lamps at the stage front; the left one is the kuthuvilakku above
   // floating diyas and petals on the open half of the pond
   const dg=lathe([[0,0],[.06,0],[.09,.03],[.08,.04],[0,.03]],10);
   for(let i=0;i<12;i++){const x=(rnd()*2-1)*3.2,z=-14.8-rnd()*4;const d=new THREE.Mesh(dg,M.gold);d.position.set(x,.32,z);world.add(d);
     const f=new THREE.Sprite(new THREE.SpriteMaterial({map:T.flame,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));f.scale.set(.04,.08,1);f.position.set(x,.4,z);world.add(f);flames.push(f);glow(x,.42,z,.45,1)}
   const pt=[],ptc=[];for(let i=0;i<260;i++){pt.push(mat4((rnd()*2-1)*3.6,.315,-14.4-rnd()*4.7,0,1,1,1,-Math.PI/2,rnd()*6));ptc.push(['#e8304a','#f28a1a','#fffdf2','#e84a7a'][i%4])}
   inst(new THREE.CircleGeometry(.03,5),S({color:'#ffffff',roughness:.8,side:THREE.DoubleSide}),pt,ptc);
   // steps from the front veranda onto the stage along the pond edge
   glow(-1.6,H-.4,z0-.2,1,.8);glow(1.6,H-.4,z0-.2,1,.8);
  }
  // second kuthuvilakku at the right front corner of the stage
  {const src=world.children.find(c=>c.geometry&&c.geometry.type==='LatheGeometry'&&Math.abs(c.position.x+2.9)<.01&&Math.abs(c.position.z+19.75)<.01);
   if(src){const l2=src.clone();l2.position.x=2.9;world.add(l2);for(let k=0;k<5;k++){const a=k/5*Math.PI*2;const f=flames[0].clone();f.material=flames[0].material.clone();f.position.set(2.9+Math.cos(a)*.28,.55+1.47,-19.75+Math.sin(a)*.28);world.add(f);flames.push(f)}glow(2.9,2.05,-19.75,1.4,1.2)}}

  /* ---------- clouds ---------- */
  T.cloud=ctex(256,128,(g,w,h)=>{for(let i=0;i<40;i++){const x=40+rnd()*(w-80),y=50+rnd()*40,r=14+rnd()*30;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}},{rep:false});
  const clouds=[];for(let i=0;i<22;i++){const a=rnd()*Math.PI*2,d=170+rnd()*90;const c=new THREE.Sprite(new THREE.SpriteMaterial({map:T.cloud,fog:false,transparent:true,depthWrite:false,opacity:.85}));c.position.set(Math.cos(a)*d,55+rnd()*45,Math.sin(a)*d-20);const sc=50+rnd()*50;c.scale.set(sc,sc*.45,1);scene.add(c);clouds.push(c)}
  /* ---------- back and outer faces seen from the fields ---------- */
  for(const s of[-1,1]){
    for(const z of[-14,-20])plane(1.1,1.7,M.win,s*10.41,2.4,z,s*Math.PI/2);
    const x0=s*10.4,x1=s*11.3,dx=Math.abs(x1-x0),dy=-.45,len=Math.hypot(dx,dy);const g=new THREE.BoxGeometry(len,.12,17.8);scaleUV(g,len,.12,17.8,TILE.roof);
    const m=new THREE.Mesh(g,[M.teak,M.teak,M.roofR,M.ceilR,M.teak,M.teak]);m.position.set((x0+x1)/2,5.45+dy/2,-18.6);m.rotation.z=s*Math.atan2(dy,dx);m.castShadow=true;world.add(m)}
  for(const x of[-3.2,-5.6,3.2,5.6])plane(1.1,1.6,M.win,x,6.9,-10.01,Math.PI);
  for(const x of[-7,-3.5,3.5,7])plane(1.1,1.7,M.win,x,2.4,-27.41,Math.PI);
  slope(-11.3,11.3,-27.4,-28.3,5.45,5.0);
  B(-10.45,10.45,5.3,5.55,-27.45,-27.0,M.teak);B(-10.45,-10,5.3,5.55,-27.4,-10,M.teak);B(10,10.45,5.3,5.55,-27.4,-10,M.teak);

  // colour bands on the courtyard's outer walls
  for(const[y0,y1,m]of[[5.12,5.3,M.redp],[4.98,5.06,M.bluep],[4.9,4.96,M.yellow],[.42,.5,M.bluep],[.5,.58,M.redp]]){
    B(-10.46,10.46,y0,y1,-27.46,-27.4,m,{cast:false});B(-10.46,-10.4,y0,y1,-27.46,-10,m,{cast:false});B(10.4,10.46,y0,y1,-27.46,-10,m,{cast:false})}
  B(-10.47,10.47,0,.42,-27.47,-27.41,M.diamond,{cast:false});
  /* ---------- palms ---------- */
  {
   const trunks=[[-25,10,12],[-21,-14,13],[29,-14,12.5],[-29,34,9],[30,32,11],[-30,-30,12]];const coco=[[-27,24,8],[-24,44,7.5],[30,44,8]];
   const fanM=[],frM=[];
   for(const[x,z,h]of trunks){const t=new THREE.Mesh(new THREE.CylinderGeometry(.2,.32,h,8),M.trunk);t.position.set(x,h/2,z);t.castShadow=true;world.add(t);for(let k=0;k<16;k++){const a=k/16*Math.PI*2,el=(k%3)*.35-.2;fanM.push(mat4(x+Math.cos(a)*.5,h+.2+el*.6,z+Math.sin(a)*.5,-a+Math.PI/2,1.6,1.6,1.6,-.4+el))}}
   for(const[x,z,h]of coco){const t=new THREE.Mesh(new THREE.CylinderGeometry(.16,.26,h,8),M.trunk);t.position.set(x+.4,h/2,z);t.rotation.z=-.08;t.castShadow=true;world.add(t);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;frM.push(mat4(x+.75+Math.cos(a)*1.6,h-.3,z+Math.sin(a)*1.6,-a,1,1,1,0,0))}}
   const fg=new THREE.CircleGeometry(1,16,0,Math.PI);const uv=fg.attributes.uv;const pp=fg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pp.getX(i)*.5+.5,pp.getY(i));fg.translate(0,0,0);fg.rotateX(0);
   const fi=new THREE.InstancedMesh(fg,M.fan,fanM.length);fanM.forEach((m,i)=>fi.setMatrixAt(i,m));fi.castShadow=true;world.add(fi);
   const cg=new THREE.PlaneGeometry(.9,3.4,1,8);cg.rotateZ(Math.PI/2);const cp=cg.attributes.position;for(let i=0;i<cp.count;i++){const x=cp.getX(i);cp.setY(i,cp.getY(i)-.18*(x+1.7)**2*.35)}cg.computeVertexNormals();
   const ci=new THREE.InstancedMesh(cg,M.frond,frM.length);frM.forEach((m,i)=>ci.setMatrixAt(i,m));ci.castShadow=true;world.add(ci);
  }

  /* ---------- paddy fields behind the palace ---------- */
  T.paddy=ctex(2048,2048,(g,w,h)=>{
    // 160 m square: plots ~ 18-26 m, bunds 0.7 m
    const m=w/160;g.fillStyle='#7d6f45';g.fillRect(0,0,w,h);
    const xs=[0],zs=[0];while(xs.at(-1)<160)xs.push(xs.at(-1)+18+rnd()*9);while(zs.at(-1)<160)zs.push(zs.at(-1)+14+rnd()*8);xs[xs.length-1]=160;zs[zs.length-1]=160;
    const greens=['#5cab35','#6dbb3e','#4f9c2e','#7cc447','#63b03a','#8fcf52'];
    for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
      const x=xs[i]*m+5,y=zs[j]*m+5,pw=(xs[i+1]-xs[i])*m-10,ph=(zs[j+1]-zs[j])*m-10;
      const wet=zs[j+1]<120&&rnd()<.12;
      if(wet){g.fillStyle='#9cc0cf';g.fillRect(x,y,pw,ph);g.fillStyle='rgba(110,170,70,.85)';for(let r=y+3;r<y+ph;r+=7)for(let c=x+3;c<x+pw;c+=7)g.fillRect(c,r,2.4,2.4)}
      else{g.fillStyle=greens[(i*3+j*5)%greens.length];g.fillRect(x,y,pw,ph);
        const vert=(i+j)%2;g.fillStyle='rgba(30,70,15,.16)';if(vert)for(let c=x;c<x+pw;c+=5)g.fillRect(c,y,1.6,ph);else for(let r=y;r<y+ph;r+=5)g.fillRect(x,r,pw,1.6);
        for(let k=0;k<40;k++){g.fillStyle=`rgba(${rnd()<.5?'210,240,120':'40,90,20'},.08)`;g.beginPath();g.ellipse(x+rnd()*pw,y+rnd()*ph,8+rnd()*30,6+rnd()*20,rnd()*3,0,7);g.fill()}}
    }
    noise(g,w,h,.06,6000,['#4a5a2a','#a8b070']);
  },{rep:true});
  {
   const w=360,d=240,g=new THREE.PlaneGeometry(w,d);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/160,uv.getY(i)*d/160);
   const f=new THREE.Mesh(g,S({map:T.paddy,roughness:.95}));f.rotation.x=-Math.PI/2;f.position.set(0,.02,-40.5-d/2);f.receiveShadow=true;world.add(f);
   // near rice clumps for depth
   const cl=[],cc=[];for(let x=-32;x<=32;x+=.55)for(let z=-41.2;z>-70;z-=.55){if(rnd()<.12)continue;const h=.3+rnd()*.18;cl.push(mat4(x+rnd()*.25,h/2+.02,z+rnd()*.25,rnd()*3,1,h,1,(rnd()-.5)*.15,(rnd()-.5)*.15));cc.push(rnd()<.5?'#5fae38':'#73bf44')}
   const cg=new THREE.ConeGeometry(.13,1,5,1,true);inst(cg,S({color:'#ffffff',roughness:.9,side:THREE.DoubleSide}),cl,cc);
   // bunds near the wall in 3D
   for(const z of[-56,-72])B(-60,60,0,.18,z-.35,z+.35,S({color:'#7a6a42'}),{cast:false});
   // coconut groves on far bunds and a distant tree line
   const trunkM=[],crownM=[];
   const grove=(x,z,h)=>{trunkM.push(mat4(x,h/2,z,0,1,h,1,(rnd()-.5)*.12,(rnd()-.5)*.12));for(let k=0;k<9;k++){const a=k/9*Math.PI*2+rnd();crownM.push(mat4(x+Math.cos(a)*1.4,h-.2,z+Math.sin(a)*1.4,-a,.9,.9,.9))}};
   for(let x=-150;x<150;x+=7+rnd()*9)grove(x,-158-rnd()*6,8+rnd()*5);
   for(let x=-60;x<60;x+=9+rnd()*12)grove(x+rnd()*3,-96-rnd()*3,7+rnd()*4);
   for(let z=-50;z>-150;z-=10+rnd()*10)grove(-64-rnd()*3,z,8+rnd()*4);
   const ti=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.22,1,6),M.trunk,trunkM.length);trunkM.forEach((m,i)=>ti.setMatrixAt(i,m));world.add(ti);
   const fg=new THREE.PlaneGeometry(.9,3.2,1,6);fg.rotateZ(Math.PI/2);const fp=fg.attributes.position;for(let i=0;i<fp.count;i++){const x=fp.getX(i);fp.setY(i,fp.getY(i)-.07*(x+1.6)**2)}fg.computeVertexNormals();
   const fi=new THREE.InstancedMesh(fg,M.frond,crownM.length);crownM.forEach((m,i)=>fi.setMatrixAt(i,m));world.add(fi);
   const tl=[],tc=[];for(let x=-200;x<200;x+=5+rnd()*6){const s=4+rnd()*5;tl.push(mat4(x,s*.55,-172-rnd()*10,0,s*1.3,s,s));tc.push(['#3f6a2a','#355e24','#4a7a30'][Math.floor(rnd()*3)])}
   inst(new THREE.SphereGeometry(1,10,7),S({color:'#ffffff',roughness:1}),tl,tc);
   // small pump shed on a bund
   B(14,17,0,2.4,-84,-81,M.plaster);hipRoof(15.5,-82.5,3.8,3.8,2.3,3.4);
   // dirt track along the back wall
   B(-34,34,.01,.04,-41.8,-40.4,S({color:'#a89470'}),{cast:false});
  }

  /* ---------- sky & lights ---------- */
  const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color('#8a8070')}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(300,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
   vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform vec3 top,hor,bot;varying vec3 vP;void main(){float h=normalize(vP).y;vec3 c=h>0.?mix(hor,top,pow(h,.55)):mix(hor,bot,min(1.,-h*6.));gl_FragColor=vec4(c,1.);}`}));
  scene.add(sky);
  const hemi=new THREE.HemisphereLight('#dfe9ff','#a08a6a',1);scene.add(hemi);
  const sun=new THREE.DirectionalLight('#fff0da',2.6);sun.position.set(-22,34,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:120});sun.shadow.bias=-.0004;sun.shadow.radius=3;sun.shadow.normalBias=.03;scene.add(sun);scene.add(sun.target);sun.target.position.set(0,0,-5);
  scene.fog=new THREE.Fog('#f0d9bc',140,460);
  const C=(a)=>new THREE.Color(a);
  const day={top:C('#5f95d0'),hor:C('#f4e2c8'),sun:C('#fff0da'),sunI:2.7,hs:C('#dfe9ff'),hg:C('#a08a6a'),hI:1.05,exp:1.0};
  const dusk={top:C('#1b2455'),hor:C('#e9875a'),sun:C('#ff8b52'),sunI:.35,hs:C('#5b5f98'),hg:C('#3b2a22'),hI:.45,exp:1.15};
  const tmp=new THREE.Color();
  function setTime(d){
   skyU.top.value.copy(day.top).lerp(dusk.top,d);skyU.hor.value.copy(day.hor).lerp(dusk.hor,d);
   scene.fog.color.copy(skyU.hor.value);
   sun.color.copy(day.sun).lerp(dusk.sun,d);sun.intensity=THREE.MathUtils.lerp(day.sunI,dusk.sunI,d);
   sun.position.set(-22-d*14,34-d*20,30-d*100);
   hemi.color.copy(day.hs).lerp(dusk.hs,d);hemi.groundColor.copy(day.hg).lerp(dusk.hg,d);hemi.intensity=THREE.MathUtils.lerp(day.hI,dusk.hI,d);
   renderer.toneMappingExposure=THREE.MathUtils.lerp(day.exp,dusk.exp,d);
   for(const g of glows)g.material.opacity=Math.min(1,d*1.3)*g.userData.base;
   if(typeof clouds!=='undefined')for(const c of clouds)c.material.color.setRGB(1,1-d*.25,1-d*.4);
   if(typeof bloom!=='undefined')bloom.strength=.2+d*.22;
   lampLight.intensity=6+d*30;hallLight.intensity=d*28;yardLight.intensity=d*40;
  }


  /* ---------- camera and per-frame state ---------- */
  const K = opts.path ?? STORY_PATH;
  const curP = new THREE.CatmullRomCurve3(K.map((k) => new THREE.Vector3(...k.p)), false, "centripetal");
  const curL = new THREE.CatmullRomCurve3(K.map((k) => new THREE.Vector3(...k.l)), false, "centripetal");
  const uOf = (p) => { for (let i = 0; i < K.length - 1; i++) if (p <= K[i + 1].t) return (i + (p - K[i].t) / (K[i + 1].t - K[i].t)) / (K.length - 1); return 1; };
  const wantP = new THREE.Vector3(), wantL = new THREE.Vector3();
  const ss = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  if (!mobile) {
    const ao = new GTAOPass(scene, camera, 1, 1);
    ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.2, scale: 1.1 });
    ao.blendIntensity = 0.85;
    // sprites and transparent cards would print as dark squares in the AO normals, so hide them there
    const ov = ao.overrideVisibility.bind(ao);
    ao.overrideVisibility = function () { ov(); scene.traverse((o) => { if (o.isSprite || (o.material && o.material.transparent && !o.material.alphaTest)) o.visible = false; }); };
    composer.addPass(ao);
  }
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.25, 0.4, 0.96);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize(w, h) {
    renderer.setSize(w, h, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.fov = w / h < 0.85 ? 64 : 48;
    camera.updateProjectionMatrix();
  }

  function render(p, t) {
    p = Math.min(1, Math.max(0, p));
    const u = uOf(p);
    curP.getPoint(u, wantP);
    curL.getPoint(u, wantL);
    camera.position.copy(wantP);
    camera.lookAt(wantL);
    sky.position.copy(camera.position);
    const open = ss((p - 0.45) / 0.12);
    for (const d of doors) d.rotation.y = d.userData.s * open * 1.75;
    setTime(0.15 + ss((p - 0.6) / 0.4) * 0.35);
    for (let i = 0; i < flames.length; i++) {
      const f = flames[i], base = f.userData.base || (f.userData.base = f.scale.clone());
      const s = 1 + Math.sin(t * 13 + i * 2.1) * 0.12 + Math.sin(t * 7.3 + i) * 0.08;
      f.scale.set(base.x * s, base.y * s, 1);
    }
    composer.render();
  }

  function dispose() {
    scene.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => { x.map?.dispose?.(); x.dispose?.(); }); });
    composer.dispose?.();
    renderer.dispose();
  }

  return { render, resize, dispose };
}
