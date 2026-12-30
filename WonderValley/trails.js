import {pier,elevation} from './layout'
import {group} from './art'
import {outingRound} from './outings'
import {carnival,customOrder,sides} from './carnival'
import {carnivalArt} from './carnival-art'
import {trailArt} from './trail-art'

// Local -Z points towards the activity. At the river it points west.
const sites=[
 ['fish',...pier,'抛竿钓鱼','Reel it in!',Math.PI/2],
 ['rabbit',-104,54,'呼唤小兔','Here comes a rabbit!'],
 ['kite',96,56,'拿起风筝','Run with the kite!'],
 ['sprout',80,-32,'播下种子','Time to water the seed!'],
 ['goal',4,68,'准备射门','Watch the arrow and kick!'],
 ['sundae',9,13,'点冰淇淋'],
 ['robot',41.6,91.4,'拧动发条'],
 ['cache',-88.6,-37.8,'寻找宝藏']
]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const side=x=>x<-.88?'left':x>.88?'right':'center'
const names={left:'左边',center:'中间',right:'右边'}
const aim=t=>3.65*Math.sin(t*1.31)
const count={one:1,two:2,three:3}
export function makeTrails(parent,speak){
 const spots=sites.map(([id,x,z,action,line,yaw=0])=>{
  const root=group(parent,x,elevation(x,z),z,yaw)
  const start=[x+Math.sin(yaw)*2.35,z+Math.cos(yaw)*2.35]
  const area=id==='fish'?[x+1.14,z,4,3.76]:id==='goal'?[x,z-2.1,8.4,10.4]:id==='kite'?[x,z,3.6,7]:[x,z+.7,3.1,4.2]
  if(carnival[id]){
   const width=id==='cache'?4.4:3.5
   return {id,x,z,action,yaw,start,area:[x,z+.95,width,4.6],r:3.25,trail:true,root,
    solid:[x,z,width-.6,id==='robot'?1.85:1.2],draw:carnivalArt[id](root)}
  }
  return {id,x,z,action,line,yaw,start,area,r:3.25,trail:true,root,draw:trailArt[id](root)}
 })
 let active=null,time=0
 const reset=()=>{active=null}
 function nearby(data){
  if(data.f)return
  return spots.find(s=>!s.covered&&distance(s,data)<=s.r)
 }
 function change(phase){
  active.phase=phase;active.elapsed=0
 }
 function start(s,data){
  active={s,phase:'ready',elapsed:0,round:outingRound(data,s.id),origin:{x:data.x,z:data.z},progress:0}
  if(s.id==='cache')active.direction=sides[Math.floor(Math.random()*3)]
  if(s.line&&s.id!=='fish')speak(s.line)
 }
 function press(s,data){
  if(active?.s!==s||['talk','done'].includes(active.phase)){start(s,data);return}
  const a=active
  if(s.id==='fish'){
   if(a.phase==='bite')change('catch')
   else if(a.phase==='ready'){a.early=true}
  }else if(s.id==='sprout'&&a.phase==='ready')change('water')
  else if(s.id==='goal'&&a.phase==='ready'){
   a.shot=a.aim||0
   a.direction=side(a.shot)
   change('kick')
  }
 }
 function cue(){
  if(!active)return
  const {s,phase,progress,early}=active
  if(phase==='talk'||phase==='done')return
  if(carnival[s.id])return [carnival[s.id].title,({sundae:'想好今天的口味了吗？',robot:'发条转起来啦！',cache:'留意宝箱上的星星'})[s.id]]
  if(phase==='catch')return ['Got it!','钓到啦！']
  if(phase==='water')return ['Watch it grow!','小苗正在发芽']
  if(phase==='kick')return Math.abs(active.shot)>2.65?['Try again!','偏出球门，准备再踢一次']:['Goal!',names[active.direction]+'进球！']
  switch(s.id){
   case 'fish': return phase==='bite'?[s.line,'浮漂下沉了！按 E 收线','收线']:['Wait for a bite…',early?'别急，等浮漂下沉再收线':'看着浮漂，等鱼上钩','收线']
   case 'rabbit':return [s.line,'等它跳到食盘旁','再听一次']
   case 'kite':return [s.line,'按住 W 或推动摇杆，向前跑 '+Math.ceil(5-progress)+' 米','再听一次']
   case 'sprout':return [s.line,'按 E 给种子浇水','浇水']
   case 'goal':{
    const x=active.aim||0,where=Math.abs(x)>2.65?'门外':names[side(x)]
    return [s.line,'瞄准球门 · '+where+'　按 E 踢球','射门']
   }
  }
 }
 function tick(dt,data,mode){
  if(mode&&mode!=='talk')return
  time+=dt
  let reached
  const a=active
  if(a){
   const {s}=a
   const running=s.id==='kite'&&a.phase==='ready'
   const outside=distance(a.target||s,data)>(running?10:s.r)
   if(outside||s.covered||(!mode&&a.phase==='talk'&&s.solid))reset()
   else{
    a.elapsed+=dt
    if(s.id==='goal'&&a.phase==='ready')a.aim=aim(a.elapsed)
    if(!mode&&!['talk','done'].includes(a.phase)){
     let ready=!!carnival[s.id]&&a.elapsed>(s.id==='cache'?1.25:.68)
     if(s.id==='fish'){
      if(a.phase==='ready'&&a.elapsed>1.7){change('bite');speak(s.line)}
      else if(a.phase==='bite'&&a.elapsed>4){change('ready');a.early=false}
      else if(a.phase==='catch'&&a.elapsed>.86)ready=true
     }
     if(s.id==='rabbit'&&a.elapsed>1.58)ready=true
     if(s.id==='sprout'&&a.phase==='water'&&a.elapsed>1.48)ready=true
     if(s.id==='goal'&&a.phase==='kick'&&a.elapsed>1.48){
      if(Math.abs(a.shot)>2.65)change('ready')
      else ready=true
     }
     if(running){
      a.progress=Math.min(5,distance(a.origin,data))
      if(a.progress>=5){
       a.target={...s,x:data.x,z:data.z-2.1,source:s}
       ready=true
      }
     }
     if(ready){change('talk');reached=a.target||s}
    }
   }
  }
  for(const s of spots){
   s.root.visible=!s.covered&&distance(s,data)<46
   if(s.root.visible)s.draw(time,active?.s===s?active:null,data.outings?.[s.id]||{},data)
  }
  return reached
 }
 function answer({round,step},choice,record){
  const a=active
  if(!a)return
  if(!step){a.first=choice;a.elapsed=0;return}
  a.choice=choice
  change('done')
  if(carnival[a.s.id])Object.assign(record,customOrder(a))
  if(a.s.id==='rabbit'){
   if(round===0){record.food=a.first;record.friends=count[choice]}
   if(round===2){record.name=a.first;record.bed=choice}
  }
  if(a.s.id==='kite'){
   if(round===0)record.tail=choice
   if(round===1)record.height=choice
   if(round===2)record.turn=a.first
  }
  if(a.s.id==='sprout'){
   if(round===0){record.fruit=a.first;record.size=count[choice]}
   if(round===2)record.fruit=choice
  }
  if(a.s.id==='goal')record.direction=round===1?choice:a.direction
 }
 return {spots,reset,tick,press,answer,cue,nearby,
  get active(){return active},
  get playing(){return active&&!['talk','done'].includes(active.phase)?active.s:null},
  destination(id){return spots.find(s=>s.id===id)}
 }
}

