import * as T from 'three'
import {group,ball,box,tube,stick,batch,pi,S,C} from './art'
import {places,elevation} from './layout'
import {ending} from './tales'

// Work stops in local metres relative to each map arrival. The last fields
// are facing, pause length and whether the resident works at this stop.
const rounds={
 benny:{site:0,speed:1.13,points:[[1.85,-1.9,-.62,2.6,1],[-1.36,-1.76,.53,2.9,1],[-2.23,-.58,-.9,1.55],[.16,-2.39,.17,1.85,1]]},
 pippa:{site:3,speed:1.04,points:[[2,-1.12,-1.1,2.25,1],[2,.2,-1.48,2.6,1],[.91,.24,1.29,1.6],[.24,-1.19,-1,2.25,1]]},
 otto:{site:5,speed:1.38,points:[[1.85,-1.32,-.5,2.1,1],[.26,-1.02,-1.8,1.7],[-1.62,-.49,.69,3,1],[.52,-1.14,.16,1.4]]},
 finn:{site:6,speed:1.07,points:[[2.05,1.32,1.87,3.6,1],[.91,.88,-.6,1.5],[-1.84,.46,.45,2.2],[-.24,1.55,1.89,1.2]]}
}
const walkIds=Object.keys(rounds)
const distance=(x,z,a,b)=>Math.hypot(a-x,b-z)
const ease=(dt,speed)=>1-Math.exp(-speed*dt)
const turn=(a,b,rate)=>a+Math.atan2(S(b-a),C(b-a))*rate
const gold=0xffc433

