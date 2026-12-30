import * as T from 'three'
import {group,ball,tube,stick,batch,shadow,S,C,pi} from './art'
import {elevation} from './layout'
import {outingRound} from './outings'

const colors={red:0xf44542,pink:0xff7aad,yellow:0xffbe12,white:0xfff9e9,blue:0x2896e9}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function blossom(p,x,y,z,color,scale=1){
 const g=group(p,x,y,z)
 g.scale.setScalar(scale)
 g.rotation.x=-.53
 for(let j=0;j<9;j++){
  const a=j*2*pi/9
  ball(g,colors[color],.122*S(a),.122*C(a),0,.079,.134,.052).rotation.z=-a
 }
 ball(g,0xff8a16,0,0,.043,.111,.11,.055)
 ball(g,0xffdc38,0,0,.074,.09,.09,.047)
 return g
}
function bed(parent){
 const base=group(parent),stems={}
 for(let i=0;i<17;i++){
  const x=(i%6-2.4)*.49+.13*S(i*6.8),z=.28-Math.floor(i/6)*.39+.15*C(i*3),h=.56-z*.43+.13*C(i*7.1)
  stick(base,0x518830,[x,0,z],[x+.06,h,z],.022)
  for(const s of [-1,1])ball(base,s===1?0x65ae37:0x97c73b,x+.12*s,h*.51,z,.096,.239,.06).rotation.z=-.78*s
  const color=['yellow','white','pink','red','yellow','pink'][i%6]
  const movable=i>=1&&i<=4
  const bloom=blossom(movable?parent:base,x+.06,h,z,color,.73+.18*S(i*4.57))
  bloom.rotation.y=.38*S(i)
  if(movable){
   batch(bloom)
   stems[color]={bloom,size:bloom.scale.x}
  }
 }
 batch(base)
 shadow(parent,0,0,3.8,1.7)
 return stems
}
function basket(p){
 const root=group(p,1.17,0,.79,-.32),pot=group(root)
 tube(pot,0xb86d30,0,.195,0,.294,.36,1.32,28)
 for(let i=0;i<6;i++)tube(pot,i%2?0xe8994b:0xfaba61,0,.056+.06*i,0,.315+.017*i,.041,1,28)
 tube(pot,0x753920,0,.38,0,.35,.021,1,28)
 const handle=new T.Mesh(new T.TorusGeometry(.381,.032,8,24,pi),new T.MeshLambertMaterial({color:0xdc9343}))
 handle.position.y=.38;pot.add(handle)
 batch(pot)
 shadow(root,0,0,1.23,.87)
 const bow=group(root,0,.297,.385)
 for(const j of [-1,1])ball(bow,0xed4762,.093*j,0,0,.111,.084,.056).rotation.z=j*.44
 ball(bow,0xffd053,0,0,.042,.058)
 const types={}
 for(const c of ['red','pink','yellow','white']){
  types[c]=[-1,0,1].map(i=>blossom(root,i*.184,i?.53:.672,.082,c,.6))
 }
 return {root,bow,types}
}
function butterfly(parent,color){
 const root=group(parent),wings=[]
 const ink=0x252044
 ball(root,ink,0,0,0,.044,.166,.047)
 ball(root,ink,0,.127,0,.059)
 for(const s of [-1,1]){
  stick(root,ink,[0,.15,0],[s*.084,.264,0],.008)
  ball(root,ink,s*.084,.264,0,.018)
  const w=group(root)
  for(const [x,y,r,h,a] of [[.19,.085,.15,.247,.84],[.157,-.128,.135,.156,-.45]]){
   ball(w,ink,s*x,y,0,r,h,.033).rotation.z=-a*s
   ball(w,color,s*x,y,.002,r*.84,h*.83,.046).rotation.z=-a*s
  }
  ball(w,0x7eefff,s*.123,.049,.018,.05,.119,.038).rotation.z=-s*.94
  ball(w,0xffe584,s*.197,-.143,.04,.041,.04,.017)
  for(let j=0;j<3;j++)ball(w,0xfff0c6,s*(.295-.038*j),.145+.046*j,.034,.021)
  batch(w);wings.push(w)
 }
 return {root,wings}
}

