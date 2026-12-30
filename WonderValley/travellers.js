import * as T from 'three'
import assets from './traveller-mesh.json'
import jog from './jog.json'
import {handMesh,setGrip} from './hand-mesh'
export const jogRate=jog.rate
// Local-space keys from the selected A preview. Terrain height belongs to root.
const jogFrames=jog.frames.map(frame=>frame.map(v=>v/100000))
const materials={}
function surface(type){
 if(materials[type])return materials[type]
 const hair=type==='hair',skin=type==='skin'||type==='hand',glass=type==='glass'
 const m=new T.MeshPhongMaterial({vertexColors:true,shininess:glass?35:hair?15:10,specular:glass?0x533832:hair?0x603028:0x22150e})
 m.customProgramCacheKey=()=>type
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 modelP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmodelP=position;')
  shader.fragmentShader='varying vec3 modelP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float fres=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
   float fibers=sin(550.*(modelP.y+modelP.x*modelP.x*1.5+modelP.z*.4)+8.*sin(19.*modelP.x+4.*modelP.z));
   float tooth=fract(sin(dot(floor(modelP.xy*880.),vec2(12.91,78.24)))*43758.54)-.5;
   outgoingLight*=1.+${hair?'fibers*.062+tooth*.08':skin||glass?'0.':'tooth*.07'};
   outgoingLight+=fres*${type==='hand'?'0.16':'1.0'}*vec3(.57,.28,.086)*smoothstep(-.63,.79,normal.y);
   outgoingLight+=diffuseColor.rgb*(.029+.088*smoothstep(-.34,.88,normal.y));
   ${skin?'outgoingLight+=diffuseColor.rgb*vec3(.13,.08,.05);':glass?'outgoingLight+=diffuseColor.rgb*.21;':''}
   #include <opaque_fragment>
  `)
 }
 return materials[type]=m
}
function decode(s){return Uint8Array.from(atob(s),a=>a.charCodeAt(0))}
export function traveller(sex){
 const root=new T.Group(),bones={},pivots={}
 function bone(name,parent,x,y,z){
  const part=bones[name]=new T.Group(),p=pivots[name]=new T.Vector3(x,y,z)
  part.name=name;part.position.copy(p)
  if(parent)part.position.sub(pivots[parent])
  ;(bones[parent]||root).add(part)
 }
 bone('body',null,0,.61,0);bone('head','body',0,1.46,0)
 bone('tail','head',0,1.7,-.31);bone('bag','body',0,.976,-.178)
 for(const i of [-1,1]){
  const k=i<0?'L':'R'
  bone('eye'+k,'head',i*.133,1.399,.293)
  bone('arm'+k,'body',i*.185,.984,0)
  bone('fore'+k,'arm'+k,i*.244,.809,0)
  bone('leg'+k,'body',i*.103,.59,0)
  bone('shin'+k,'leg'+k,i*.111,.341,0)
  bone('shoe'+k,'shin'+k,i*.111,.128,0)
 }
 for(const [key,[verts,indices]] of Object.entries(assets[sex])){
  const [name,type]=key.split('_'),v=decode(verts),signed=new Int8Array(v.buffer),coords=new Int16Array(v.buffer)
  const geo=new T.BufferGeometry(),count=v.length/12,P=new Float32Array(count*3),N=new Float32Array(count*3),C=new Float32Array(count*3)
  for(let j=0;j<count;j++)for(let k=0;k<3;k++){
   P[3*j+k]=coords[j*6+k]/14000-pivots[name].getComponent(k)
   N[3*j+k]=signed[j*12+6+k]/127
   C[3*j+k]=(v[j*12+9+k]/255)**2
  }
  for(const [a,arr] of Object.entries({position:P,normal:N,color:C}))geo.setAttribute(a,new T.BufferAttribute(arr,3))
  geo.normalizeNormals()
  geo.setIndex(new T.BufferAttribute(new Uint16Array(decode(indices).buffer),1))
  const node=new T.Mesh(geo,surface(type));node.receiveShadow=node.castShadow=true;bones[name].add(node)
 }
 const hands=[-1,1].map(side=>{
  const hand=handMesh(sex,side,surface('hand'))
  bones[side<0?'foreL':'foreR'].add(hand)
  return hand
 })
 root.name=sex
 const {body,head,bag,tail}=bones
 const tracks=jog.joints.map(name=>bones[name]),target=new T.Quaternion(),next=new T.Quaternion()
 function blendJog(phase,weight){
  const x=(phase%1)*jogFrames.length,i=Math.floor(x),u=x-i
  const a=jogFrames[i],b=jogFrames[(i+1)%jogFrames.length]
  const mix=(prev,k)=>prev+weight*(a[k]+(b[k]-a[k])*u-prev)
  body.position.x=mix(body.position.x,0)
  body.position.y=mix(body.position.y,1)
  bag.position.y=mix(bag.position.y,2)
  for(let k=0;k<tracks.length;k++){
   const offset=3+4*k
   target.fromArray(a,offset).normalize().slerp(next.fromArray(b,offset).normalize(),u)
   tracks[k].quaternion.slerp(target,weight)
  }
 }
 function update(t,speed=0,jump=0,wave=false,run=0,cycle=10.8*t){
  const s=Math.sin(cycle),air=Math.min(1,jump*2.1)
  body.position.x=0
  body.position.y=.61+jump+.028*Math.abs(s)*speed+.004*Math.sin(t*2.45)
  body.rotation.set(speed*.095,-s*.081*speed,.015*Math.sin(t*2.1)+.035*s*speed)
  head.rotation.set(-.065*speed+.027*Math.sin(t*2.21),.115*Math.sin(t*1.43),.037*Math.sin(t*1.75))
  tail.rotation.set(.071*Math.sin(3.4*t)+speed*.13*Math.cos(2*cycle),.09*Math.sin(2.4*t)+s*speed*.17,.011)
  bag.position.y=.366
  bag.rotation.set(.022*Math.sin(t*2.45)+.073*Math.max(0,Math.cos(2*cycle))*speed,0,0)
  for(const i of [-1,1]){
   const k=i<0?'L':'R',step=s*i*speed,bend=Math.max(0,-i*Math.cos(cycle))*speed
   bones['eye'+k].scale.y=1-.94*Math.exp(-(((t%4.3-3.88)/.056)**2))
   bones['leg'+k].rotation.set(step*.69-.22*bend-air*(i>0?.65:.11),i*.091*(1-speed),i*.038*(1-speed))
   bones['shin'+k].rotation.set(.03+.86*bend+.48*air,0,0)
   bones['shoe'+k].rotation.set(-.04-.24*step-.26*bend+.11*air,0,0)
   bones['arm'+k].rotation.set(-step*.68,.02*i,i*(.078+.025*Math.sin(2*t)+air*.78))
   bones['fore'+k].rotation.set(-.065-.27*speed,0,0)
   if(wave&&i===1){bones.armR.rotation.z=1.93+.23*Math.sin(8*t);bones.foreR.rotation.x=-.35}
  }
  // Match the leading foot when blending with the original walk.
  const jogWeight=wave?0:run*(1-T.MathUtils.smoothstep(jump,0,.32))
  if(jogWeight>0)blendJog(cycle/(2*Math.PI)+.75,jogWeight)
  for(const hand of hands)setGrip(hand,wave?0:T.MathUtils.lerp(.22*speed,1,jogWeight))
 }
 function kick(t){
  const swing=T.MathUtils.smoothstep(t,.19,.47),release=1-T.MathUtils.smoothstep(t,.51,.87)
  const windup=T.MathUtils.smoothstep(t,0,.21)*(1-swing)
  bones.legL.rotation.x+=.54*windup-1.12*swing*release
  bones.shinL.rotation.x+=.66*windup
  bones.armR.rotation.z+=.61*release
  bones.armL.rotation.z-=.43*release
  body.rotation.x+=.14*windup-.12*swing*release
 }
 return {root,head,update,kick}
}
// Render the two independent poses together, without resizing the game canvas.
export function studio(cast,quiet){
 const stage=new T.Scene(),view=new T.OrthographicCamera(-1,1,1.11,-1.11,.01,18)
 view.position.set(0,1.33,5);view.lookAt(0,1.015,0)
 const key=new T.DirectionalLight(0xfff0df,2.21),edge=new T.DirectionalLight(0xffdc9a,2.8)
 key.position.set(-3,4,5);edge.position.set(3,3,-4)
 stage.add(key,edge,new T.HemisphereLight(0xfffcff,0xffdbc8,1.78))
 const actors=['girl','boy'].map((id,index)=>{
  const root=cast[id].root.clone(),joints={}
  root.traverse(o=>{if(o.isGroup)joints[o.name]=o})
  stage.add(root)
  return {root,joints,id,index,side:index?1:-1}
 })
 let renderer,frame,start,last,from,target,turnStart
 const ease=T.MathUtils.smoothstep
 function angle(now){
  return quiet.matches?target:from+(target-from)*ease(now-turnStart,0,520)
 }
 function pose(actor,now){
  const {root,joints:j,side,index}=actor
  const t=quiet.matches?0:(now-start)*.001
  const phase=t*(index?2.32:2.55)+index*1.94
  const shift=Math.sin(phase*.64),breath=Math.sin(phase)
  const dt=(now-actor.greeting)*.001
  const wave=quiet.matches?0:ease(dt,0,.31)*(1-ease(dt,1.06,1.45))
  const blink=quiet.matches?1:1-.96*Math.exp(-((((t+index*1.71)%3.85-2.24)/.072)**2))
  root.rotation.y=angle(now)-side*.22
  const lean=.026*shift+side*.043*wave
  j.body.rotation.z=lean
  j.body.position.y=.61+.008*breath
  j.head.rotation.set(-.035+.035*breath+.065*wave*Math.sin(dt*8),
    side*.09+.10*Math.sin(phase*.8),-side*.042+.051*shift+side*.13*wave)
  j.tail.rotation.set(.09*Math.sin(phase-.48),.14*Math.sin(phase*.8-.42),.05*shift)
  j.bag.rotation.x=.027*breath
  for(const s of [-1,1]){
   const k=s<0?'L':'R',raise=s===side?wave:0
   j['eye'+k].scale.y=blink
   j['arm'+k].rotation.set(.073*Math.sin(phase+.8)*s-.18*raise,0,s*(.097+.045*breath+1.03*raise))
   j['fore'+k].rotation.set(-.18-.12*raise,0,s*raise*(1.26+.38*Math.sin(dt*14)))
   // Keep the soles grounded as the shoulders rise and shift.
   const step=.12*side*s,leg=j['leg'+k]
   leg.rotation.set(step,s*.101,s*.045-lean)
   leg.position.y=-.02-.008*breath-s*.103*lean
   j['shoe'+k].rotation.x=-step
  }
 }
 function draw(now){
  for(const actor of actors)pose(actor,now)
  renderer.render(stage,view)
  for(const {ctx,index} of actors){
   const {width:w,height:h}=ctx.canvas
   ctx.clearRect(0,0,w,h)
   ctx.drawImage(renderer.domElement,index*w,0,w,h,0,0,w,h)
  }
  last=now
 }
 function tick(now){
  if(now-last>=32)draw(now)
  frame=requestAnimationFrame(tick)
 }
 function restart(){
  cancelAnimationFrame(frame)
  draw(performance.now())
  if(!quiet.matches)frame=requestAnimationFrame(tick)
 }
 return {
  open(pane){
   renderer??=new T.WebGLRenderer({alpha:true,antialias:true})
   for(const actor of actors){
    actor.ctx=pane.querySelector('[data-a="choose-'+actor.id+'"] canvas').getContext('2d')
    actor.greeting=-2000
   }
   const {width:w,height:h}=actors[0].ctx.canvas
   renderer.setSize(2*w,h,false)
   const half=1.11*w/h
   for(const a of actors)a.root.position.x=a.side*half
   view.right=2*half;view.left=-view.right;view.updateProjectionMatrix()
   from=target=0;turnStart=start=performance.now()
   quiet.addEventListener('change',restart)
   restart()
  },
  select(id){
   const actor=actors.find(a=>a.id===id),now=performance.now()
   if(!quiet.matches&&now-actor.greeting>1400)actor.greeting=now
  },
  turn(){
   const now=performance.now()
   from=angle(now);turnStart=now;target+=Math.PI/2
   if(quiet.matches)draw(turnStart)
  },
  close(){
   quiet.removeEventListener('change',restart)
   cancelAnimationFrame(frame)
   for(const a of actors)a.ctx=null
  }
 }
}