// A bounded detour within the site, including the moving player and furniture.
// Recheck each step while walking, since the player may enter the path later.
function route(pos,to,valid,home){
 const clear=(x,z,a,b)=>{
  const n=Math.max(1,Math.ceil(distance(x,z,a,b)/.14))
  for(let i=1;i<=n;i++)if(!valid(x+(a-x)*i/n,z+(b-z)*i/n))return false
  return true
 }
 if(!valid(...to))return null
 if(clear(pos.x,pos.z,...to))return [to]
 const [,x,z]=home
 const via=[]
 for(let i=-2.5;i<=2.5;i+=.5)for(let j=-2.5;j<=2.5;j+=.5){
  if(i*i+j*j>7.2)continue
  const a=x+i,b=z+j
  if(!valid(a,b))continue
  via.push([a,b,distance(pos.x,pos.z,a,b)+distance(a,b,...to)])
 }
 via.sort((a,b)=>a[2]-b[2])
 const mid=via.find(([a,b])=>clear(pos.x,pos.z,a,b)&&clear(a,b,...to))
 return mid?[mid,to]:null
}
function flower(p,c){
 for(let i=0;i<7;i++)ball(p,c,.087*C(i*.898),.087*S(i*.898),0,.058,.06,.041)
 ball(p,gold,0,0,.045,.066,.066,.04)
}
function props(outside,people,ben,spark){
 const {pippa,otto,finn}=people
 const can=group(pippa.arms[0],-.147,-.51,.115)
 tube(can,0x138585,0,0,0,.16,.242,.89,20)
 for(const y of [-.11,.11])tube(can,0xffcd6b,0,y,0,.157,.025,1,20)
 for(const s of [-1,1])stick(can,0x236967,[.025,.105,s*.127],[.05,.246,0],.021)
 stick(can,0x298a89,[-.08,-.06,0],[-.316,.11,0],.056,.53)
 stick(can,gold,[-.316,.11,0],[-.36,.147,0],.047,1.66)
 flower(group(can,0,0,.164),0xfffce1)
 batch(can)
 const spout=new T.Vector3()
 const drops=Array.from({length:9},()=>ball(outside,0x62dfff,0,0,0,.021,.045,.021))
 const flags=[]
 for(const [parent,x,y,z,scale] of [[otto.arms[1],.113,-.337,.129,1],[outside,34.83,1.63,88.83,.71]]){
  const pole=group(parent,x,y,z)
  pole.scale.setScalar(scale)
  stick(pole,0x703e29,[0,-.16,0],[.117,.71,0],.025)
  ball(pole,gold,.117,.71,0,.047)
  const fabric=group(pole,.115,.51,0)
  const cloth=box(fabric,0xe45236,.239,0,0,.493,.299,.038,true)
  cloth.material=cloth.material.clone()
  box(fabric,0xffefbd,.07,0,.021,.062,.293,.009)
  flags.push({pole,fabric,cloth})
 }
 const palette=group(finn.arms[0],-.127,-.387,.181)
 ball(palette,0xe9b16a,0,0,0,.229,.156,.04)
 for(let j=0;j<4;j++)ball(palette,[0x148679,0xff5252,gold,0x3b7ce6][j],-.14+j*.086,.04+.04*S(j*1.5),.041,.039,.039,.016)
 batch(palette)
 const pin=group(ben.head,.194,.476,.328,.49)
 ball(pin,0xffcb64,0,0,0,.151,.15,.06)
 ball(pin,0x99552d,0,0,.023,.133,.13,.049)
 const leaf=group(pin),star=group(pin)
 ball(leaf,0xa5e065,0,.014,.075,.054,.104,.021).rotation.z=-.56
 stick(leaf,0x9db949,[-.054,-.083,.095],[.035,.065,.097],.009)
 for(let i=0;i<5;i++)ball(star,0xffdb46,.049*S(i*1.257),.049*C(i*1.257),.074,.031,.068,.021).rotation.z=-i*1.257
 const ribbon=group(pippa.head,.326,.372,.287,.81)
 flower(ribbon,0xfff7df)
 const ties=[-1,1].map(i=>{
  const tie=box(ribbon,0xef598e,i*.049,-.167,0,.092,.251,.039,true)
  tie.rotation.z=i*.32;tie.material=tie.material.clone()
  return tie
 })
 const stripes=[0,1,2].map(i=>{
  const band=ball(finn.tail,0xffb742,-.232-.061*i,.228+.057*i,-.125,.181,.083,.164)
  band.rotation.z=.79;band.material=band.material.clone()
  return band
 })
 const friend=group(spark.f),aura=ball(friend,gold,0,0,0,.079)
 aura.material=new T.MeshBasicMaterial({color:gold})
 for(let i=0;i<5;i++)ball(friend,0xfff4bd,0,0,0,.018,.136,.016).rotation.z=i*pi/5
 function sync(data){
  const choices=data.stories||{}
  pin.visible=!!ending(data,'benny')
  star.visible=choices.benny==='star';leaf.visible=!star.visible
  ribbon.visible=!!ending(data,'pippa')
  for(const tie of ties)tie.material.color.setHex(choices.pippa==='blue'?0x287dd6:0xff4088)
  flags[1].pole.visible=!!ending(data,'otto')
  for(const f of flags)f.cloth.material.color.setHex(choices.otto==='yellow'?0xffcb1b:0xd93828)
  stripes.forEach((s,i)=>{
   s.visible=!!ending(data,'finn')
   s.material.color.setHex((choices.finn==='fire'?[0xff4020,0xff8e16,0xffdb4a]:[0xec3876,0xffd344,0x21bce5])[i])
  })
  friend.visible=!!ending(data,'fairy')
  aura.material.color.setHex(choices.fairy==='sun'?0xffcf46:0x70dcff)
 }
 function tick(t){
  for(const f of flags)f.fabric.rotation.y=.27*S(t*5.4)
  friend.position.set(.5*S(t*2.03),.277+.121*S(t*3),.32*C(t*2.03))
  friend.rotation.z=t*1.61
  const pour=pippa.root.visible&&pippa.work>.57
  if(pour)can.localToWorld(spout.set(-.36,.147,0))
  drops.forEach((drop,i)=>{
   drop.visible=pour
   if(!pour)return
   const k=(t*1.54+i*.173)%1
   drop.position.set(spout.x+.106*S(i*3)*k,spout.y-(spout.y-.1)*k*k,spout.z+.096*C(i*2)*k)
  })
 }
 return {sync,tick,can,flag:flags[0].pole}
}
export function village(outside,people,ben,spark,carry){
 const tools=props(outside,people,ben,spark)
 const states={},flightTarget=new T.Vector3()
 let solids=[],flight=0,activeHint=''
 const valid=(x,z)=>!solids.some(([a,b,w,d])=>Math.abs(x-a)<w*.5+.36&&Math.abs(z-b)<d*.5+.36)
 const destination=(id,k)=>{
  const {points,site}=rounds[id],p=points[k]
  return [places[site][1]+p[0],places[site][2]+p[1]]
 }
 function restart(id){
  const pos=people[id].root.position
  const index=rounds[id].points.findIndex((_,i)=>valid(...destination(id,i)))
  const k=Math.max(0,index)
  const {place,dx,dz}=people[id]
  // A legacy save may have furniture on all new stops. The original
  // resident location is reserved by the construction tool.
  const [x,z]=index<0&&place!=null?[places[place][1]+dx,places[place][2]+dz]:destination(id,k)
  pos.set(x,(people[id].base||0)+elevation(x,z),z)
  people[id].root.rotation.y=rounds[id].points[k][2]
  states[id]={index:k,wait:2.45,phase:0,speed:0,work:0,path:[],time:0}
 }
 function refresh(data,obstacles,reset=false){
  tools.sync(data);solids=obstacles
  if(reset)flight=0
  if(!data.f&&distance(data.x,data.z,-94,-37)<=3)fairySpot(data.x,data.z,0)
  for(const id of walkIds){
   if(id==='benny'&&data.visitUntil)continue
   const pos=people[id].root.position
   if(reset||!states[id]||!valid(pos.x,pos.z))restart(id)
   if(id!=='benny')people[id].root.visible=distance(pos.x,pos.z,data.x,data.z)<63
  }
 }
 function move(id,dt,data,talk,t){
  const n=people[id],p=n.root.position,s=states[id],r=rounds[id]
  const dist=distance(p.x,p.z,data.x,data.z)
  if(id!=='benny')n.root.visible=dist<63
  if(dist>20){s.speed=0;n.work=0;return}
  const clear=(x,z)=>valid(x,z)&&distance(x,z,data.x,data.z)>Math.min(dist,.82)
  const chatting=talk===id
  let heading=n.root.rotation.y,walking=false
  if(!chatting&&dt){
   s.time+=dt
   s.wait=Math.max(0,s.wait-dt)
   if(!s.path.length&&!s.wait){
    for(let j=1;j<r.points.length;j++){
     const next=(s.index+j)%r.points.length
     const path=route(p,destination(id,next),clear,places[r.site])
     if(path){s.next=next;s.path=path;break}
    }
    if(!s.path.length)s.wait=1.85
   }
   if(s.path.length){
    const [x,z]=s.path[0],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
    const step=Math.min(dt*r.speed,d),a=step/(d||1)
    heading=Math.atan2(dx,dz)
    if(!clear(p.x+dx*a,p.z+dz*a)){
     s.path=[];s.wait=.46
    }else{
     p.x+=dx*a;p.z+=dz*a
     p.y=(n.base||0)+elevation(p.x,p.z)
     s.phase+=step*7.16;walking=true
     if(step===d){
      s.path.shift()
      if(!s.path.length){s.index=s.next;s.wait=r.points[s.index][3]}
     }
    }
   }
  }
  const point=r.points[s.index]
  if(chatting)heading=Math.atan2(data.x-p.x,data.z-p.z)
  else if(!s.path.length&&!walking)heading=point[2]+.15*S(t*1.3)
  n.root.rotation.y=turn(n.root.rotation.y,heading,ease(dt,10))
  s.speed+=(+walking-s.speed)*ease(dt,14)
  const work=!chatting&&!s.path.length&&s.wait>.22&&point[4]?1:0
  s.work+=(work-s.work)*ease(dt,7)
  if(work&&dist<2.8&&s.wait>.45&&s.time%12<5)activeHint=id
  if(id==='benny')return
  const cycle=S(s.phase)*s.speed,job=s.work,wave=S(s.time*5.7)
  n.work=job
  n.pivot.position.y=.46+Math.abs(cycle)*.067+.011*S(t*3.1)
  n.pivot.rotation.z=cycle*.049+job*wave*.046
  n.pivot.rotation.x=job*(id==='pippa'?.244:id==='finn'?.122:0)
  n.head.rotation.z=.046*S(t*2.81+n.place)+(chatting?.066*S(t*4):0)
  n.head.rotation.x=chatting?.051*S(t*5):job*(id==='pippa'?.193:-.104)
  n.head.rotation.y=chatting?0:.14*S(t*1.94)
  n.tail.rotation.z=.16*S(3.5*t)+.22*cycle
  if(id==='finn')n.tail.rotation.y=-.52+.43*S(t*2.15)
  for(let i=0;i<2;i++){
   const sign=i?1:-1
   n.legs[i].rotation.x=-sign*cycle*.54
   n.legs[i].position.y=.427+Math.max(0,sign*C(s.phase))*.068*s.speed
   n.arms[i].rotation.set(sign*cycle*.38,0,sign*.057)
  }
  if(id==='pippa'){
   n.arms[0].rotation.x=-.31-job*.89+cycle*.14
   tools.can.rotation.z=.88*job
   tools.can.rotation.x=-n.arms[0].rotation.x
  }else if(id==='otto'){
   n.arms[1].rotation.set(-.52-job*.98,0,.25+job*(.49+.39*wave))
   // Rotate the wrist against the shoulder so the pennant stays up.
   tools.flag.quaternion.copy(n.arms[1].quaternion).invert()
   tools.flag.rotateZ(-.22+job*.37*wave)
   tools.flag.rotateY(-.48+.12*job*wave)
  }else{
   n.arms[1].rotation.x=-.38-job*(.83+.21*wave)+.21*cycle
   n.arms[1].rotation.z=job*.23*S(4*t)
   n.brush.rotation.x=.19+job*2.29
   n.arms[0].rotation.x=-.4-.29*job
  }
 }
 function tick(dt,data,partner,t){
  activeHint=''
  for(const id of walkIds){
   if(id==='benny'&&data.visitUntil)continue
   move(id,dt,data,partner,t)
  }
  if(partner!=='fairy')flight+=dt
  tools.tick(t)
 }
 function bear(chatting){
  const s=states.benny
  if(!s)return
  const cycle=S(s.phase)*s.speed,check=s.work*(.5+.5*S(3*s.time))
  ben.body.position.y+=.057*Math.abs(cycle)
  ben.body.rotation.z=.038*cycle
  ben.head.rotation.x+=.23*check
  for(let i=0;i<2;i++){
   ben.legs[i].rotation.x=(i?1:-1)*cycle*.49
   if(!carry.visible&&!chatting)ben.arms[i].rotation.x=(i?-1:1)*cycle*.42-(i?check*1.89:0)
  }
  carry.rotation.z=.1*check
  carry.position.y=.735+.049*check
 }
 function fairySpot(x,z,heading){
  const d=distance(x,z,-94,-37)
  if(d>7)return false
  const at=spark.f.position,k=1-T.MathUtils.smoothstep(d,3,7)
  at.lerp(flightTarget.set(-94+1.42*S(flight*1.46),1.4+.36*C(flight*2.92),-38.19+.45*S(flight*2.92)),k)
  spark.f.rotation.y=turn(heading,Math.atan2(x-at.x,z-at.z),k)
  if(d<2.8&&flight%11<2.8)activeHint='fairy'
  return true
 }
 return {refresh,restart,tick,bear,fairySpot,sync:tools.sync,get hint(){return activeHint}}
}
