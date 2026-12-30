import * as T from 'three'
import {runner,styles} from './run'
const $=id=>document.getElementById(id)
const canvas=$('board'),ctx=canvas.getContext('2d',{alpha:false})
const gl=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
gl.setClearColor(0,0)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,30)
cam.position.set(0,2.1,9);cam.lookAt(0,1.055,0)
const sun=new T.DirectionalLight(0xffefda,2.18),rim=new T.DirectionalLight(0xffe6ac,3.03)
sun.position.set(4,6,4);rim.position.set(-3,3,-4)
scene.add(sun,rim,new T.HemisphereLight(0xfff9ff,0xffdfce,1.83))
const cast={girl:runner('girl'),boy:runner('boy')},original={}
let gender='girl',angle=61,solo=-1,speed=1,playing=true,elapsed=0,last=0
let pixel=1,compact=false
const ink='#164f44',paper='#fffdf4',copper='#a45b2b'
const hues=['#e6f0db','#ffe7bc','#e0eaf6','#f7dfcf']
const accents=['#3d7757','#ac5b24','#426893','#a34c38']
const bg=document.createElement('canvas'),b=bg.getContext('2d')
function txt(c,s,x,y,sz,col,wt=600,align='center'){
 c.font=wt+' '+sz+'px "Microsoft YaHei UI",sans-serif';c.textAlign=align;c.fillStyle=col;c.textBaseline='middle';c.fillText(s,x,y)
}
function round(c,x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function oval(c,x,y,w,h,col){
 c.save();c.translate(x,y);c.scale(w,h)
 let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'rgba(82,72,45,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
let boxes=[]
function layout(w,h,film=false,title=''){
 canvas.width=bg.width=w;canvas.height=bg.height=h
 b.fillStyle=film?'#fbf7ea':'#fbf7ea';b.fillRect(0,0,w,h)
 const both=solo<0,cols=both?(compact?2:4):1,rows=both&&compact?2:1
 const margin=film?32:0,top=film?98:0,gap=Math.round((w-2*margin)/cols*.032)
 const cellW=(w-2*margin-gap*(cols-1))/cols,cellH=(h-top-(rows-1)*gap-margin)/rows
 const unit=Math.min(cellW/360,cellH/563)
 if(film){
  txt(b,'乐享奇境',36,49,32,ink,800,'left');txt(b,'／  奔跑动作试选',188,51,25,'#58746b',500,'left')
  txt(b,title,w-37,51,23,ink,650,'right')
 }
 boxes=[]
 for(let i=0;i<(both?4:1);i++){
  const idx=both?i:solo,x=margin+(i%cols)*(cellW+gap),y=top+Math.floor(i/cols)*(cellH+gap),cx=x+cellW/2
  const m=idx===4?0:idx,label=idx===4?'原动作':styles[m].name,desc=idx===4?'当前游戏中的步态':styles[m].desc
  const h3=cellH-121*unit,cy=y+h3*.5+14*unit
  const u=Math.min(h3/2.56,cellW/1.89)
  b.save();b.beginPath();b.roundRect(x,y,cellW,cellH,25*unit);b.clip()
  let g=b.createLinearGradient(x,y,x,y+cellH);g.addColorStop(0,hues[m]);g.addColorStop(.65,'#fff9e9');g.addColorStop(1,hues[m])
  b.fillStyle=g;b.fillRect(x,y,cellW,cellH)
  b.fillStyle='#ffffff43';b.beginPath();b.arc(cx,cy-22*unit,u*.86,0,Math.PI*2);b.fill()
  const base=cy+1.045*u
  oval(b,cx,base,cellW*.44,unit*29,'#82744447')
  const l=y+cellH-94*unit
  if(idx!==4){
   round(b,cx-94*unit,l-21*unit,43*unit,43*unit,14*unit,accents[m])
   txt(b,'ABCD'[m],cx-72.5*unit,l+1.4*unit,26*unit,paper,800)
  }
  txt(b,label,cx+(idx===4?0:29)*unit,l+unit,29*unit,ink,800)
  txt(b,desc,cx,y+cellH-43*unit,19*unit,'#4b6358',500)
  b.restore()
  boxes.push({idx,x,y,cx,cy,base,u})
 }
 const fw=Math.ceil(Math.min(cellW,boxes[0].u*2.28)),fh=Math.ceil(cellH-121*unit)
 gl.setSize(fw,fh,false)
 Object.assign(cam,{left:-fw/(2*boxes[0].u),right:fw/(2*boxes[0].u),bottom:-fh/(2*boxes[0].u),top:fh/(2*boxes[0].u)})
 cam.updateProjectionMatrix()
}
function draw(time){
 ctx.drawImage(bg,0,0)
 const hero=solo===4?(original[gender]??=runner(gender)):cast[gender]
 scene.add(hero.root)
 const {width:w,height:h}=gl.domElement
 for(const {idx,cx,cy,base,u} of boxes){
  const a=angle*Math.PI/180
  hero.root.rotation.y=a
  const feet=hero.pose(idx%4,time,idx===4)
  gl.render(scene,cam)
  const shift=idx===1?-.085:idx===3?-.065:0
  const center=cx+u*shift*Math.sin(a)
  for(const p of feet){
   const fade=Math.max(.05,1-Math.max(0,p.y-.12)*3)
   oval(ctx,center+p.x*u,base+p.z*u*.116,u*.236,u*.055,'rgba(73,50,28,'+(.44*fade)+')')
  }
  ctx.drawImage(gl.domElement,Math.round(center-w/2),Math.round(cy-h/2))
 }
 scene.remove(hero.root)
}
function fit(){
 const w=canvas.clientWidth
 compact=w<810&&innerHeight>innerWidth;pixel=Math.min(2,devicePixelRatio,1920/w)
 layout(Math.round(w*pixel),Math.round(pixel*(solo<0?Math.min(w*(compact?1.51:.405),compact?999:Math.min(750,Math.max(242,innerHeight-226))):Math.min(w*1.08,innerHeight*.68))))
 draw(elapsed)
}
function selectors(id,labels,initial,cb){
 const host=$(id)
 labels.forEach((s,i)=>{
  const el=document.createElement('button');el.textContent=s;el.setAttribute('aria-pressed',i===initial)
  el.onclick=()=>{for(const b of host.children)b.setAttribute('aria-pressed',b===el);cb(i);draw(elapsed)}
  host.append(el)
 })
}
selectors('sex',['女孩','男孩'],0,i=>gender=i?'boy':'girl')
selectors('angle',['斜前','侧面','背面','正面'],0,i=>angle=[61,90,180,0][i])
selectors('solo',['全部','A','B','C','D','原动作'],0,i=>{solo=i-1;fit()})
selectors('speed',['0.25×','0.5×','1×'],2,i=>speed=[.25,.5,1][i])
function play(v){playing=v;$('toggle').textContent=v?'暂停':'播放'}
function step(d){play(false);elapsed=Math.max(0,elapsed+d/30);draw(elapsed)}
$('toggle').onclick=()=>play(!playing);$('step').onclick=()=>step(1)
addEventListener('keydown',e=>{
 if(e.code==='Space'){e.preventDefault();play(!playing)}
 if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();step(e.code==='ArrowLeft'?-1:1)}
})
let drag=null
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[angle,e.clientX]}
canvas.onpointermove=e=>{if(!drag)return;angle=drag[0]+(e.clientX-drag[1])*.65;for(const el of $('angle').children)el.setAttribute('aria-pressed',false);draw(elapsed)}
canvas.onlostpointercapture=()=>drag=null
function tick(now){
 if(playing&&last){elapsed+=Math.min(.08,(now-last)*.001)*speed;draw(elapsed)}
 last=now;requestAnimationFrame(tick)
}
if(location.hash==='#render'){
 window.shot=(sex,deg,t,title)=>{
  gender=sex;angle=deg;compact=false
  if(window.caption!==title){layout(1536,736,true,title);window.caption=title}
  draw(t)
  return canvas.toDataURL('image/jpeg',.965).split(',')[1]
 }
}else{addEventListener('resize',fit);fit();requestAnimationFrame(tick)}