export function meadow(outside){
 const landing=new T.Vector3(),spots=[],finds=[
  {id:'apple',x:-30.78,z:.15,r:2.45,item:'红苹果',action:'收集苹果'},
  {id:'pumpkin',x:87,z:-35.5,r:4.62,item:'小南瓜',action:'收集南瓜'},
  {id:'bell',x:-12,z:-95,r:3,item:'钟楼章',action:'钟楼纪念章'}
 ]
 let time=0,chase=null,burst=null
 for(const [id,x,z] of [['flower',-5.66,57.22],['flower',-3.85,.8],['flower',-93.6,59.1],['butterfly',87.14,49.15],['butterfly',3.9,.28],['butterfly',-89.5,52.1]]){
  const root=group(outside,x,elevation(x,z),z)
  const s={id,x,z,root,r:2.95,action:id==='flower'?'采花':'追蝴蝶'}
  if(id==='flower'){
   s.stems=bed(root);s.basket=basket(root)
   s.fliers=['pink','yellow','red','white'].map(color=>blossom(root,0,.5,0,color,.86))
  }else{
   s.insects=[0x1499ff,0xff8722,0xb566ef].map(c=>butterfly(root,c))
   s.patch=group(root);bed(s.patch);s.patch.scale.setScalar(.7)
  }
  spots.push(s)
 }
 const all=[...spots,...finds]
 const glints=Array.from({length:22},(_,i)=>{
  const dot=ball(outside,0xffffff,0,0,0,.05)
  dot.material=new T.MeshBasicMaterial({color:i%2?0xffde45:0xfffbd4})
  dot.castShadow=dot.visible=false
  return dot
 })
 const twinkles=Array.from({length:9},(_,i)=>{
  const star=group(outside)
  for(let j=0;j<2;j++){
   const a=ball(star,0xfffb9f,0,0,0,.014,.083,.014)
   a.rotation.z=j*pi/2
   a.material=glints[1].material;a.castShadow=false
  }
  star.visible=false;return star
 })
 function touch(spot,data){return !data.f&&spot&&distance(spot,data)<=spot.r}
 function nearby(data){
  if(data.f)return
  if(chase)return chase.arrived&&touch(chase.target,data)?chase.target:null
  return all.find(s=>touch(s,data)&&!s.covered)
 }
 function reset(){
  chase=burst=null
  for(const s of spots)s.pick=null
 }
 function layout(obstacles){
  const covered=s=>obstacles.some(([x,z,w,d])=>Math.abs(s.x-x)<w*.5+.56&&Math.abs(s.z-z)<d*.5+.56)
  for(const s of spots)s.covered=covered(s)
  if(chase&&(chase.source.covered||covered(chase.target)))chase=null
 }
 function follow(s,free,data){
  // Stay in the same clearing. A new fence or house may obstruct the direct route.
  for(const a of [0,-.55,.55,-1.12,1.12,1.57,-1.57,pi]){
   const dx=S(a),dz=-C(a)
   for(let step=1;step<=25;step++){
    const x=s.x+dx*step*.26,z=s.z+dz*step*.26
    if(!free(x,z))break
    if(step===25){
     chase={source:s,target:{id:'butterfly',x,z,r:2.8,action:'观察蝴蝶',source:s},elapsed:0,progress:0,approach:distance(data,{x,z}),arrived:false,opened:false}
     return true
    }
   }
  }
  return false
 }
 function celebrate(s){
  burst={x:s.x,z:s.z,start:time}
 }
 function pick(s,color,size){
  s.pick={start:time,color,size}
 }
 function flowers(s,data){
  const record=data.outings?.flower,b=s.basket
  const color=s.pick?.color||record?.color
  const age=s.pick?time-s.pick.start:10
  const u=Math.min(1,age/.88)
  for(const [key,{bloom,size}] of Object.entries(s.stems)){
   bloom.scale.setScalar(size*(key===s.pick?.color?T.MathUtils.smoothstep(age,1.55,3.35):1))
  }
  for(const [key,flowers] of Object.entries(b.types))flowers.forEach((g,i)=>g.visible=key===color&&u===1&&[2,1,3][i]<=(s.pick?.size||record?.size||3))
  b.bow.children.slice(0,2).forEach(o=>{
   if(!o.userData.unique){o.material=o.material.clone();o.userData.unique=true}
   o.material.color.setHex(colors[record?.ribbon]||0xed4762)
  })
  s.fliers.forEach((g,i)=>{
   g.visible=u<1&&['pink','yellow','red','white'][i]===color
   if(g.visible){
    const origin=s.stems[color].bloom.position
    g.position.copy(origin).lerp(b.root.position,u)
    g.position.y+=S(pi*u)*1.12+u*.67;g.rotation.z=u*pi*2
   }
  })
 }
 function flight(s,data){
  const c=chase?.source===s?chase:null
  const u=c?c.progress:0
  const dx=c?c.target.x-s.x:0,dz=c?c.target.z-s.z:0
  const after=c?.success!=null?time-c.success:-1
  const settling=after>=0&&c.land
  const count=after>=0?3:outingRound(data,'butterfly')===1?2:1
  s.patch.visible=!!c
  if(c)s.patch.position.set(dx,0,dz)
  const spread=after<0?0:Math.min(1,after*.85)
  s.insects.forEach(({root,wings},i)=>{
   root.visible=i<count
   if(!root.visible)return
   const t=time*2.33+i*2.84,wave=S(pi*u)
   const x=dx*u+wave*1.02*S(time*5)+.35*S(t)+(i===1?-.87:i===2?.96:0)
   const y=1.29+wave*.62+.217*C(t)+.12*i
   const z=dz*u+.19*C(t*1.2)
   root.position.set(x,y,z)
   if(settling)root.position.lerp(landing.set(dx+(i-1)*.46,c.land==='flower'?.69:.37,dz+.1),spread)
   else if(after>=0)root.position.y+=spread*.52
   root.rotation.set(-.24,.42*S(t),.24*C(t))
   root.scale.setScalar(i?.81:1)
   wings.forEach((wing,j)=>wing.rotation.y=(j?1:-1)*(.54+.53*S(time*16+i)))
  })
 }
 function tick(dt,data,mode){
  if(!mode||mode==='talk')time+=dt
  let arrived
  if(chase&&!mode){
   if(distance(chase.source,data)>15||data.f)chase=null
   else{
    chase.elapsed+=dt
   // Stay ahead even when the player sprints straight at the landing site.
   const remaining=distance(data,chase.target)
   const approach=(chase.approach-remaining)/Math.max(1,chase.approach-2.45)
   chase.progress=Math.max(chase.progress,Math.min(1,approach),T.MathUtils.smootherstep(chase.elapsed,0,2.65))
    if(chase.progress>=1)chase.arrived=true
    if(chase.arrived&&!chase.opened&&touch(chase.target,data)){
     chase.opened=true;arrived=chase.target
    }else if(chase.opened&&distance(chase.target,data)>5.8)chase=null
   }
  }
  let nearest,d=18
  for(const s of spots){
   const r=distance(data,s)
   s.root.visible=!s.covered&&r<46
   if(!s.root.visible)continue
   if(r<d){d=r;nearest=s}
   if(s.id==='flower')flowers(s,data)
   else flight(s,data)
  }
  const point=chase?.target||nearest
  twinkles.forEach((g,i)=>{
   g.visible=!!point
   if(!point)return
   const a=time*.48+i*2.4
   g.position.set(point.x+1.24*C(a),elevation(point.x,point.z)+.86+.37*S(i*7+time*1.4),point.z+.51*S(a))
   g.scale.setScalar(.6+.6*C(time*3+i*1.53));g.rotation.y=time
  })
  glints.forEach((dot,i)=>{
   const t=burst?(time-burst.start)/1.65:1
   dot.visible=t<1
   if(!dot.visible)return
   const a=i*2.4
   dot.position.set(burst.x+S(a)*t*1.65,.64+(.9+i%4*.39)*S(t*pi)+t*.62,burst.z+C(a)*t)
   dot.scale.setScalar(.065*(1-t))
  })
  return arrived
 }
 function prepare(spot){
  if(spot===chase?.target){delete chase.success;delete chase.land}
 }
 function finish(spot,land){
  if(chase&&spot===chase.target){chase.success=time;chase.land=land}
  celebrate(spot)
 }
 return {tick,layout,reset,prepare,nearby,touch,follow,finish,celebrate,pick,
  get goal(){return chase&&!chase.opened?chase.target:null},
  get chasing(){return !!chase&&!chase.opened}}
}
