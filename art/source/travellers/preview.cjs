const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const js=require('../../../WonderValley/node_modules/esbuild').buildSync({
 stdin:{contents:`
import * as T from 'three'
import {traveller,jogRate} from './travellers.js'
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,canvas:document.querySelector('canvas'),preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,40)
cam.position.set(0,1.67,9);cam.lookAt(0,1.02,0)
const sun=new T.DirectionalLight(0xffe7cb,2.22),edge=new T.DirectionalLight(0xffe5bd,2.94)
sun.position.set(-4,6,6);edge.position.set(3,5,-4)
scene.add(sun,edge,new T.HemisphereLight(0xfffaff,0xffd9c7,1.91))
const pair=['girl','boy'].map(traveller)
const dot=document.createElement('canvas');dot.width=dot.height=128
const ctx=dot.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#533421a2');grad.addColorStop(.52,'#956f513e');grad.addColorStop(1,'#956f5100')
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
pair.forEach((a,i)=>{
 scene.add(a.root);a.root.position.x=i?.66:-.66
 const plane=new T.Mesh(new T.PlaneGeometry(1.52,2.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(dot),transparent:true,depthWrite:false}))
 plane.rotation.x=-Math.PI/2;plane.position.set(a.root.position.x,.001,0);scene.add(plane)
})
let turn=0,drag,mode='pose',time=0,prev=0
const canvas=renderer.domElement
function resize(){
 let w=canvas.clientWidth,h=canvas.clientHeight,r=w/h,half=Math.max(mode==='jump'?1.58:1.175,1.39/r)
 renderer.setSize(w,h,false);cam.top=half;cam.bottom=-half;cam.left=-half*r;cam.right=half*r;cam.position.y=mode==='jump'?2.1:1.67;cam.updateProjectionMatrix()
}
addEventListener('resize',resize);resize()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,turn]}
canvas.onpointermove=e=>{if(drag)turn=drag[1]+(e.clientX-drag[0])*.013}
canvas.onlostpointercapture=()=>drag=null
for(const b of document.querySelectorAll('button'))b.onclick=()=>{
 if(b.dataset.turn){turn=Number(b.dataset.turn)*Math.PI/2;return}
 mode=b.dataset.mode;time=0;resize()
 document.querySelectorAll('[data-mode]').forEach(n=>n.setAttribute('aria-pressed',n===b))
}
function frame(ms){
 time+=Math.min(.06,(ms-prev)*.001);prev=ms
 pair.forEach((a,i)=>{
  const t=mode==='pose'?.87:time+i*.15
  let jump=mode==='jump'?Math.max(0,1-((t%1.75-.655)/.43)**2)*.86:0
  if(mode==='run')a.update(t,1,0,false,1,t*2*Math.PI*jogRate)
  else a.update(t,mode==='walk'?1:0,jump,mode==='wave')
  a.root.rotation.y=turn+(i?-1:1)*.22
 })
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
frame(0)
`,resolveDir:path.resolve('../../../WonderValley')},bundle:true,write:false,minify:true,legalComments:'inline',target:'es2020'
}).outputFiles[0].text
fs.writeFileSync('../../models/角色预览.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>乐享奇境 · 旅行伙伴</title>
<style>*{box-sizing:border-box}body{margin:0;height:100dvh;display:grid;grid-template-rows:auto minmax(0,1fr) auto;background:radial-gradient(ellipse at 50% 42%,#fffdf2,#f6ebd3 58%,#e9d8b7);color:#183d35;font:600 15px/1.5 "Microsoft YaHei",sans-serif;text-align:center}header{padding:2vh 4vw 0}h1{font-size:clamp(21px,3.7vh,36px);margin:0}small{font:bold 11px system-ui;letter-spacing:.2em;color:#92652e}canvas{width:100%;height:100%;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}footer{padding:1vh 2vw 2.5vh}nav{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:8px}button{background:#fffbed;border:1px solid #cbb996;color:inherit;border-radius:40px;min-height:42px;font:inherit;padding:5px 18px;cursor:pointer}button[aria-pressed=true]{color:white;background:#15634f;border-color:#15634f}button:hover{box-shadow:0 2px 6px #58442740}span{font-size:13px;color:#695940}@media(max-width:600px){button{padding:4px 10px;font-size:13px}nav{gap:4px}}@media(max-height:480px){header,footer span{display:none}body{grid-template-rows:minmax(0,1fr) auto}footer{padding:0}}</style>
<header><small>WONDER VALLEY</small><h1>乐享奇境 · 旅行伙伴</h1></header><canvas aria-label="两位旅行伙伴，可拖动旋转"></canvas><footer><nav><button data-mode="pose" aria-pressed="true">静止</button><button data-mode="idle">待机</button><button data-mode="walk">行走</button><button data-mode="run">轻快小跑</button><button data-mode="jump">跳跃</button><button data-mode="wave">挥手</button></nav><nav><button data-turn="0">正面</button><button data-turn="1">侧面</button><button data-turn="2">背面</button></nav><span>拖动画面，查看不同角度</span></footer><script>${js.replaceAll('</script','<\\/script')}</script></html>`)
