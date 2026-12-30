import {storage,rememberSlot,reportStorage} from './storage'
import {soundtrack,musicLevel} from './music'
import {tutorial} from './tutorial'
import {selected as chosenCourse,gradeName,describe,setupPicker,exercise,courseId,unitName,upgradeCourse,dialogueMatch,fieldMatch,markWord,progressText,speakingLevel} from './library'
import {gradedLine,meetsLevel,answerFrame} from './speaking'
import {firstPersonHands} from './hands'
import {structures,parts,isOutdoor,isLine,isFloor,briefs,progress} from './blueprints'
import {keepsakes,neighbors,questions,reply,roleFor,makeNeighbors} from './neighbors'
import {village} from './village'
import {makeTrails} from './trails'
import {meadow} from './meadow'
import {outings,outingRound,fieldExercise,fieldJournal} from './outings'
import {tales,ending,storyJournal} from './tales'
import {wind} from './brush'
import {deck} from './layout'
import {limit,waterBlocked,wet,elevation,region,clearings} from './layout'
import * as T from 'three'
import {paintAtlas} from './atlas'
import {traveller,studio,jogRate} from './travellers'
import {catalogue,portraitOf,castPortraits,nestPreview} from './illustration'
import {glowLamp} from './scenery'
import {group,box,ball,batch,clear,actor,shadow,fairy,birdhouse,bird,furniture,sizes,names,pi,C,S} from './art'
import {room,plan,right,depth,wing,stairX,landing,doorZ,windowX,deskZ} from './home'
import {valley,blocks,anchors,places} from './world'
import {icon,icons} from './icons'
import {pathTo} from './route'
import {makeDelivery} from './delivery'
import {narrate,silence,manualSubtitle} from './narration'
import {microphone,abortMic,localVoice} from './speech'
const $=s=>document.getElementById(s),canvas=$('world'),hud=$('hud'),panel=$('panel'),editor=$('editor'),clamp=(n,l,h)=>Math.min(h,Math.max(l,n))
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.065,190)
const sun=new T.DirectionalLight(0xffedcf,2.05),fill=new T.HemisphereLight(0xfff9ff,0xffdbc8,1.67)
function light(scene,sun,fill){
 scene.add(sun,fill,sun.target);sun.position.set(-9,16,8)
}
light(scene,sun,fill)
const rim=new T.DirectionalLight(0xffefbe,1.09)
rim.position.set(6,3,-9);scene.add(rim)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.1,far:66});sun.shadow.normalBias=.026;sun.shadow.bias=-.00022
const fog=new T.FogExp2(0xa6d7fc,.018)
const outside=group(scene),inside=group(scene),world=valley(outside)
let builtBlocks=[],landmarks=[]
const cameraBlocks=blocks.filter(a=>a[2]>3&&a[3]>3)
let updateRoom,roomKey='',path=[],arrival=null
const expanded=(floor=data.f)=>floor===1&&data.expanded
const cast={girl:traveller('girl'),boy:traveller('boy')}
const renderHands=firstPersonHands(cast)
let player=cast.girl
scene.add(player.root)
const ben=actor(scene,true),spark=fairy(scene),feet=shadow(scene,0,0,1.34),paw=shadow(scene,0,0,1.58)
makeNeighbors(outside)
const showKeepsakes=keepsakes(outside)
const faces=castPortraits(renderer,cast.girl,ben,spark,cast.boy,neighbors)
const introGuide=tutorial($('tutorial'),faces.fairy)
const residents={benny:{root:ben.root,name:'Benny',job:'木匠',color:'#87502d',paper:'#ffdb93'},fairy:{root:spark.f,name:'小乐',job:'星灯精灵',color:'#167e74',paper:'#b1f1dd'},...neighbors}
const range=2.8
let partner='',partnerFloor=-1,pendingDelivery=null
function nearby(id){
 const npc=residents[id]
 if(!npc)return false
 if(id==='fairy')return !data.f&&closeTo(-94,-37)<=range&&closeTo(npc.root.position.x,npc.root.position.z)<=range
 if(id==='benny'){if(!ben.root.visible||delivery.active)return false}
 else if(data.f||!npc.root.visible)return false
 const {x,z}=npc.root.position
 return closeTo(x,z)<=range
}
function nearest(){return Object.keys(residents).find(nearby)}
function stillHere(){
 if(mode!=='talk')return false
 if(data.f===partnerFloor&&(isField(task)?wild.touch(outing?.spot,data):nearby(partner)))return true
 closeAll(true)
 return false
}
const heroOf=rec=>rec.hero==='boy'?'boy':'girl'
function dress(){
 const next=cast[heroOf(data)]
 if(player===next)return
 next.root.rotation.copy(player.root.rotation);next.root.position.copy(player.root.position)
 scene.remove(player.root);player=next;scene.add(player.root)
}
const delivery=makeDelivery(scene,ben)
const homeBird=birdhouse(outside),robin=bird(outside),carry=birdhouse(ben.body,true);carry.scale.setScalar(.57);carry.position.set(0,.735,.518)
batch(homeBird);batch(carry)
const daily=village(outside,residents,ben,spark,carry)
const trails=makeTrails(outside,line=>readAloud(['fairy',line]))
const wild=meadow(outside)
function fieldSpot(){
 return trails.playing||wild.nearby(data)||trails.nearby(data)
}
function travelTrail(id){
 const spot=trails.destination(id)
 if(!spot)return go(0,...[...places,...clearings][outings[id].site].slice(1,3))
 if(spot.covered)return toast('活动场地被作品挡住了，请先移开附近的物品。')
 go(0,...spot.start)
 faceTrail(spot);save()
}
function faceTrail(s){
 heading=s.yaw;player.root.rotation.y=heading+pi
 eyePitch=({fish:.31,rabbit:.33,kite:-.15,sprout:.23,goal:.14,sundae:.02,robot:.1,cache:.31})[s.id]
 pitch=s.id==='kite'?.04:s.id==='fish'?.32:.24
}
let outing=null,invitation=null
const isField=key=>key==='nature'||key==='natureDone'||key==='fieldWord'
function resetField(){
 trails.reset();wild.reset();outing=invitation=null
 $('fieldCue').hidden=true
}
function updateVillage(reset=false){
 const objects=data.items.filter(o=>!o.f&&!isFloor(o.id)).map(collider)
 if(reset)resetField()
 wild.layout(objects)
 for(const s of trails.spots){
  const [x,z,w,h]=s.area
  s.covered=objects.some(([a,b,u,v])=>Math.abs(x-a)<(w+u)/2&&Math.abs(z-b)<(h+v)/2)
 }
 daily.refresh(data,[...blocks,...objects],reset)
}
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const picker=studio(cast,quiet)
let chatLift=0,eyePitch=.035,sceneryTime=0,armLength=0,roomPan=0
const stuff=group(scene),ghost=group(scene),keys={},clock=new T.Clock(),v=new T.Vector3()
const hotIds=[-1,11,0,7,2,-2],nickname=['向日葵','小松果','白云朵']
const welcome=$('welcome')
// Persist a stable name, independent of the order of the postcards.
const starts=[
 ['garden',0,'找 Benny 聊天'],['station',5,'查看小镇地图'],['farm',3,'收集小南瓜'],['forest',4,'去看星灯'],
 ['apple',1,'摘一颗红苹果'],['plaza',6,'寻找钟楼章'],['door',2,'推开家门'],['home',null,'布置自己的家']
].map(([id,index,hint])=>{
 const [name,x,z]=index===null?['木屋一楼',0,2.55]:places[index]
 return {id,name:id==='door'?'木屋门前':name,hint,x,z,f:index===null?1:0}
})
const startById=id=>starts.find(s=>s.id===id)
let atTitle=true,frameId=0
let slot=Number(storage.getItem('wv-slot'))||0,data,mode='',task='',msg='',help=0,heading=0,pitch=.18,zoom=5.5,vy=0,jump=0,t=0,walk=0,selected=0,history=[],drag,padX=0,padY=0,timer,inputToken=0,said='',recording=false,working=false,blink=0,preview=null,near='',lastNear='',tour=0,entering=0,undoBird=false,bench=null,roomBefore
const dist=(a,b,x,z)=>Math.hypot(a-x,b-z),closeTo=(x,z)=>dist(data.x,data.z,x,z),storeKey=()=>'wonder-valley-1-'+slot
function toast(txt,ms=2650){$('toast').hidden=false;$('toast').textContent=txt;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,ms)}
const music=soundtrack(()=>data,()=>toast('背景音乐无法播放，请检查浏览器音频支持。'))
function newSave(){return {ver:1,x:0,z:7,f:0,yaw:0,items:[],q:{place:'',done:false,paused:false,r:0},log:[],sound:true,slow:false,subtitle:true,mic:false,visited:false,visitUntil:0,seat:null,light:0,goal:'',first:null,stars:[],opens:0,mem:[]}}
// Bind a revision only when loading the active profile. Previewing another
// slot must never approve overwriting a newer save from a second tab.
let loadedSave=null,writeFailed=false
const conflictPanel=$('saveConflict')
conflictPanel.oncancel=e=>e.preventDefault()
conflictPanel.querySelector('button').onclick=()=>location.reload()
function staleSave(){
 resetKeys();stopAudio()
 if(!conflictPanel.open)conflictPanel.showModal()
 return false
}
window.addEventListener('storage',e=>{
 if((e.key===storeKey()||e.key===null)&&!atTitle&&storage.getItem(storeKey())!==loadedSave)staleSave()
})
function save(clearBackup=false){
 if(conflictPanel.open)return false
 try{
  data.yaw=heading
  const key=storeKey(),s=JSON.stringify(data),old=storage.getItem(key)
  if(old!==loadedSave)return staleSave()
  if(old!==s){
   storage.setItem(key,s)
   loadedSave=s
   if(old&&!clearBackup){
    try{if(validSave(JSON.parse(old)))storage.setItem(key+'.bak',old)}catch{}
   }
  }
  if(clearBackup)storage.removeItem(key+'.bak')
  if(writeFailed){reportStorage('');writeFailed=false}
  return true
 }catch{
  writeFailed=true
  reportStorage('存档未写入，请先不要关闭页面。检查浏览器存储空间后，在设置中重试保存。')
  return false
 }
}
function validSave(rec){
 return rec?.ver===1&&[0,1,2].includes(rec.f)&&[rec.x,rec.z,rec.yaw].every(Number.isFinite)&&Array.isArray(rec.stars)&&Array.isArray(rec.log)&&
 ['','tree','fence'].includes(rec.q?.place)&&(!rec.q.done||rec.q.place&&!rec.q.paused)&&
 Array.isArray(rec.items)&&rec.items.every(o=>o&&Number.isInteger(o.id)&&!!sizes[o.id]&&[o.x,o.z,o.r].every(Number.isFinite)&&typeof o.key==='string'&&/^[a-z0-9]+$/.test(o.key))
}
function readSlot(index,active=false){
 const key='wonder-valley-1-'+index
 const raw=storage.getItem(key)
 if(active)loadedSave=raw
 for(const suffix of ['', '.bak']){
  try{
   const rec=JSON.parse(suffix?storage.getItem(key+suffix):raw)
   if(!validSave(rec))continue
   if(active&&suffix)toast('已恢复上一次可用的存档')
   if(rec.course)rec.course=upgradeCourse(rec)
   return rec
  }catch{}
 }
 return newSave()
}
let runBlend=0,stride=0
function load(choice){
 runBlend=stride=storyBlend=0
 armLength=roomPan=vy=jump=walk=0;eyePitch=.035;pitch=.18;zoom=5.5
 data=readSlot(slot,true);music.settings();restoreVisit();updateVillage(true);history=[];undoBird=false;bench=null
 if(choice){
  if(choice.pin)data.fixedStart=choice.id
  else delete data.fixedStart
 }
 const start=startById(choice?choice.id:data.fixedStart) || (!data.opens&&starts[0])
 if(start){
  data.f=start.f;data.yaw=0
  ;[data.x,data.z]=safe(start.x,start.z,start.f)
 }
 if(!free(data.x,data.z,data.f))[data.x,data.z]=safe(data.x,data.z,data.f)
 data.opens++;heading=data.yaw;dress()
 player.root.rotation.y=!data.f&&closeTo(0,7)<.1?pi-.24:heading+pi
 rememberSlot(slot);refresh();save()
}
function frames(o){let [w,d]=sizes[o.id];return o.r%2?[d,w]:[w,d]}
function hit(x,z,[a,b,w,d],r=.263){return Math.abs(x-a)<w*.5+r&&Math.abs(z-b)<d*.5+r}
function collider(o){return [o.x,o.z,...frames(o)]}
function free(x,z,f=data.f,items=data.items){
 if(f){
  const {left,solids}=plan(expanded(f))
  if(x>right-.56||x<left+.56||z>depth/2-.35||z< -depth/2+.82||solids.some(b=>hit(x,z,b)))return false
 }
 else if(Math.abs(x)>limit||Math.abs(z)>limit||waterBlocked(x,z)||(!data.visitUntil&&dist(x,z,ben.root.position.x,ben.root.position.z)<.65)||Object.values(neighbors).some(({root})=>dist(x,z,root.position.x,root.position.z)<.63)||trails.spots.some(s=>s.solid&&!s.covered&&hit(x,z,s.solid))||blocks.some(a=>hit(x,z,a))||data.q.done&&hit(x,z,[...anchors[data.q.place],.42,.42]))return false
 return !items.some(o=>o.f===f&&!isFloor(o.id)&&hit(x,z,collider(o)))
}
function safe(x,z,f){
 if(free(x,z,f))return [x,z]
 for(let r=.4;r<34;r+=.4)for(let a=0;a<pi*2;a+=.37)if(free(x+C(a)*r,z+S(a)*r,f))return [x+C(a)*r,z+S(a)*r]
 return f?[0,doorZ]:[0,7]
}
function go(f,x,z){
 walk=runBlend=stride=storyBlend=0
 armLength=roomPan=0
 closeAll();resetField();data.f=f;[data.x,data.z]=safe(x,z,f);heading=0;eyePitch=.035;pitch=.159;vy=jump=0;player.root.rotation.y=pi;refresh();save()
}
function refresh(hideKey=null){
 delivery.cancel()
 showKeepsakes(data)
 const {f,q}=data
 const roomId=[f,!!expanded(),f===2?data.goal:''].join(':')
 if(f&&roomKey!==roomId){
  clear(inside);updateRoom=room(inside,expanded(),f===2,data.goal);roomKey=roomId
 }
 inside.visible=!!f;outside.visible=!f
 $('viewHint').hidden=!!f
 updateVillage()
 scene.background=null;scene.fog=f?null:fog
 clear(stuff)
 builtBlocks=[];landmarks=[]
 const solids=group(stuff)
 for(const o of data.items)if(o.f===f&&o.key!==hideKey){
  const obj=furniture(solids,o.id)
  const base=f?0:elevation(o.x,o.z)
  obj.position.set(o.x,base,o.z);obj.rotation.y=o.r*pi/2
  if(structures.includes(o.id))landmarks.push(o)
  if(structures.includes(o.id)||[11,21].includes(o.id))builtBlocks.push(collider(o))
  if(o.id===2||o.id===14||o.id===15)glowLamp(group(stuff,0,base),o.x,o.z,o.id===14)
  if(o.id<10&&o.id!==8){
   const [w,d]=frames(o)
   shadow(stuff,o.x,o.z,w*1.69,d*1.62).position.y+=base
  }
 }
 batch(solids)
 homeBird.visible=robin.visible=q.done
 if(q.place){let [x,z]=anchors[q.place];homeBird.position.set(x,0,z);homeBird.rotation.y=q.r*pi/2;robin.position.set(x,1.978,z)}
 world.beacon.visible=!data.light
 placeBenny();markHot()
}
// A visit has one location. The journal keeps the memory after the guest leaves.
const visitDuration=180000, seatedDuration=60000
function validChair(){
 return data.items.find(o=>o.key===data.seat&&o.id===0&&o.f===1)
}
function restoreVisit(){
 // Old saves used one permanent flag for both an invitation and a stay.
 if(data.visit){
  data.visited=true
  if(data.visitUntil==null&&(data.f||validChair()))data.visitUntil=Date.now()+seatedDuration
 }
 delete data.visit
 const now=Date.now()
 if(!Number.isFinite(data.visitUntil)||data.visitUntil<=now||data.visitUntil>now+visitDuration)data.visitUntil=0
 if(!data.visitUntil||!validChair())data.seat=null
}
function placeBenny(){
 const visiting=!!data.visitUntil
 path=[];arrival=null;bench=null
 ben.root.visible=paw.visible=data.f===(visiting?1:0)
 carry.visible=ben.root.visible&&!visiting&&!data.q.done
 if(!ben.root.visible)return
 if(visiting){
  bench=validChair()||null
  if(bench){
   ben.root.position.set(bench.x,.018,bench.z)
   ben.root.rotation.y=bench.r*pi/2
  }else{
   const [x,z]=safe(-1.65,2.6,1)
   ben.root.position.set(x,0,z)
  }
 }
 paw.position.set(ben.root.position.x,.022,ben.root.position.z)
}
function finishVisit(){
 data.visitUntil=0;data.seat=null;daily.restart('benny')
 for(const entry of history)entry.seat=null
 if(delivery.active)refresh()
 else placeBenny()
 save()
 toast('Benny 已经回到溪湾庭院。')
}
function markHot(){[...$('hot').children].forEach((b,i)=>b.classList.toggle('active',selected===i))}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight,false)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
function context(){
 let {x,z,f,q}=data
 if(f){
  if(closeTo(stairX,1.72)<1.96)return [f===1?'上楼':'下楼','stairs']
  if(z>doorZ-1&&Math.abs(x)<1.47)return [f===1?'走出木屋':'回到一楼','exit']
  if(nearby('benny'))return ['和 Benny 聊聊','talk']
 }else{
  if(closeTo(8,-27.61)<2.01)return ['进入木屋','enter']
  if(nearby('fairy'))return [data.light?'查看星灯':'挑一盏星灯','light']
  if(q.done&&closeTo(...anchors[q.place])<1.82)return ['看望小鸟','watchBird']
  if(nearby('benny'))return ['和 Benny 聊聊','talk']
  if(trails.playing)return [trails.cue()[2]||'等待中','explore']
  const spot=fieldSpot()
  if(spot)return [invitation===spot?'回答小乐':spot.action,'explore']
  if(closeTo(34,92)<3)return ['车站导览','map']
 }
 const person=nearest()
 if(person)return ['和 '+residents[person].name+' 聊聊','talk']
 let o=data.items.filter(o=>o.f===f&&(structures.includes(o.id)?hit(data.x,data.z,collider(o),1.1):closeTo(o.x,o.z)<1.9)).sort((a,b)=>closeTo(a.x,a.z)-closeTo(b.x,b.z))[0]
 if(o)return ['查看'+names[o.id],'item:'+o.key]
 return ['','']
}
function fieldPrompt(id){
 const round=outingRound(data,id)
 return gradedLine(speakingLevel(data),outings[id].questions[round*2],'nature','fairy',{id,round,step:0})[0]
}
function enterField(spot){
 if(!wild.touch(spot,data))return
 wild.prepare(spot)
 const id=spot.id,round=outingRound(data,id)
 if(data.firstPerson&&(id==='butterfly'||id==='flower')){
  heading=Math.atan2(data.x-spot.x,data.z-spot.z)
  eyePitch=id==='butterfly'?.17:.46
 }
 if(spot.trail)faceTrail(spot)
 outing={id,spot,round,step:0,exercise:fieldExercise(id,round,0,null,trails.active?.direction,speakingLevel(data))}
 invitation=null
 outing.link=fieldMatch(data,outing)
 const card=chosenCourse(data)?.bookId&&!outing.link
 startTalk(card?'fieldWord':'nature','',false,'fairy')
}
function explore(){
 const spot=fieldSpot()
 if(!spot||mode)return
 if(spot.trail){
  if(!trails.playing){
   if(spot.id!=='kite'){
    const [tx,tz]=spot.start
    if(free(tx,tz)){data.x=tx;data.z=tz}
   }
   faceTrail(spot)
  }
  if(trails.playing&&['kite','rabbit'].includes(spot.id))return readAloud(['fairy',spot.line])
  trails.press(spot,data);fieldCue();return
 }
 if(spot.id==='butterfly'&&!spot.source){
  if(!wild.follow(spot,free,data))return toast('蝴蝶飞不出去，试试另一片空地吧。')
  readAloud(['fairy','Follow the butterfly!'])
  return
 }
 if(spot.item&&invitation!==spot){
  if(!data.stars.includes(spot.item)){data.stars.push(spot.item);save()}
  wild.celebrate(spot)
  invitation=spot;fieldCue()
  readAloud(['fairy',fieldPrompt(spot.id)])
  return
 }
 enterField(spot)
}
function fieldCue(){
 const cue=$('fieldCue'),goal=wild.goal
 if(invitation&&!wild.touch(invitation,data)){invitation=null;silence()}
 const prompt=trails.cue()
 if(!goal&&!invitation&&!prompt){cue.hidden=true;return}
 cue.hidden=false
 const update=(key,html)=>{
  if(key===cue.dataset.key)return
  cue.dataset.key=key;cue.innerHTML=html
 }
 if(prompt){
  update(prompt.join('|'),'<b>'+prompt[0]+'</b><small>'+prompt[1]+'</small>')
  cue.dataset.a='explore'
 }else if(goal){
  const bearing=Math.atan2(data.x-goal.x,data.z-goal.z)-heading
  const direction=C(bearing)<-.5?'转身':Math.abs(S(bearing))<.23?'向前':S(bearing)>0?'向左':'向右'
  const text=wild.chasing&&closeTo(goal.x,goal.z)<2.8?'等蝴蝶飞过来':direction+'跟上蝴蝶'
  const meters=Math.ceil(closeTo(goal.x,goal.z))
  update(text+meters,'<b>Follow the butterfly!</b><small>'+text+'　'+meters+' 米</small>')
  cue.dataset.a='repeatChase'
 }else{
  const question=fieldPrompt(invitation.id)
  update(question,'<b>'+question+'</b><small>已收集'+invitation.item+' · 点这里回答</small>')
  cue.dataset.a='explore'
 }
}
function buildScale(){
 const ratio=innerWidth/innerHeight
 return preview.scale*(data.f?Math.max(1,1.22/ratio):1)
}
const bubblePosition=new T.Vector3(),storyFocus=new T.Vector3()
let storyBlend=0,storyAngle=0
function storyHint(id){
 const bubble=$('storyHint')
 if(!id||data.f||daily.hint!==id){bubble.hidden=true;return}
 const p=bubblePosition.copy(residents[id].root.position)
 p.y+=id==='fairy'?.85:id==='pippa'?2.49:id==='benny'?2.31:2.09
 p.project(cam)
 const x=(1+p.x)*innerWidth/2,y=(1-p.y)*innerHeight/2
 bubble.hidden=Math.abs(p.z)>1||x<105||x>innerWidth-105||y<110||y>innerHeight-135
 if(bubble.hidden)return
 const text=ending(data,id)?tales[id].again:tales[id].hint
 if(bubble.dataset.text!==text){
  bubble.dataset.who=id;bubble.dataset.text=text
  bubble.innerHTML=icon('book')+text
  bubble.setAttribute('aria-label','听'+residents[id].name+'的故事，'+text)
 }
 bubble.style.left=x+'px';bubble.style.top=y+'px'
}
function render(){
 const dt=Math.min(clock.getDelta(),.07);t+=dt
 if(data.visitUntil&&Date.now()>=data.visitUntil&&!delivery.active){
  // Keep an active conversation intact, but never strand a guest on the seat result.
  if(mode==='talk'&&partner==='benny'&&task==='result'&&!pendingDelivery)closeAll()
  if(mode!=='talk'||partner!=='benny'){
   finishVisit()
   if(mode==='map')atlas()
  }
 }
 if(!quiet.matches)sceneryTime+=dt
 let {f}=data
 const dx=(+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft))+padX,dz=(+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp))+padY
 let sp=Math.hypot(dx,dz),moving=(!mode||mode==='talk'&&document.activeElement.tagName!=='INPUT')&&sp>.1
 const sprint=!!(keys.ShiftLeft||keys.ShiftRight),oldX=data.x,oldZ=data.z
 if(moving){
  let x=dx*C(heading)+dz*S(heading),z=dz*C(heading)-dx*S(heading),m=dt*(sprint?7:3.94)/Math.max(1,sp)
  if(free(data.x+x*m,data.z))data.x+=x*m
  if(free(data.x,data.z+z*m))data.z+=z*m
 const turn=Math.atan2(x,z)-player.root.rotation.y
 player.root.rotation.y+=Math.atan2(S(turn),C(turn))*(1-Math.exp(-dt*19))
 }
 const advancing=oldX!==data.x||oldZ!==data.z
 walk+=(+advancing-walk)*Math.min(1,dt*12)
 runBlend=T.MathUtils.clamp(runBlend+(advancing&&sprint?1:-1)*dt*7,0,1)
 const jog=T.MathUtils.smoothstep(runBlend,0,1)
 stride=(stride+dt*T.MathUtils.lerp(10.8,2*pi*jogRate,jog))%(2*pi)
 vy-=dt*14;jump=Math.max(0,jump+vy*dt);if(!jump)vy=0
 const {x,z}=data
 const groundY=f?0:elevation(x,z)+deck(x,z)
 player.root.position.set(x,groundY,z);feet.position.set(x,groundY+.022,z);player.update(t,walk,jump,mode==='talk'&&task==='done',jog,stride)
 const b=ben.root.position
 if(f&&!bench)ben.root.rotation.y=Math.atan2(x-b.x,z-b.z)
 if(path.length){
  let [tx,tz]=path[0],left=dist(tx,tz,b.x,b.z),step=dt*3.65
  ben.root.rotation.y=Math.atan2(tx-b.x,tz-b.z)
  if(left<=step){b.x=tx;b.z=tz;path.shift()}else {b.x+=(tx-b.x)*step/left;b.z+=(tz-b.z)*step/left}
  if(!path.length&&arrival){bench=arrival;arrival=null;ben.root.rotation.y=bench.r*pi/2}
 }
 if(delivery.tick(dt))refresh()
 if(!f){
  daily.tick(!mode||mode==='talk'?dt:0,data,partner,sceneryTime)
  const reached=trails.tick(dt,data,mode)||wild.tick(dt,data,mode)
  if(reached)enterField(reached)
  const action=trails.active
  if(action?.phase==='kick'&&!data.firstPerson){
   const elapsed=action.elapsed
   const advance=T.MathUtils.smoothstep(elapsed,0,.4)*(1-T.MathUtils.smoothstep(elapsed,.65,1.42))
   player.root.position.z=feet.position.z=T.MathUtils.lerp(z,action.s.z+.76,advance)
   player.root.position.x=feet.position.x=T.MathUtils.lerp(x,action.s.x-.13,advance)
   player.root.rotation.y=pi
   player.update(t,.89*Math.sin(pi*advance),0,false,0,elapsed*14)
   player.kick(elapsed)
  }
 }
 paw.position.set(b.x,b.y+.022,b.z)
 if(mode==='talk'&&stillHere()&&!moving){
  const target=isField(task)?outing.spot:residents[partner].root.position
  const turn=Math.atan2(target.x-x,target.z-z)-player.root.rotation.y
  player.root.rotation.y+=Math.atan2(S(turn),C(turn))*(quiet.matches?1:1-Math.exp(-dt*8))
 }
 ben.update(t+.616,path.length||delivery.active?.84:0,0,mode==='talk'&&partner==='benny'||blink>t,!!bench&&!delivery.active)
 if(!f&&ben.root.visible)daily.bear(partner==='benny')
 if(delivery.active)for(const arm of ben.arms)arm.rotation.x=-2.95
 const offset=(f?-1:1)*Math.min(f?1.12:1.34,cam.aspect*1.34)
 const fairyX=f?clamp(x-C(heading)*offset,plan(expanded()).left+.69,z<1.95?5.99:8.29):x-C(heading)*offset
 spark.f.position.set(fairyX,groundY+(f?1.95:1.35)+S(sceneryTime*3)*.084+jump*.4,z+S(heading)*offset+(f?-.26:.495))
 spark.f.rotation.y=heading+.39*S(sceneryTime*1.3);spark.update(sceneryTime)
 if(!f)daily.fairySpot(x,z,heading)
 wind.value=world.breeze.value=sceneryTime
 world.fan.rotation.z=.37+sceneryTime*.356;world.waves.position.x=S(sceneryTime*1.41)*.058
 if(robin.visible)robin.userData.animate(sceneryTime)
 const edit=mode==='build',extending=mode==='extend'
 if(f)updateRoom(edit||extending,sceneryTime)
 world.lighting(sceneryTime,x,z,f,world.sky,sun,fill,rim,fog,world.beacon)
 let fov=52
 const trailView=isField(task)&&outing.spot.trail
 const fieldView=trailView||isField(task)&&['flower','butterfly'].includes(outing.id)
 const telling=mode==='talk'&&(task.startsWith('tale')||fieldView)&&!f&&!data.firstPerson
 if(telling){
  const pos=fieldView?outing.spot:residents[partner].root.position
  storyFocus.set(pos.x,0,pos.z)
  if(trailView&&outing.id==='goal')storyFocus.z-=2.9
  if(!storyBlend){
   const across=Math.atan2(pos.x-x,pos.z-z)-heading
   // Look slightly over the hero's shoulder so the resident's face is visible.
   const turn=Math.atan2(Math.abs(S(across)),C(across))-pi/2-.39
   storyAngle=trailView?(outing.id==='goal'?.29:outing.id==='cache'?.845:.59):fieldView?clamp(turn,-.65,.65)*Math.sign(S(across)||1):clamp(turn,-1.22,1.22)*Math.sign(S(across)||1)
  }
 }
 storyBlend+=((+telling)-storyBlend)*(quiet.matches?1:1-Math.exp(-dt*7))
 if(storyBlend<.001||f||edit||extending||data.firstPerson||dist(x,z,storyFocus.x,storyFocus.z)>(trailView?7:3.5))storyBlend=0
 const shift=mode!=='talk'||data.firstPerson&&!f?0:f?innerHeight*.09:telling?innerHeight*.132:partner==='benny'?0:Math.min(146,innerHeight*.166)
 chatLift+=(shift-chatLift)*(quiet.matches?1:1-Math.exp(-dt*8))
 if(Math.abs(shift-chatLift)<.5)chatLift=shift
 if(!edit&&!extending&&chatLift>0)cam.setViewOffset(innerWidth,innerHeight,0,chatLift,innerWidth,innerHeight)
 else if(edit!==!!cam.view?.enabled || edit&&(cam.view.width!==innerWidth||cam.view.height!==innerHeight||cam.view.offsetY!==innerHeight*(innerWidth/innerHeight<.8?-.046:.034))){
  if(edit)cam.setViewOffset(innerWidth,innerHeight,innerWidth>690?-Math.min(106,innerWidth*.089):0,innerHeight*(innerWidth/innerHeight<.8?-.046:.034),innerWidth,innerHeight)
  else cam.clearViewOffset()
 }
 const eye=!f&&data.firstPerson&&!edit
 player.root.visible=feet.visible=spark.f.visible=!edit&&!extending&&!eye
 if(!f&&eye&&closeTo(-94,-37)<3)spark.f.visible=true
 if(edit){
  const scale=buildScale(),base=f?0:elevation(preview.cx,preview.cz)
  cam.position.set(preview.cx,scale+base,preview.cz+scale*(f?.285:.528));cam.lookAt(preview.cx,base,preview.cz)
 }else if(extending){
  const scale=Math.max(19,cam.aspect>1.27?38/cam.aspect:25/cam.aspect)
  const cx=cam.aspect>1.27?2:-2,cz=cam.aspect>1.27?0:scale*.135
  cam.position.set(cx,scale,cz+scale*.26);cam.lookAt(cx,0,cz)
 }else if(f){
  const {left}=plan(expanded())
  const align=ben.root.visible&&b.z>z?1-T.MathUtils.smoothstep(Math.abs(b.x-x),.32,1.54):0
  const target=align*(x>0?-2.36:2.36)
  roomPan+=(target-roomPan)*(quiet.matches?1:1-Math.exp(-dt*5))
  const arm=clamp(zoom+1.29,4.1,8.72)
  const side=clamp(x*.79+roomPan,left+1.56,right-1.56)
  const cameraY=clamp(1.11+arm*.415+Math.abs(roomPan)*.197,3.03,4.85)
  cam.position.set(side,cameraY,z+arm)
  cam.lookAt(x*.956,1.14,z-1.44)
 }else if(eye){
  fov=cam.aspect<1?80:70
  if(trailView&&outing.id==='cache'&&cam.aspect<1.3){
   // Keep all three locks inside the horizontal field of view on narrow screens.
   fov=Math.max(fov,Math.min(135,2*Math.atan(.93/cam.aspect)*180/pi))
  }
  const y=groundY+1.5+jump
  cam.position.set(x,y,z)
  cam.lookAt(x-S(heading)*C(eyePitch),y-S(eyePitch),z-C(heading)*C(eyePitch))
 }else{
  const narrow=clamp((1.22-cam.aspect)*1.32,0,1)
  const reveal=(a,b,r=4)=>T.MathUtils.smoothstep(1-closeTo(a,b)/r,0,1)*clamp(C(heading)*2-1,0,1)
  const tower=reveal(-12,-95,6),mill=reveal(87,-33.1,6),grove=reveal(-94,-37),station=reveal(34,92),door=reveal(8,-26.4,3)
  const orchard=reveal(-30,2,2.85)
  // Frame the tallest facade in front of the player without turning the camera.
  let facade=0
  for(const o of landmarks){
   const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz)
   if(d>19)continue
   const [w,h]=frames(o)
   const gap=Math.hypot(Math.max(0,Math.abs(dx)-w/2),Math.max(0,Math.abs(dz)-h/2))
   const facing=(dx*S(heading)+dz*C(heading))/Math.max(.1,d)
   const amount=T.MathUtils.smoothstep(facing,.46,.97)*(1-T.MathUtils.smoothstep(gap,2,12))
   facade=Math.max(facade,amount*({16:1.32,17:1.05,18:2.68,19:4.16,20:5.2,23:2.83}[o.id]))
  }
  const rise=Math.max(facade,tower*4.95+mill*2.68+grove*.83+station*.65+door*1.35+orchard*.48)
  fov+=Math.max(facade*1.33,30*tower+4*mill)
  let tilt=clamp(pitch-.092*tower-.049*mill-.07*grove+.038*station,-.24,1.065)
  let h=zoom*(1+narrow*.56)+rise*2.29-tower*6.98+mill*.24+station*.56
  // Ease out of the courtyard two-shot as the player leaves the conversation.
  const frame=clamp((4.1-closeTo(0,7))*.45,0,1)*clamp(C(heading)*3-2,0,1)
  let angle=heading+(.11-.34*narrow)*frame+.034*tower-.356*mill+.22*station+.37*orchard
  const side=Math.min(1.04-narrow*.47,h*.27)*frame+(.61-.54*narrow)*mill-1.02*station+.34*grove-.32*orchard
  const activity=!mode&&(trails.playing||trails.nearby(data))
  if(activity){
   const offset=activity.id==='goal'?.43:activity.id==='fish'?.29:activity.solid?.38:0
   const facing=T.MathUtils.smoothstep(C(heading-activity.yaw),.76,.99)
   angle+=offset*facing*(1-T.MathUtils.smoothstep(closeTo(...activity.start),.45,2.25))
  }
  let tx=x+C(angle)*side,tz=z-S(angle)*side,ty=groundY+1.32+jump*.487+rise
  // Ease from the landmark view to both speakers without changing player heading.
  if(storyBlend){
   const mix=(a,b)=>T.MathUtils.lerp(a,b,storyBlend)
   tx=mix(tx,(x+storyFocus.x)/2);tz=mix(tz,(z+storyFocus.z)/2)
   const framing=trailView?({fish:[.84,5.8],rabbit:[.83,5.12],sprout:[1.16,5.95],kite:[2.15,7.7],goal:[1.05,7.56],sundae:[1.36,5.22],robot:[1.18,5.12],cache:[.9,5.72]})[outing.id]:null
   ty=mix(ty,groundY+(framing?framing[0]:fieldView?.88:1.14))
   angle=mix(angle,heading+storyAngle);tilt=mix(tilt,trailView&&outing.id==='kite'?.04:fieldView?.32:.162)
   fov=mix(fov,48);h=mix(h,(framing?framing[1]:5.38)*Math.max(1,1.06/cam.aspect))
  }
  // Test the actual framed ray. Retract immediately and release gradually past a corner.
  for(let i=.55;i<h;i+=.22){
   const rx=tx+S(angle)*i*C(tilt),rz=tz+C(angle)*i*C(tilt)
   if(elevation(rx,rz)+deck(rx,rz)+.25>ty+i*S(tilt)||cameraBlocks.some(a=>hit(rx,rz,a,.18))||builtBlocks.some(a=>hit(rx,rz,a,.14))){h=i;break}
  }
  armLength=!armLength||quiet.matches?h:Math.min(h,armLength+(h-armLength)*(1-Math.exp(-dt*10)))
  h=armLength
  cam.position.set(tx+S(angle)*h*C(tilt),ty+h*S(tilt),tz+C(angle)*h*C(tilt))
  cam.lookAt(tx,ty,tz)
  if(carry.visible)ben.head.rotation.y+=.205*frame
 }
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 world.sky.position.copy(cam.position)

 const focus=edit?[preview.cx,preview.cz]:[x,z]
 const level=f?0:elevation(...focus)
 sun.position.set(focus[0]-12,level+15,focus[1]+7);sun.target.position.set(focus[0],level,focus[1])
 if(panel.hidden||!panel.matches('.profile,.heroes')){
  renderer.render(scene,cam)
  if(eye&&!mode)renderHands(renderer,heroOf(data),cam.aspect,stride,walk,jog,jump)
 }
 let person
 if(!mode){
  fieldCue()
  const [str,a]=context();near=a
  person=nearest()
  const state=str+'|'+person
  storyHint(person)
  if(lastNear!==state){
   const contextual=str&&a!=='talk'&&a!=='light'
   $('prompt').innerHTML=contextual?'<kbd>E</kbd>'+str:''
   $('talkBtn').hidden=!person
   $('actions').querySelector('[data-a="helpTalk"]').hidden=!person||!!contextual
   if(person){
    const name=residents[person].name
    $('talkBtn').innerHTML='<kbd>'+(contextual?'V':'E')+'</kbd>和 '+name+' 说话'
    $('talkBtn').title='和 '+name+' 说话 · V'
   }
   lastNear=state
  }
  if(t>tour){
   tour=t+.117
   hud.classList.toggle('roaming',!f&&!str)
   $('chapter').textContent=f?'室内布置':!data.q.done&&nearby('benny')?'木匠委托':'自由探索'
   $('supply').textContent=data.q.done?'背包':'专料　'+(data.q.place?4:0)+' / 4'
   const site=!f&&(trails.playing||trails.nearby(data))
   $('where').textContent=site?outings[site.id].place:f?('溪湾木屋 · '+(f===1?'一楼':'二楼')):region(x,z)
  }
 }
 if(introGuide.active)introGuide.update({
  mode,task,person:residents[person]?.name,action:near,indoors:!!data.f,
  walked:Math.hypot(data.x-oldX,data.z-oldZ),canAnswer:!!lines[task],busy:recording||working||!!said
 })
 frameId=requestAnimationFrame(render)
}
function savedPlace(rec){
 if(!rec.opens)return '新的旅程'
 if(rec.f)return '木屋'+floorName(rec.f)
 return region(rec.x,rec.z)
}
function showTitle(){
 introGuide.stop()
 cancelAnimationFrame(frameId)
 atTitle=true;resumeTask='';$('toast').hidden=true
 if(!nickname[slot])slot=0
 data=readSlot(slot,true);heading=data.yaw
 closeAll()
}
let readCourse,lesson,answerDraft=''
function chooseCourse(){
 openCard('course','学习词库',
  '<div class="library-stats"></div>'+
  '<div class="course-fields">'+[['edition','教材版本'],['term','年级与册次'],['unit','学习单元']].map(([id,name])=>
   '<label>'+name+'<select id="'+id+'"></select></label>').join('')+'</div>'+
  '<div class="sample" aria-live="polite"><b></b><span lang="en"></span><small></small></div>'+
  '<p>在伙伴对话中点「教材练习」，或按 M 选「探索口语」。两处共用这份词库。</p>'+
  row(chosenCourse(data)?btn('stopCourse','暂停词库','flat'):'',btn('close','取消'),btn('saveCourse','应用到游戏','good')))
 readCourse=setupPicker(panel,data)
}
function titleButtons(){
 mode='title';hud.hidden=true;welcome.hidden=false;welcome.inert=false
 const fixed=startById(data.fixedStart)
 $('play').querySelector('strong').textContent=data.opens?'继续旅程':'开始旅程'
 const course=chosenCourse(data)
 $('course').title=course?describe(course):'学习词库 · 选择教材与年级'
 $('course').setAttribute('aria-label','选择教材与年级'+(course?' · '+describe(course):''))
 $('course').querySelector('span').textContent=course?'教材 · '+gradeName(course):'学习词库'
 $('player-icon').innerHTML=faces[heroOf(data)]
 $('save-place').innerHTML=faces[heroOf(data)]+nickname[slot]+'<i></i>'+(fixed?'固定在'+fixed.name:data.opens?savedPlace(data):starts[0].name)
}
function chooseStart(){
 if(!atTitle||mode!=='title')return
 const fixed=startById(data.fixedStart)
 const options=starts.map(s=>btn('start-'+s.id,'<span class="view '+s.id+'"></span><strong>'+s.name+'</strong><small>'+s.hint+'</small>','postcard')).join('')
 const resume=data.opens?btn('resume',(fixed?'取消固定，回到':'上次位置 · ')+savedPlace(data)+'　›','resume'):''
 const pin='<label><input type="checkbox" id="pin-start" '+(fixed?'checked':'')+'>每次都从这里出发</label>'
 openCard('starts','从哪里出发？',resume+'<div class="postcards">'+options+'</div><footer>'+pin+btn('depart','','depart')+'</footer>',true)
 selectStart(fixed||starts[0])
 panel.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
}
function selectStart(start){
 for(const el of panel.querySelectorAll('.postcard'))el.setAttribute('aria-pressed',el.dataset.a==='start-'+start.id)
 const depart=panel.querySelector('.depart')
 depart.dataset.place=start.id
 depart.textContent='前往'+start.name+'　›'
}
function play(choice){
 if(!atTitle||mode!==(choice?'starts':'title'))return
 introGuide.firstPlay(()=>nickname.some((_,i)=>readSlot(i).opens>0))
 atTitle=false;welcome.hidden=true
 closeAll();load(choice);clock.start();render()
 if(data.opens>1&&memories().length)toast('Benny 记得 · '+memories()[0],4700)
}
window.addEventListener('resize',resize)
window.addEventListener('pagehide',()=>{if(!atTitle)save();stopAudio()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetKeys();if(!atTitle)save();stopAudio();if(mode==='talk')dialog()}})
let lastSaved=''
setInterval(()=>{if(!mode&&lastSaved!==[data.x,data.z,heading].join()&&save()){lastSaved=[data.x,data.z,heading].join()}},3000)

function btn(a,text,cls='',disabled=false){return '<button type="button" data-a="'+a+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+text+'</button>'}
const row=(...s)=>'<div class="row">'+s.join('')+'</div>',grid=s=>'<div class="grid">'+s.join('')+'</div>',note=s=>'<div class="note">'+s+'</div>'
function stopAudio(){inputToken++;recording=working=false;abortMic();silence();music.microphone(false)}
function resetKeys(){for(let k of Object.keys(keys))delete keys[k];padX=padY=0;$('pad').firstChild.style.transform='';drag=null}
function closeAll(keepWalking=false){
 if(pendingDelivery){
  const {key,route}=pendingDelivery
  pendingDelivery=null
  refresh(key);bench=null;delivery.start(route)
 }
 if(mode==='heroes')picker.close()
 $('pack').open=false
 stopAudio();music.dialogue(false);if(!keepWalking)resetKeys();invitation=null;$('fieldCue').hidden=true;partner='';partnerFloor=-1;resumeTask='';answerDraft='';mode='';task='';msg='';help=0;said='';preview=null
 clear(ghost);stuff.visible=true;panel.hidden=editor.hidden=true;panel.innerHTML=editor.innerHTML='';hud.hidden=false;lastNear='~';tour=0
 if(atTitle)titleButtons()
}
function openCard(name,title,content,wide=false){
 $('toast').hidden=true
 closeAll();mode=name;hud.hidden=true;panel.hidden=false;panel.className='modal '+name
 if(atTitle)welcome.inert=true
 const tab={course:'乐享英语',inventory:'随身物品',map:'旅行地图',settings:'偏好设置',parent:'家长管理',journal:'家长视角',photo:'作品明信片',item:'我的作品',extend:'一楼扩建',confirm:'家长管理',profile:'WONDER VALLEY'}[name]||'乐享奇境'
 panel.innerHTML='<section class="card '+(wide?'wide':'')+'">'+btn('close','×','x')+'<span class="eyebrow">'+tab+'　 /　'+(name==='profile'?'乐享奇境':nickname[slot])+'</span><h2>'+title+'</h2>'+content+'</section>'
 panel.querySelector('.x').setAttribute('aria-label','关闭')
 panel.querySelector('.card').setAttribute('role','dialog')
 panel.querySelector('.card').setAttribute('aria-label',title)
}
const floorName=f=>['户外','一楼','二楼'][f],loc=k=>({tree:'苹果树旁',fence:'栅栏边',left:'左窗',right:'右窗',blue:'蓝色',gold:'金色',read:'阅读室',garden:'花房'})[k]
function planSeat(ch){
 const {x,z}=ben.root.position
 const rest=data.items.filter(o=>o!==ch&&o.key!==data.seat)
 return pathTo([x,z],[ch.x,ch.z],(x,z)=>free(x,z,data.f,rest))
}
function memories(){
 let q=data.q,d=data.items.find(o=>o.key===data.first?.key)
 return [q.done?'你把鸟屋安在了'+loc(q.place)+'，小蓝鸟住进来了。':'',d?'我们第一次把书桌搬到'+floorName(data.first.f)+loc(data.first.side)+'，现在它在'+floorName(d.f)+'。':'',data.visited?'你邀请过 Benny 来家里做客。':'',data.light?'你在林边找到了'+names[data.light]+'。':''].filter(Boolean)
}
function consider(id){
 return data.items.find(o=>o.key===id)
}
const contractFor=id=>briefs.find(b=>b.reward===id)
const jobFor=who=>briefs.find(b=>b.who===who)
const locked=id=>!!contractFor(id)&&!progress(data,contractFor(id)).done
const allowed=()=>names.map((_,id)=>id).filter(i=>i<10||i===data.light||!data.f&&isOutdoor(i)&&!locked(i))
const itemLimit=360
function orderText(b){
 const state=progress(data,b)
 return state.ready?'已完成，找 '+neighbors[b.who].name+' 领图纸':names[b.request]+' '+state.count+' / '+b.qty
}
function awardInfo(b){
 const n=neighbors[b.who],state=progress(data,b)
 const title=names[b.reward]+'图纸'
 const instructions=state.ready?'回去向 '+n.name+' 交付委托。':(state.started?'已接委托 · ':'先和 '+n.name+' 用英语'+b.topic+'。')+'在户外新建 '+b.qty+' 段'+names[b.request]+'。'
 return '<div class="work-info">'+faces[b.who]+'<div><b>'+title+' · '+b.title+'</b><div>'+instructions+'</div></div></div>'+
 row(btn('plansBack','返回'),state.started&&!state.ready?btn('pick'+b.request,'去建造 · '+orderText(b),'good'):'',
 btn('meet-'+b.who,places[n.place][0]+' · '+n.name,state.started&&!state.ready?'':'good'))
}
function commissionActions(){
 const b=jobFor(partner)
 if(!b||working||recording||said)return ''
 const state=progress(data,b)
 if(state.done)return ''
 if(!state.started)return task==='result'?'<div class="detail">答应浇水，就能接下菜园护栏委托。</div>':''
 return '<div class="work-slip"><span class="detail">'+names[b.reward]+'图纸 · '+orderText(b)+'</span>'+
 (state.ready?btn('claim','交付委托','good'):btn('pick'+b.request,'去建造'))+'</div>'
}
function overlap(a,b){
 let [w,d]=frames(a),[u,v]=frames(b)
 if(a.f!==b.f||a.key===b.key)return false
 if(!structures.includes(a.id)&&!structures.includes(b.id)&&a.id!==b.id&&(isFloor(a.id)||isFloor(b.id))&&!(a.id===22&&b.id===10||a.id===10&&b.id===22))return false
 return Math.abs(a.x-b.x)<(w+u)/2-.021&&Math.abs(a.z-b.z)<(d+v)/2-.021
}
function blocked(o,extra=0){
 let {x,z,f,id}=o,[w,d]=frames(o)
 if(locked(id))return '先完成伙伴委托，领取图纸'
 if(f&&isOutdoor(id))return '请到户外建造'
 const test=(a,b,u,v)=>Math.abs(x-a)<(w+u)*.5-.016&&Math.abs(z-b)<(d+v)*.5-.016
 if(f){
  const {left,solids,keepClear}=plan(expanded(f))
  if(x+w/2>right-.19||x-w/2<left+.19||Math.abs(z)+d/2>depth/2-.22)return '超出房间边界'
  if(keepClear.some(b=>test(...b)))return '请为楼梯和出口留出通道'
  if(solids.some(b=>test(...b)))return '这里有楼梯或固定陈设'
 }else{
  if(Math.abs(x)+w/2>limit||Math.abs(z)+d/2>limit||wet(x,z,.55+w/2+d*.26))return '这里靠近河岸或边界'
  const heights=[-1,1].flatMap(i=>[-1,1].map(j=>elevation(x+i*w/2,z+j*d/2)))
  if(!isFloor(id)&&trails.spots.some(s=>test(...s.area)))return '这里是探索口语活动场地'
  if(structures.includes(id)){
   if([...places,...clearings].some(([,a,b])=>test(a,b,2,2))||Object.values(anchors).some(([a,b])=>test(a,b,1,1)))return '为旅行起点和鸟屋留出空地'
   for(let i=-w/2;i<=w/2;i++)for(let j=-d/2;j<=d/2;j++)heights.push(elevation(x+i,z+j))
  }
  if(Math.max(...heights)-Math.min(...heights)>.24)return '这里坡度太大，试试附近的平地'
  if(Object.values(neighbors).some(({root,place,dx,dz})=>test(root.position.x,root.position.z,1.15,1.15)||test(places[place][1]+dx,places[place][2]+dz,1.15,1.15))
   ||(!data.visitUntil&&test(ben.root.position.x,ben.root.position.z,1,1))||blocks.some(a=>test(...a))||test(1.85,5.1,1,1)||test(-9.23,-94.36,1.38,.55)||test(8,-27.04,1.78,1.45)||test(-94,-37,1.99,1.2)||test(0,7,1.16,1.16))return '这里要留给伙伴或小镇设施'
  if(data.q.done&&test(...anchors[data.q.place],.79,.79))return '这里已经有鸟屋啦'
 }
 if(f===data.f&&!isFloor(id)&&test(data.x,data.z,.54,.54))return '请离自己远一点'
 if(data.items.some(a=>overlap(a,o)))return '和已有物品重叠了'
 if(data.items.length+extra>=itemLimit&&!o.key)return '作品已满，先收起几件吧'
 return ''
}
function commitItems(items){
 let previous=data.items
 history.push({items:previous,seat:data.seat});if(history.length>30)history.shift()
 data.items=items;if(!validChair())data.seat=null
 if(!save()){data.items=previous;data.seat=history.pop().seat;return false}
 refresh();return true
}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6)
function put(o){
 if(blocked(o))return false
 return commitItems([...data.items.filter(a=>a.key!==o.key),{...o,key:o.key||uid()}])
}
function undo(){
 if(undoBird&&data.q.done&&data.lastAction==='bird'){unplace();return}
 if(!history.length){toast('这次还没有可以撤销的建造');return}
 let saved=history.at(-1)
 if(data.q.done&&saved.items.some(o=>!o.f&&hit(...anchors[data.q.place],collider(o),.39))){toast('先移开鸟屋，再撤销这里的改动');return}
 history.pop();data.items=saved.items;data.seat=data.visitUntil?saved.seat:null;[data.x,data.z]=safe(data.x,data.z,data.f);save();refresh()
 if(mode==='build')build(-1);toast('已撤销上次建造')
}
const translucent=new T.MeshLambertMaterial({color:0xbbffe7,opacity:.67,transparent:true,depthWrite:false}),invalid=new T.MeshLambertMaterial({color:0xff7058,opacity:.53,transparent:true,depthWrite:false})
const previewFinish=new WeakMap()
function birdPreview(obj,bad){
 if(bad)return tint(obj,true)
 obj.traverse(m=>{
  if(!m.isMesh)return
  if(!previewFinish.has(m.material)){
   const mat=m.material.clone()
   mat.transparent=true;mat.opacity=.8;mat.emissive.setHex(0x12271a)
   previewFinish.set(m.material,mat)
  }
  m.material=previewFinish.get(m.material);m.castShadow=false
 })
}
function tint(obj,bad=false){obj.traverse(m=>{if(m.isMesh){m.material=bad?invalid:translucent;m.castShadow=false}})}
const snap=x=>Math.round(x*4)/4
function build(id=-1,key=null,opts=null){
 if(delivery.active)refresh()
 if(data.f&&isOutdoor(id))return toast('这类建筑要到户外建造。')
 const info=locked(id)?contractFor(id):null
 if(info)id=-1
 const old=opts||preview
 const tab=data.f?'decor':info?'houses':id===-1?old?.tab||'houses':structures.includes(id)?'houses':parts.includes(id)?'parts':'decor'
 const shelfScroll=old?.tab===tab?editor.querySelector('.shelf .grid')?.scrollLeft||0:0
 closeAll();mode='build';hud.hidden=true;editor.hidden=false
 const f=data.f,cx=old?.cx??(f?plan(expanded()).center:data.x),cz=old?.cz??(f?0:data.z-1.61)
 let orig=consider(key)
 if(id===14||id===15)orig=data.items.find(o=>o.id===id)
 const current=orig?{...orig,f}:{id,x:snap(cx),z:snap(cz),r:0,f}
 if(orig&&orig.f!==f){current.x=snap(cx);current.z=snap(cz)}
 preview={cx:orig&&!f&&orig.f===f?orig.x:cx,cz:orig&&!f&&orig.f===f?orig.z:cz,scale:old?.scale??(f?(expanded()?19.5:18.5):12.4),item:current}
 preview.tab=tab
 preview.info=info
 if(structures.includes(id)){
  const large=id===20,span=large?28:id===17||id===16?16:21
  preview.scale=Math.max(preview.scale,span,span*.62/cam.aspect)
  if(!orig){
   const front=cz-sizes[id][1]/2-1
   current.z=snap(front)
   // Leave a view of the front door when there is space beyond the first obstruction.
   for(let j=1;j<=5&&blocked(current);j++)current.z=snap(front-j)
  }
  if(!orig&&blocked(current)){
   for(let j=1;j<=120;j++){
    current.x=snap(cx+C(j*2.4)*Math.sqrt(j)*1.15)
    current.z=snap(cz+S(j*2.4)*Math.sqrt(j)*1.15)
    if(!blocked(current))break
   }
  }
  preview.cx=current.x;preview.cz=current.z
 }else if(!orig&&id>=0&&blocked(current)){
  for(let j=1;j<60;j++){current.x=snap(cx+Math.cos(j*2.4)*Math.sqrt(j)*.42);current.z=snap(cz+Math.sin(j*2.4)*Math.sqrt(j)*.42);if(!blocked(current))break}
 }
 const ids=tab==='houses'?structures:tab==='parts'?parts:allowed().filter(i=>!isOutdoor(i))
 catalogue(renderer,ids)
 const tabs=f?'':'<div class="shelf-tabs">'+[['houses','建筑'],['parts','构件'],['decor','家具']].map(([k,n])=>btn('tab-'+k,n,tab===k?'on':'')).join('')+'</div>'
 let s='<div class="tool shelf '+(f?'':'outdoor ')+tab+'"><strong>'+(f?floorName(f)+' · 物品':region(cx,cz)+' · 建造')+'</strong>'+tabs+grid(ids.map(i=>{
  const b=contractFor(i),lock=locked(i)
  const label=lock?(progress(data,b).started?progress(data,b).ready?'可交付':orderText(b):neighbors[b.who].name):''
  return btn('pick'+i,portraitOf(i)+(lock?'<small><i></i>'+label+'</small>':''),(i===id||info?.reward===i?'sel ':'')+(lock?'sealed':''))
 }))+'</div>'
 s+='<div class="tool desk">'+(!f&&isOutdoor(id)&&!orig?btn('clearing','换块空地'):'')+(f===1&&!expanded()?btn('extend','扩建'):'')+(f?btn('floor','切到'+(f===1?'二':'一')+'楼'):'')+btn('undo','撤销')+btn('close','完成','good')+'</div>'
 if(!info)s+='<div class="tool dock"><div id="status"></div>'+row(btn('pick-1','移动已有',id===-1?'sel':''),...(id<0?[]:[btn('rotate','旋转 R'),orig?btn('remove','收起','warn'):'',btn('place',orig?'确认移动':'确认放置','good')]))+'</div>'
 if(info)s+='<div class="tool dock plan-info">'+awardInfo(info)+'</div>'
 editor.innerHTML=s
 editor.querySelector('.shelf .grid').scrollLeft=shelfScroll;updatePreview()
}
function updatePreview(){
 clear(ghost)
 let o=preview.item
 if(preview.info)return
 if(o.id<0){$('status').textContent=data.f?'选择物品，或点场景里的作品进行移动 · 拖动平移':preview.tab==='parts'?'选好构件，按住左键拖出一排 · 右键平移':'选择物品，或点作品底部移动 · 点锁查看委托';return}
 const bad=blocked(o)
 const level=data.f?0:elevation(o.x,o.z)
 let g=furniture(ghost,o.id);if(structures.includes(o.id))batch(g);g.position.set(o.x,level+.049,o.z);g.rotation.y=o.r*pi/2;birdPreview(g,bad)
 let [w,d]=frames(o)
 const base=box(ghost,bad?0xf44526:0x26b787,o.x,level+.04,o.z,w,.018,d)
 base.material=bad?invalid:translucent
 const b=briefs.find(b=>b.request===o.id&&progress(data,b).started&&!progress(data,b).done)
 const hint=canDraw()?'按住左键拖建 · 右键平移':structures.includes(o.id)?w+' × '+d+' 米 · 点击选址':'点击选位置，方向键微调'
 $('status').textContent=(b?orderText(b):names[o.id])+' · '+(bad||hint)+' · '+o.r*90+'°'
 editor.querySelector('[data-a="place"]').disabled=!!bad
}
function pointerGround(e){
 let ray=new T.Raycaster(),q=new T.Vector3()
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 if(!data.f)return ray.intersectObject(world.ground,false)[0]?.point
 return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),q)
}
function canDraw(){
 const o=preview.item
 return !o.key&&isLine(o.id)
}
function announcePlacement(id,count,stop=''){
 const b=briefs.find(b=>b.request===id&&progress(data,b).started&&!progress(data,b).done)
 const message=b?orderText(b):count>1?'已建造 '+count+' 段'+names[id]:names[id]+'放好了！'+(id===1?'　靠近 Benny 后按 V':'')
 toast(message+(stop?' · '+stop:''),3200)
}
// A drag is one transaction. Interpolate grid intervals even when pointer events are far apart.
function drawRow(e){
 const p=pointerGround(e),start=drag.start
 if(!p){drag.row=[];drag.last='';drag.stop='请在地面上松开';return}
 const dx=p.x-start.x,dz=p.z-start.z,vertical=Math.abs(dz)>Math.abs(dx)
 const along=vertical?dz:dx,o=preview.item
 const r=[11,13,21].includes(o.id)?o.r-o.r%2+Number(vertical):o.r
 const step=Math.max(1,frames({id:o.id,r})[Number(vertical)])
 const total=Math.round(Math.abs(along)/step)+1,sign=Math.sign(along)
 const tag=[vertical,total,sign].join('/')
 if(drag.last===tag)return
 drag.last=tag;drag.row=[];drag.stop=''
 clear(ghost)
 const meshes=group(ghost)
 for(let i=0;i<Math.min(total,64);i++){
  const amount=i*sign*step
  const item={...o,x:start.x+(vertical?0:amount),z:start.z+(vertical?amount:0),r}
  const stop=blocked(item,i),y=data.f?0:elevation(item.x,item.z)
  if(stop){
   drag.stop=stop
   const [w,d]=frames(item)
   box(ghost,0xe64821,item.x,y+.112,item.z,w,.16,Math.max(.39,d)).material=invalid
   break
  }
  drag.row.push(item)
  const obj=furniture(meshes,item.id)
  obj.position.set(item.x,y+.05,item.z);obj.rotation.y=r*pi/2
 }
 if(total>64&&!drag.stop)drag.stop='每次最多 64 段'
 batch(meshes);birdPreview(meshes,false)
 $('status').textContent=names[o.id]+' × '+drag.row.length+' · '+(drag.stop||'松开放置 · Esc 取消')
}
function endRow(e){
 drawRow(e)
 const {row,stop}=drag
 drag=null
 if(!row.length){updatePreview();toast(stop);return}
 if(!commitItems([...data.items,...row.map(item=>({...item,key:uid()}))])){updatePreview();return}
 data.lastAction='item'
 const o=row.at(-1)
 const step=Math.max(1,...frames(o))
 build(o.id,null,preview)
 // Stay in the same tool and show the next segment rather than a duplicate on the last one.
 preview.item={...o,x:o.x+(row.length>1?o.x-row.at(-2).x:o.r%2?0:step),z:o.z+(row.length>1?o.z-row.at(-2).z:o.r%2?step:0)}
 updatePreview();announcePlacement(o.id,row.length,stop)
}
function cancelDrag(){
 const restore=drag?.row&&mode==='build'
 drag=null
 if(restore)updatePreview()
}
function buildClick(e){
 let pt=pointerGround(e);if(!pt)return
 let o=preview.item
 if(preview.info)return
 if(o.id<0){
  const hitlist=data.items.filter(a=>a.f===data.f&&hit(pt.x,pt.z,collider(a),.287))
  if(hitlist.length){let a=hitlist.at(-1);build(a.id,a.key)}else toast('点作品底部，或从背包选择要移动的物件')
 }else{o.x=snap(pt.x);o.z=snap(pt.z);updatePreview()}
}
function inventory(){
 catalogue(renderer,[...new Set([...allowed(),...data.items.map(o=>o.id)])])
 const count=data.q.place&&!data.q.done?4:0
 const supply='<div class="supply">'+icon('cube')+'鸟屋专料 <b>'+count+' / 4</b><span>'+(data.q.done?'已安放':data.q.place?'已备好':'等你和 Benny 商量')+'</span></div>'
 const collected=['红苹果','小南瓜','钟楼章'].map((n,i)=>'<span class="stamp '+(data.stars.includes(n)?'got':'')+'">'+(data.stars.includes(n)?'✓ ':'')+n+'</span>').join('')
 const own=data.items.length?'<h3>已摆放 · '+data.items.length+'</h3>'+grid(data.items.map(o=>btn('edit:'+o.key,portraitOf(o.id)+'<small>'+(o.f?floorName(o.f):region(o.x,o.z))+'</small>'))):''
 openCard('inventory','我的背包',supply+'<p>选择一件物品，看看摆在哪里合适。</p>'+grid(allowed().map(i=>btn('pick'+i,portraitOf(i))))+own+'<div class="collect">探索收藏　'+collected+'</div>'+row(btn('build','打开建造','good'),btn('bird','鸟屋委托')),true)
}
function atlas(exploring=false){
 const entries=Object.entries(outings)
 const labels={flower:[-16,43],butterfly:[64,35],apple:[-22,-14],pumpkin:[108,-49],bell:[-12,-115],fish:[-77,-29],rabbit:[-100,77],kite:[108,75],sprout:[58,-20],goal:[12,88],sundae:[33,5],robot:[55,111],cache:[-107,-58]}
 const pins=entries.map(([id,v])=>{
  const s=trails.destination(id)
  const point=s?[s.x,s.z]:[...places,...clearings][v.site].slice(1,3)
  return [v.title,...point,...labels[id]]
 })
 const activities=entries.map(([id,v])=>{
  const link=exploring&&chosenCourse(data)?.bookId&&fieldMatch(data,{id,exercise:fieldExercise(id,outingRound(data,id),0,null,null,speakingLevel(data))})
  const word=link&&link.target.text
  return btn('trail-'+id,v.title+'<small>'+(word?'★ '+word:v.place)+' · '+Math.min(3,data.outings?.[id]?.count||0)+'/3</small>',word?'linked-activity':'')
 }).join('')
 const tabs='<div class="travel-tabs">'+btn('map','小镇地点',exploring?'':'on')+btn('trailMap','探索口语',exploring?'on':'')+'</div>'
 const list=[...places,...clearings].map(([n],i)=>{
  const id=i===0&&!data.visitUntil?'benny':i===4?'fairy':Object.keys(neighbors).find(id=>neighbors[id].place===i)
  const activity=Object.values(outings).find(v=>v.site===i)?.title||(i===8?'采花':'')
  const label=[id?residents[id].name:'',activity].filter(Boolean).join(' · ')
  return btn('go'+i,n+(label?'<small>'+label+'</small>':''),i>=places.length?'plain':'')
 }).join('')
 openCard('map','溪湾原野','<div class="map-layout"><canvas id="atlas" width="940" height="940" aria-label="小镇地图，金色箭头标出你的位置"></canvas><div>'+tabs+'<p>'+(exploring?(chosenCourse(data)?.bookId?'★ '+gradeName(data.course)+' · '+unitName(data.course)+'　抵达后按 E 练习':'选一项活动，落地按 E 开始。'):'按 E 互动，按 V 和伙伴交谈。')+'</p><div class="destinations'+(exploring?' activities':'')+'">'+(exploring?activities:list)+'</div>'+row(btn('home',data.visitUntil?'回一楼找 Benny':'直接回家','good'),data.visitUntil?btn('farewell','结束做客'):'')+'</div></div>',true)
 paintAtlas($('atlas'),data.f?8:data.x,data.f?-27:data.z,heading,i=>exploring?travelTrail(entries[i][0]):act('go'+i),exploring?pins:null)
}
const settingRow=(label,action)=>'<div class="setting"><span>'+label+'</span>'+action+'</div>'
function settings(){
 const level=musicLevel(data)
 const bgm='<div class="setting music-bar"><label for="music-volume">背景音乐<small>溪湾晨光</small></label>'+
  '<input type="range" id="music-volume" min="0" max="100" step="1" value="'+level+'">'+
  '<output for="music-volume">'+level+'%</output>'+btn('music',data.music===false?'已关闭':'已开启')+'</div>'
 const toggles=[['对话朗读','sound',data.sound?'已开启':'已关闭'],['朗读速度','slow',data.slow?'慢速':'正常'],['中文提示','subtitle',data.subtitle?'已开启':'已关闭'],['户外视角','firstPerson',data.firstPerson?'第一人称':'第三人称']].map(([label,id,value])=>settingRow(label,btn(id,value))).join('')
 const tools=row(btn('tutorial',atTitle?'开始新手引导':'重看新手引导'),btn('course','学习词库'),btn('parent','家长管理'),atTitle?'':btn('shot','风景明信片'),btn('journal','成长手账'),btn('profile','切换档案'))
 const back=atTitle?btn('close','返回主界面','good'):row(btn('save','继续游戏','good'),btn('go0','回到庭院'),btn('title','保存并返回主界面'))
 openCard('settings','游戏设置',bgm+toggles+note('拖动转向，滚轮缩放。WASD 移动，Shift 奔跑，空格跳跃。E 互动，V 与身边的伙伴说话，B 建造，Tab 背包，M 地图，F 切换户外视角，H 隐藏或显示界面，1–6 快捷工具。')+tools+(atTitle?row(back):back))
 const slider=$('music-volume')
 const toggle=panel.querySelector('[data-a="music"]')
 function displayMusic(){
  const enabled=data.music!==false&&musicLevel(data)>0
  toggle.setAttribute('aria-label','背景音乐')
  toggle.setAttribute('aria-pressed',String(enabled))
  toggle.textContent=enabled?'已开启':'已关闭'
  slider.value=musicLevel(data)
  panel.querySelector('.music-bar output').value=slider.value+'%'
 }
 displayMusic()
 slider.oninput=()=>{
  data.musicVolume=slider.valueAsNumber
  data.music=data.musicVolume>0
  if(data.music)data.lastMusicVolume=data.musicVolume
  displayMusic();music.settings()
 }
 slider.onchange=()=>save()
 toggle.onclick=()=>{
  data.music=data.music===false||musicLevel(data)===0
  if(data.music&&!musicLevel(data))data.musicVolume=data.lastMusicVolume||45
  displayMusic();music.settings();save()
 }
}
function parent(){
 const status=localVoice?(data.mic?'已同意成人试音':'尚未授权'):'当前使用键盘回答。语音识别需在电脑本机通过「启动乐享奇境.cmd」打开。'
 const rows=settingRow('语音权限',btn('micAllow',data.mic?'撤回同意':'我是成人，同意本机试音',data.mic?'warn':'good',!localVoice))+settingRow('练习记录',btn('clearLog','清空手账'))+settingRow('本机档案',btn('reset','重置本档'))
 openCard('parent','把哪些事留在庄园？','<p>默认使用键盘。成人试音需另外点话筒并授权，每次最多 9 秒。音频仅发往本机，原音和整句文本不写入存档。识别可能有误。</p>'+rows+note(status)+'<p class="muted">本地测试开关，没有家长身份验证。作品和手账保存在当前浏览器。</p>'+row(btn('journal','返回手账','good')))
}
function chooseHero(){
 const hero=heroOf(data)
 const choices=['girl','boy'].map((id,i)=>'<button type="button" data-a="choose-'+id+'" aria-pressed="'+(hero===id)+'"><canvas width="460" height="646" aria-hidden="true"></canvas><span>'+(i?'男孩':'女孩')+'</span></button>').join('')
 openCard('heroes','选择角色','<div class="players">'+choices+'</div><div class="hero-actions">'+btn('heroTurn','转身')+btn('heroApply','确认选择','good')+'</div>')
 picker.open(panel.querySelector('.players'))
}
function profile(){
 const slots=nickname.map((n,i)=>btn('slot'+i,n+(i===slot?' · 当前':'')+'<small>'+savedPlace(readSlot(i))+'</small>',i===slot?'sel':''))
 openCard('profile','选择旅行档案','<p>每个档案都有自己的小屋、伙伴回忆和手账。</p>'+grid(slots)+row(btn('heroes','选择角色'),btn('close',atTitle?'返回主界面':'继续游戏','good'),btn('journal','我的手账'),atTitle?btn('settings','设置'):btn('title','保存并返回主界面')))
}
function journal(){
 const logs=data.log,voice=logs.filter(o=>o.voice)
 const counts=['独立','提示','跟读','澄清'].map(n=>'<div><span>'+n+' </span><strong>'+voice.filter(o=>o.kind===n).length+'</strong></div>').join('')
 const memoriesList=memories(),recent=logs.slice(-6).reverse()
 const intro=memoriesList[0]||'和 Benny 聊聊，或自己动手布置家吧。'
 const notes=recent.map(o=>settingRow(o.what+' · '+(o.voice?'口语':'键盘')+' · '+o.kind,'<small>'+o.date+'</small>')).join('')
 const history=recent.length?'<details><summary>最近的交流</summary>'+notes+'</details>':''
 const library=chosenCourse(data)
 const studied=library?.bookId?'<div class="library-progress"><strong>'+describe(library)+'</strong><span>已练 '+progressText(data,library)+'</span></div>':''
 openCard('journal',nickname[slot]+'的成长手账','<p class="memory">'+faces[heroOf(data)]+intro+'</p><div class="counts">'+counts+'</div>'+settingRow('键盘练习','<b>'+(logs.length-voice.length)+' 次</b>')+settingRow('探索收藏','<b>'+data.stars.length+' / 3</b>')+'<p class="muted">上方四项仅统计本机识别后经确认的有效意图。</p>'+memoriesList.slice(1).map(x=>'<p>'+x+'</p>').join('')+studied+fieldJournal(data)+storyJournal(data,faces,residents)+history+row(btn('close','合上手账','good'),btn('parent','家长管理')))
}

const lines={
 ...questions,
 bird:['Where should we put the birdhouse?','把鸟屋放在苹果树旁，还是栅栏边？','tree / fence','By the tree, please.'],
 reading:['What would you like to make?','告诉我，你想做个阅读角吗？','read / book','I want a reading corner.'],
 window:['Which window?','我来搬书桌。选左窗还是右窗？','left / right','By the left window.'],
 invite:['Can I come over?','邀请我去你的家吧。','come / visit','Come to my house!'],
 seat:['Where should I sit?','告诉我坐在哪里。也可以先摆一把椅子。','chair / left / right','Sit on the chair.'],
 light:['Which light do you like?','想把哪种颜色的灯带回家？','blue / gold','The blue one, please.'],
 goal:['What shall we make upstairs?','二楼做阅读室还是花房？','reading room / garden','A garden, please.'],
 chat:['What shall we do together?','说说你的想法，或者选一件想一起做的事。','read / birdhouse / visit','Let’s read together.']
}
let clarify=false,replay='',proposal=null,resumeTask=''
let replying=false,missingVoice=false
// Story and dialogue lines belong to the current partner. UI narration,
// instructions and the learning coach belong to Xiaole, even on replay.
let feedbackRole='fairy'
function notice(text){
 msg=text
 feedbackRole='fairy'
}
function subtitleRole(){
 return ['preview','lessonDone'].includes(task)?'fairy':partner
}
function readAloud(...turn){
 if(!data.sound||working||recording||document.hidden)return
 const finish=music.reading()
 const line=mode==='talk'&&panel.querySelector('.npc-text .line')
 const sub=line&&panel.querySelector('.npc-text .muted,.npc-text .detail')
 const card=sub&&task!=='lessonDone'&&subtitleRole()===partner?{
  role:partner,en:line.textContent.trim(),zh:sub.textContent.trim(),
  lesson:(task==='lesson'||task==='fieldWord')&&!!lesson.word
 }:null
 narrate(turn,data.slow,()=>{
  if(missingVoice)return
  missingVoice=true
  toast('部分语句无法朗读，请检查浏览器声音权限和本机语音包。',4200)
 },card).finally(finish)
}
function readTurn(answer='',feedbackOnly=false,withHint=false){
 if(!stillHere())return
 const role=partner,turn=[[heroOf(data),answer]]
 if(!feedbackOnly){
  if(task==='nature'&&outing.id==='butterfly'&&!outing.step&&outing.round===0)turn.push(['fairy','You found it!'])
  const line=panel.querySelector('.line').textContent
  turn.push([role,line])
  // Keep the spoken subtitle and placement details in sync with the current card.
  for(const el of panel.querySelectorAll('.npc-text .muted,.npc-text .detail,.hold .note')){
   const subtitle=el.textContent.trim()
   const owner=el.matches('.hold .note')?'fairy':subtitleRole()
   if(owner!==role||!manualSubtitle(role,line,subtitle))turn.push([owner,subtitle])
  }
 }
 if(withHint&&lines[task])turn.push(['fairy',currentQuestion()[2]])
 if(msg)turn.push([feedbackRole,msg])
 if(task==='natureDone'&&outing.id==='bell'){
  for(let i=0;i<outing.rings;i++)turn.push(['chime','ding'])
 }
 readAloud(...turn)
}
function startTalk(which='',message='',withHint=false,role='',messageRole=''){
 const id=role||(which?roleFor(which):nearest())
 if(isField(which)?!wild.touch(outing?.spot,data):!nearby(id)){
  if(mode==='talk')closeAll()
  return toast(id==='benny'?(data.visitUntil?'Benny 在木屋一楼做客。':'请先靠近 Benny，他在溪湾庭院。'):'走到伙伴身边，再按 V 交谈。')
 }
 closeAll();$('toast').hidden=true;partner=id;partnerFloor=data.f;proposal=null;clarify=false;mode='talk';music.dialogue(true)
 hud.hidden=true;panel.hidden=false;panel.className='conversation'
 const q=data.q
 task=which||neighbors[id]?.topic||(id==='fairy'?'light':data.f?(data.seat?'chat':'seat'):q.done?'invite':q.place&&!q.paused?'preview':'bird')
 if(task==='lesson'||task==='fieldWord'){
  lesson=exercise(data,task==='fieldWord'?outing.id:partner)
  lines[task]=lesson.line
 }
 if(task==='bird'&&q.done)task='done'
 if(task==='bird'&&q.place&&!q.paused)task='preview'
 if(task==='light'&&data.light)task='lit'
 if(task==='taleAsk')lines.taleAsk=tales[id].ask
 if(task==='nature')lines.nature=outing.exercise.line
 if(withHint&&lines[task])help=1
 feedbackRole=messageRole||partner
 msg=message;dialog();if(!replying)readTurn('',false,withHint)
}
function conflict(){return data.items.some(o=>!o.f&&hit(...anchors[data.q.place],collider(o),.39))}
function currentQuestion(){
 return gradedLine(speakingLevel(data),lines[task],task,partner,outing)
}
function dialog(){
 if(!stillHere())return
 if(replying)answerDraft=''
 else if($('words'))answerDraft=$('words').value
 const q=data.q,npc=residents[partner],question=currentQuestion(),busy=recording||working
 const rule=question&&speakingLevel(data),card=task==='lesson'||task==='fieldWord'
 const showFrame=rule&&(rule.grade%2===1||help||clarify||!data.subtitle)
 const replayButton='<button type="button" class="replay-icon" data-a="repeat" aria-label="再听一遍" title="再听一遍">'+icon('speaker')+'</button>'
 let line='',detail='',actions='',extra=''
 const story=tales[partner],step=['taleOpen','taleTurn','taleAsk','taleEnd'].indexOf(task)+1
 const field=isField(task)?outings[outing.id]:null
 if(task==='natureDone'){
  line=field.finish
  if(data.subtitle){
   detail=field.thanks
   if(outing.id==='rabbit'&&outing.round===2){
    const r=data.outings.rabbit
    detail=(r.name==='snowball'?'小雪球':'小可可')+(r.bed==='grass'?'在草地上睡着啦。':'钻进小窝睡着啦。')
   }
  }
  actions=note('探索印记 · '+field.reward+'　'+(outing.round+1)+' / 3 组')+row(btn('close','继续探索','good'),btn('moreNature','再练一组'),btn('journal','看手账'))
 }else if(step===1||step===2){
  const pair=step===1?story.opening:story.turn
  line=pair[0];if(data.subtitle)detail=pair[1]
  actions=row(btn(step===1?'taleTurn':'taleAsk','继续听','good'),btn('normalTalk','回到聊天'))
 }else if(step===4){
  const end=ending(data,partner)
  line=end[2];if(data.subtitle)detail=end[3]
  actions=note(end[4])+row(btn('close','去看看','good'),btn('taleOpen','重听故事'),btn('normalTalk','继续聊天'))
 }else if(task==='preview'){
  const bad=conflict()
  line='Here? How about this?'
  detail=loc(q.place)+' · '+q.r*90+'°　'+(bad?'这里被挡住了，可以先移开物品。':'确认后使用 4 份专料。')
  actions=row(btn('confirmBird','确认安放','good',bad||q.paused),btn('turnBird','旋转 R'),btn('changeBird','我要改口'),bad?btn('build','移动物品'):'')
 }else if(task==='done'){
  line='A little bird is home!'
  detail='鸟屋在'+loc(q.place)+'。小鸟住进来啦！专料余额 0。'
  actions=row(btn('seeBird','去看看','good'),btn('unplace',undoBird?'撤销安放':'收回鸟屋'),data.visitUntil?btn('farewell','结束做客'):btn('invite','邀请做客'))
 }else if(task==='lit'){
  line='Let’s light up your room!'
  detail=names[data.light]+'已收进背包。去二楼摆到喜欢的地方吧。'
  actions=row(btn('lightHome','去二楼布置','good'),btn('inventory','看背包'))
 }else if(task==='desk'){
  line='Shall I move it here?'
  detail='把'+(proposal.key?'已有的':'一张新')+'书桌搬到'+floorName(proposal.f)+loc(proposal.side)+'，其他家具保持原样。'
  actions=row(btn('moveDesk','请帮我搬','good'),btn('window','换一扇窗'))
 }else if(task==='visit'){
  line='Thanks! Let’s go to your house!'
  detail='谢谢你的邀请！我们一起回家吧。'
  actions=row(btn('visitHome','一起回家','good'),btn('close','待会儿见'))
 }else if(task==='lessonDone'){
  line='Well done!'
  detail=lesson.word?lesson.topic+(data.subtitle?' · '+lesson.word.meaning:''):'练习完成 · '+lesson.topic
  actions=row(btn('lesson','下一题','good'),btn('normalTalk','继续聊天'),btn('close','结束'))
 }else if(task==='result'){
  line=replay
  const another=neighbors[partner]?.topic
  const destination=taskDestination()
  actions=row(destination,another?btn(another,'再聊一次'):'',btn('journal','手账'),btn('close','继续探索',destination?'':'good'))
 }else{
  const [en,zh,words,sample]=question
  line=en
  if(card&&lesson.word&&(showFrame||rule.grade===2)){
   extra+='<div class="word-gap" lang="en">'+lesson.gap+'</div>'
  }
  if(data.subtitle)extra+='<div class="muted">'+zh+'</div>'
  const linked=task==='nature'?outing.link:task==='lesson'||task==='fieldWord'||step?null:dialogueMatch(data,question)
  if(linked){
   const word=linked.target
   extra+='<div class="word-target">★ '+unitName(chosenCourse(data))+' · '+word.text+(data.subtitle?'　'+word.meaning:'')+'</div>'
  }
  if(q.paused&&q.place&&task==='bird')extra+='<div class="hold">'+note('4 份木料还在。改口前的位置已暂停。')+btn('restoreBird','保留'+loc(q.place))+'</div>'
  if(help&&!busy&&!said)extra+='<div class="guide">'+faces.fairy+'<span>'+(help===1?words:sample)+'</span>'+btn('listen','听一听','flat')+'</div>'
  if(busy)actions=note(recording?'正在听英语… 再按 V 结束。':'正在等待本机语音服务…')+row(recording?btn('mic','结束录音','good'):'',btn('cancelMic','取消'))
  else if(said)actions='<div class="heard"><span>听到的是「'+said+'」</span>'+replayButton+'</div>'+row(btn('sendVoice','就是这句','good'),btn('mic','再说一次'),btn('cancelMic','取消'))
  else actions='<form id="say">'+row('<input id="words" placeholder="用英语回答…" autocomplete="off" maxlength="120" aria-label="英语回答">','<button class="good">发送</button>')+'</form>'+row(btn('mic',icon('mic')+(localVoice?'说话':'语音说明'),localVoice?'good':'flat'),btn('hint',icon('spark')+(help?(rule?'听示范':'听例句'):'小乐帮忙')),'<button type="button" data-a="repeat" class="flat">'+icon('speaker')+'再听一遍</button>')
 }
 if(rule){
  const scaffold=rule.grade===1?question[2]:rule.band&&!card&&showFrame?answerFrame(question):''
  const cue=scaffold&&help<2&&!busy&&!said?'<span lang="en">'+scaffold+'</span>':''
  actions='<div class="speaking-goal"><b>'+rule.label+'</b>'+cue+'</div>'+actions
 }
 const storyLink=field||step||busy||said||pendingDelivery||task==='desk'?'':btn('taleOpen',icon('book')+(ending(data,partner)?'重听故事':'听故事'),'tale-link')
 if(step===3&&!busy&&!said)extra+=row(...story.ends.map(([key,zh],i)=>btn('talePick'+i,key[0].toUpperCase()+key.slice(1)+(data.subtitle?' · '+zh:''),'tale-pick')))
 const practicing=task==='lesson'||task==='lessonDone'
 const lessonLink=field||step||!chosenCourse(data)||busy||said||pendingDelivery||['preview','desk','visit'].includes(task)?'':
  practicing?'<span class="lesson-tag">'+(lesson.word?lesson.unit+' · '+progressText(data,chosenCourse(data)):'Unit '+lesson.unit+' · '+lesson.topic)+'</span>'+(question?btn('normalTalk','返回聊天','lesson-link'):''):btn('lesson','教材练习','lesson-link')
 const topics=!step&&!practicing&&partner==='benny'&&!(task==='result'&&replay==='Your reading corner is ready!')&&!busy&&!said&&task!=='preview'&&task!=='desk'?
  '<details class="topics"><summary>换个话题</summary>'+row(...[['bird','鸟屋'],['reading','阅读角'],...(data.visitUntil?[['seat','就座'],['farewell','结束做客']]:[['invite','邀请']]),['goal','二楼']].filter(([k])=>k!==task).map(([k,n])=>btn(k,n)))+'</details>':''
 const badge=(id,name)=>'<div class="badge">'+faces[id]+'<strong>'+name+'</strong></div>'
 const title=npc.name+' · '+(field?field.title:npc.job)
 const header=task==='fieldWord'?'<span class="outing-label">'+field.title+'</span> ★ '+lesson.unit+(busy||said?'':btn('skipWord','跳过词卡','lesson-link')):field?'<span class="outing-label">'+field.title+'</span> 第 '+(outing.round+1)+' 组 · '+(outing.step+1)+' / 2':step?story.title+'　'+step+' / 4':npc.job
 panel.innerHTML='<section class="talk exchange" role="dialog" aria-label="'+title+'" data-person="'+partner+'" style="--accent:'+npc.color+';--tint:'+npc.paper+'">'+btn('close','×','x')+
 badge(partner==='benny'?'bear':partner,npc.name)+
 '<div class="npc-text">'+(task==='preview'?nestPreview(renderer,q.r):'')+'<header><b>'+header+'</b>'+storyLink+topics+lessonLink+(!question?replayButton:'')+'</header><div class="line">'+line+'</div>'+(detail?'<div class="detail">'+detail+'</div>':'')+extra+(msg?'<div class="feedback">'+msg+'</div>':'')+(field||step||practicing?'':commissionActions())+'</div>'+
 '<div class="my-turn">'+actions+'</div>'+badge(heroOf(data),'我')+'</section>'
 panel.querySelector('.x').setAttribute('aria-label','结束对话')
 if(answerDraft&&$('words'))$('words').value=answerDraft
 const sub=panel.querySelector('.npc-text .muted,.npc-text .detail')
 if(data.sound&&!busy&&!said&&sub&&subtitleRole()===partner&&manualSubtitle(partner,line,sub.textContent.trim())){
  const wrap=document.createElement('div')
  wrap.className='sub-with-reader'
  sub.replaceWith(wrap)
  wrap.append(sub)
  wrap.insertAdjacentHTML('beforeend',btn('readSubtitle',icon('speaker')+'听中文','subtitle-reader'))
  wrap.lastElementChild.title='听'+npc.name+'说中文'
 }
}
function taskDestination(){
 if(replay==='Thank you!'&&jobFor(partner))return btn('pick'+jobFor(partner).reward,'建造'+names[jobFor(partner).reward],'good')
 if(partner==='otto')return btn('go'+(data.train==='farm'?3:4),'出发','good')
 if(partner!=='benny')return ''
 if(data.visitUntil&&replay==='What a cozy chair!')return btn('farewell','结束做客')
 return replay==='A flower garden!'||replay==='A reading room!'?btn('upstairs','去二楼','good'):replay==='Your reading corner is ready!'&&!data.f?btn('home','回家看看','good'):btn('build','自由布置')
}

function evidence(what,voice){
 if(replying)introGuide.answered()
 data.log.push({what,voice,date:new Date().toLocaleDateString('zh-CN'),kind:help===2?'跟读':help?'提示':clarify?'澄清':'独立'})
 if(data.log.length>400)data.log.shift()
}
function result(line,message,owner=partner){
 replay=line;startTalk('result',message,false,partner,owner);save()
}
function respond(raw,voice=false,picked=false){
 if(!stillHere()||!lines[task]||working||recording)return
 const previous=task
 replying=true
 try{processReply(raw,voice,picked)}finally{replying=false}
 if(mode==='talk'&&raw.trim()){
  const answer=document.createElement('div')
  answer.className='last-answer'
  answer.textContent=raw.trim()
  panel.querySelector('.my-turn').prepend(answer)
 }
 // Recorded answers are already read back on the confirmation screen.
 readTurn(voice?'':raw,task===previous&&!!msg&&!questions[task])
}
function earnWord(w,voice,where){
 const c=chosenCourse(data)
 markWord(data,w)
 evidence(describe(c)+' · '+where+' · '+w.text,voice)
 if(isField(task))wild.celebrate(outing.spot)
}
function processReply(raw,voice,picked){
 const text=raw.toLowerCase().replace(/’/g,"'").replace(/[^a-z12' ]/g,' ').trim(),has=r=>new RegExp('\\b('+r+')\\b').test(text)
 said='';msg=''
 const q=data.q
 const fail=(s,owner=partner)=>{feedbackRole=owner;msg=s;dialog()}
 const needsMore=()=>{
  const rule=speakingLevel(data)
  if(picked||!rule?.band||meetsLevel(rule,raw,currentQuestion()?.[3]))return false
  clarify=true
  help=Math.max(1,help)
  fail(rule.band===1?'关键词说对了，再加一两个词，组成短语吧。':'关键词说对了，试着用完整的一句话回答吧。','fairy')
  return true
 }
 if(task==='nature'){
  const {id,spot,round,step,exercise,first}=outing
  const choice=exercise.answer(raw)
  if(!choice){
   clarify=true
   return fail('再试一次，可以用 '+currentQuestion()[2]+'。','fairy')
  }
  if(needsMore())return
  const learned=outing.link?.match(raw)
  if(learned)earnWord(learned,voice,outings[id].title)
  else evidence(outings[id].title+' · '+exercise.line[0],voice)
  if(!step){
   if(spot.trail)trails.answer(outing,choice)
   if(id==='flower')wild.pick(spot,[choice,'pink','white'][round],round===1?{one:1,two:2,three:3}[choice]:3)
   outing.first=choice;outing.step=1
   outing.exercise=fieldExercise(id,round,1,choice,null,speakingLevel(data))
   outing.link=fieldMatch(data,outing)
   save()
   return startTalk('nature','',false,'fairy')
  }
  data.outings??={}
  const record=data.outings[id]??={count:0}
  record.count++
  if(spot.trail)trails.answer(outing,choice,record)
  if(id==='flower'){
   record.color=[first,'pink','white'][round]
   record.size=round===1?{one:1,two:2,three:3}[first]:3
   record.ribbon=round===1?choice:'red'
  }
  if(id==='bell')outing.rings=round===2?{one:1,two:2,three:3}[choice]:1
  wild.finish(spot,id==='butterfly'&&round===1?choice:null)
  save()
  return startTalk('natureDone','',false,'fairy')
 }
 // Negated choices must not apply an action. Watering is a yes/no question,
 // and textbook examples may legitimately contain negatives.
 const negative=has("no|not|never|cancel|stop|cannot|[a-z]+n't|dont|cant")
 if(negative&&!['carrots','pumpkins','lesson','fieldWord'].includes(task))return fail('我先不动。想好后再告诉我吧。')
 if(task==='taleAsk'){
  const story=tales[partner],choices=story.ends.filter(([key])=>has(key))
  if(choices.length!==1){
   clarify=true
   return fail('选一个告诉我吧。'+story.ask[2],'fairy')
  }
  if(needsMore())return
  const [key,zh]=choices[0]
  data.stories??={}
  data.stories[partner]=key
  if(!picked)evidence(story.title+' · '+zh,voice)
  daily.sync(data);showKeepsakes(data);save()
  return startTalk('taleEnd','',false,partner)
 }
 if(task==='lesson'||task==='fieldWord'){
  if(!lesson.matches(raw)){
   clarify=true
   return fail('试试说出本题的关键词。点「小乐帮忙」可以听提示。','fairy')
  }
  if(needsMore())return
  const c=chosenCourse(data),key=courseId(c)
  data.practice??={}
  data.practice[key]=(data.practice[key]||0)+1
  if(lesson.word)earnWord(lesson.word,voice,task==='fieldWord'?outings[outing.id].title:residents[partner].name)
  else evidence(describe(c)+' · '+lesson.topic,voice)
  save()
  if(task==='fieldWord'){
   startTalk('nature','',false,'fairy')
   return
  }
  return startTalk('lessonDone','',false,partner)
 }
 const logDialogue=(what,voice)=>{
  const w=dialogueMatch(data,lines[task])?.match(raw)
  if(w){
   markWord(data,w)
   what+=' · '+unitName(chosenCourse(data))+' · '+w.text
  }
  evidence(what,voice)
 }
 if(questions[task]){
  const outcome=reply(task,has)
  if(outcome.ask){
   clarify=true;feedbackRole=partner;msg=data.subtitle?'':'请再说一次。'
   dialog();panel.querySelector('.line').textContent=outcome.ask
   return
  }
  if(needsMore())return
  if(outcome.next){logDialogue(residents[partner].name+' · '+lines[outcome.next][1],voice);save();startTalk(outcome.next);return}
  if(partner==='otto')data.train=task
  if(outcome.artwork)data.artwork=outcome.artwork
  if(outcome.crop)data.crop=outcome.crop
  const b=jobFor(partner)
  if(b&&!progress(data,b).started&&(partner!=='pippa'||outcome.watered)){
   data.commissions??={}
   data.commissions[partner]={before:data.items.filter(o=>o.id===b.request).map(o=>o.key),done:false}
   outcome.zh+=' 接到「'+b.title+'」委托，请在户外新建 '+b.qty+' 段'+names[b.request]+'。'
  }
  showKeepsakes(data)
  logDialogue(outcome.memory,voice)
  return result(outcome.en,outcome.zh)
 }
 if(!text)return fail('我先不动。想好后再告诉我吧。')
 if(partner==='fairy')task='light'
 else if(has('come|visit|invite|welcome'))task='invite'
 else if(has('sit|chair|seat'))task='seat'
 else if(has('read|reading|books?|desk|library')&&task!=='goal'&&task!=='window')task='reading'
 else if(has('birdhouse|bird house')&&!q.done)task='bird'
 if(task==='bird'){
  const a=has('tree|trees|apple'),b=has('fence|fences')
  if(q.done)return startTalk('done')
  if(a===b){if(has('there|here|by|next|near')||a)clarify=true;return fail('树旁还是栅栏边？我还没听清地点。')}
  if(needsMore())return
  q.place=a?'tree':'fence';q.paused=false;q.r=0;logDialogue(loc(q.place),voice);save();blink=t+1.18
  startTalk('preview');return
 }
 if(task==='reading'){
  if(!has('read|reading|book|books|desk|library'))return fail('说说想做什么吧。需要的话，让小乐帮忙。')
  if(needsMore())return
  logDialogue('发起阅读角',voice);save()
  startTalk('window');if(has('left|right'))processReply(text,voice);return
 }
 if(task==='window'){
  let l=has('left'),r=has('right')
  if(l===r){clarify=true;return fail('这里有两扇窗。请再告诉我左边还是右边。')}
  if(needsMore())return
  let a=data.items.find(o=>o.id===1&&o.f===(data.f||1))||data.items.find(o=>o.id===1)
  proposal={id:1,r:0,x:l?-windowX:windowX,z:deskZ,f:data.f||1,key:a?.key,side:l?'left':'right'}
  if(blocked(proposal))return fail('这扇窗前有点挤，换一边或先挪开家具吧。')
  logDialogue(loc(proposal.side)+'书桌',voice);save();task='desk';dialog();return
 }
 if(task==='invite'){
  if(!has('come|visit|invite|welcome|my house|my home'))return fail('我在等你的邀请。你可以叫我到家里去。')
  if(data.visitUntil)return startTalk('seat')
  if(needsMore())return
  logDialogue('邀请做客',voice);save()
  startTalk('visit');return
 }
 if(task==='seat'){
  if(!data.visitUntil)return fail('先邀请我去你家吧。')
  if(!data.f)return fail('我们先回家选一把椅子吧。')
  if(!ben.root.visible)return fail('先把一楼门口的家具挪一挪吧。','fairy')
  let chairs=data.items.filter(o=>o.f===data.f&&o.id===0).sort((a,b)=>a.x-b.x)
  if(!chairs.length)return fail('这里还没有椅子。按 B 摆一把，再叫我坐下吧。')
  if(!has('chair|sit|seat|left|right')||chairs.length>1&&!has('left|right')){clarify=true;return fail('请告诉我坐哪一把椅子。')}
  if(needsMore())return
  let ch=has('right')?chairs.at(-1):chairs[0],way=planSeat(ch)
  if(!way)return fail('我走不到椅子旁边，帮我留一条通道吧。')
  data.seat=ch.key;data.visitUntil=Date.now()+seatedDuration;logDialogue('指定座位',voice)
  if(way.length){path=way;bench=null;arrival=ch}else refresh()
  result('What a cozy chair!','谢谢你帮我选座位！我坐一分钟就回庭院。');return
 }
 if(task==='light'){
  if(data.light)return startTalk('lit')
  if(data.f||closeTo(-94,-37)>3.4)return fail('到林边再选灯吧。','fairy')
  let blue=has('blue'),gold=has('gold|golden|yellow')
  if(blue===gold)return fail('选一盏喜欢的颜色吧。')
  if(needsMore())return
  data.light=blue?14:15;logDialogue(names[data.light],voice);save();refresh();startTalk('lit');return
 }
 if(task==='goal'){
  let read=has('read|reading|books?|library'),garden=has('flower|garden|plant|plants')
  if(read===garden)return fail('告诉我你想把二楼变成什么房间吧。')
  if(needsMore())return
  data.goal=read?'read':'garden';logDialogue(loc(data.goal),voice);save()
  result(read?'A reading room!':'A flower garden!','我们来做'+loc(data.goal)+'。按 B 摆放'+(read?'书桌和故事书':'盆栽和提灯')+'吧。');return
 }
 fail('我能帮忙搬书桌、安鸟屋，也可以去你家做客。')
}
function unplace(){
 if(!data.q.done)return
 data.q.done=false;data.lastAction='';undoBird=false;refresh();save();if(nearby('benny'))startTalk('preview','鸟屋已收回，4 份专料都在。',false,'benny','fairy');else{closeAll();toast('鸟屋已收回，4 份专料都在。')}
}
function returnFromConsent(message=''){
 const resume=resumeTask
 if(!resume||!(isField(resume.task)?wild.touch(outing?.spot,data):nearby(resume.partner)))return closeAll()
 startTalk(resume.task,message,false,resume.partner,'fairy')
 if(mode==='talk'){
  help=resume.help;clarify=resume.clarify
  if($('words'))$('words').value=resume.draft
  dialog()
 }
}
function mic(){
 if(recording){microphone();return}
 if(working||!lines[task]||!stillHere())return
 if(!localVoice){
  toast('当前版本请用键盘回答。语音识别需在电脑本机通过「启动乐享奇境.cmd」打开。',5200)
  $('words')?.focus({preventScroll:true})
  return
 }
 if(!data.mic){
  const resume={task,partner,help,clarify,draft:$('words')?.value||''}
  parent();resumeTask=resume;return
 }
 stopAudio();let token=inputToken
 msg='';working=true;said='';music.microphone(true);dialog()
 microphone(active=>{if(inputToken!==token||!stillHere())return;recording=active;working=!active;dialog()},text=>{
  if(inputToken!==token||!stillHere())return
  working=recording=false;music.microphone(false)
  if(text==null)notice('没能启动麦克风或本机识别。可重试或用键盘，进度保留。')
  else if(!text)notice('我没听清。离话筒近一点再说吧。')
  else {
   said=text.replace(/[^a-z' ]/gi,'').slice(0,140)
   if(task==='nature')said=outing.exercise.heard(said)
   else if(/\bcolou?r\b/i.test(currentQuestion()[0])||['birdArt','flowerArt'].includes(task)){
    const hint=currentQuestion()[2]
    if(/\bred\b/i.test(hint))said=said.replace(/\bread\b/gi,'red')
    if(/\bblue\b/i.test(hint))said=said.replace(/\bblew\b/gi,'blue')
   }
  }
  dialog()
  if(said)readAloud([heroOf(data),said]);else readAloud([feedbackRole,msg])
 })
}

const itemText=['试着邀请 Benny 来坐一坐。','靠窗读一本书，或让 Benny 帮忙搬桌。','温暖的小提灯。','阳光从帘子边透了进来。','一张软绵绵的床。','Once upon a time, a little bird found a home.','你打开了收纳箱，可以整理家具了。','小叶子在向你招手。','柔软的手织地毯。','小镇时间跟着你的电脑走。','搭建木屋的第一步。','一面结实的木墙。','可以在木墙上方安装。','围出一块花园。','从林边带回的蓝星灯。','从林边带回的金星灯。']
function act(a){
 if(!a)return
 if(a==='skipTutorial')return introGuide.stop()
 if(a==='nextTutorial')return introGuide.advance()
 if(a==='tutorial'&&mode==='settings'){
  closeAll();introGuide.start()
  if(atTitle)play()
  return
 }
 if(a==='course'&&(mode==='settings'||atTitle&&mode==='title'))return chooseCourse()
 if(mode==='course'){
  if(a==='saveCourse'||a==='stopCourse'){
   const old=data.course
   data.course=a==='stopCourse'?null:readCourse()
   if(!save()){data.course=old;return}
  }
  if(['close','saveCourse','stopCourse'].includes(a)){
   closeAll()
   if(atTitle)$('course').focus()
   else if(a!=='close')toast(a==='stopCourse'?'已暂停词库，练习记录已保留':describe(data.course))
  }
  return
 }
 if(a==='music')return
 if(a==='heroes')return chooseHero()
 if(mode==='heroes'&&a!=='close'){
  const pane=panel.querySelector('.players')
  if(a.startsWith('choose-')){
   for(const el of pane.children)el.setAttribute('aria-pressed',el.dataset.a===a)
   picker.select(a.slice(7))
  }
  if(a==='heroTurn')picker.turn()
  if(a==='heroApply'){
   const previous=data.hero
   data.hero=pane.querySelector('[aria-pressed="true"]').dataset.a==='choose-boy'?'boy':'girl'
   if(!save()){data.hero=previous;return}
   dress();closeAll()
  }
  return
 }
 if(a==='play')return play()
 if(a==='starts')return chooseStart()
 if(mode==='starts'){
  if(a==='close'){closeAll();$('start-place').focus();return}
  if(a.startsWith('start-'))return selectStart(startById(a.slice(6)))
  if(a==='depart')return play({id:panel.querySelector('.depart').dataset.place,pin:$('pin-start').checked})
  if(a==='resume'&&data.opens)return play({id:null,pin:false})
  return
 }
 if(a==='title'){if(save())showTitle();return}
 if(a==='close')return resumeTask?returnFromConsent():closeAll()
 if(mode==='talk'&&!stillHere())return
 if(a==='explore')return explore()
 if(a==='repeatChase'&&!mode&&wild.chasing)return readAloud(['fairy','Follow the butterfly!'])
 if(a==='moreNature'&&task==='natureDone'){
  if(!outing.spot.trail)return enterField(outing.spot)
  const {id}=outing
  travelTrail(id);return explore()
 }
 if(a==='storyHint'&&!mode){
  const who=$('storyHint').dataset.who
  if(nearby(who))return startTalk('taleOpen','',false,who)
 }
 if(mode==='talk'&&!recording&&!working&&!said&&!pendingDelivery){
  if(['taleOpen','taleTurn','taleAsk'].includes(a))return startTalk(a,'',false,partner)
  if(task==='taleAsk'&&/^talePick[01]$/.test(a))return respond(tales[partner].ends[Number(a.slice(-1))][0],false,true)
 }
 if(a==='claim'&&mode==='talk'){
  const b=jobFor(partner)
  if(!b||!nearby(partner)||!locked(b.reward)||!progress(data,b).ready)return
  const record=data.commissions[partner]
  record.done=true
  if(!save()){record.done=false;return}
  return result('Thank you!',names[b.reward]+'图纸已解锁，现在就可以建造了！','fairy')
 }
 if(a==='interact'){const target=context()[1];return target?act(target):toast('靠近门、伙伴或物品再互动')}
 if(a==='jump'){if(jump===0)vy=5.8;return}
 if(a==='enter'||a==='home')return go(1,0,2.55)
 if(a==='stairs'){go(data.f===1?2:1,...landing);toast(floorName(data.f));return}
 if(a==='exit')return data.f===2?go(1,0,2.52):go(0,8,-25.72)
 if(a==='watchBird')return toast('小蓝鸟住在这里。去'+(data.visitUntil?'木屋一楼':'溪湾庭院')+'找 Benny 聊聊吧。')
 if(a==='helpTalk'){startTalk('', '', true);return}
 if(a==='talk')return !nearest()&&fieldSpot()?explore():startTalk()
 if(a==='upstairs')return go(2,0,2.43)
 if(a==='farewell'&&data.visitUntil&&(mode==='map'||partner==='benny')){
  closeAll();finishVisit();return
 }
 if(a==='visitHome'&&task==='visit'&&stillHere()){
  if(data.items.some(o=>o.f===1&&hit(0,doorZ,collider(o),.48)&&!isFloor(o.id))){
   return toast('门口被家具挡住了，先腾出入口，再邀请 Benny。')
  }
  data.visited=true;data.visitUntil=Date.now()+visitDuration;data.seat=null
  go(1,0,2.11)
  if(!nearby('benny'))return toast('靠近 Benny 后按 V 继续聊天。')
  if(!bench){
   const dest=ben.root.position
   const way=pathTo([0,doorZ],[dest.x,dest.z],(x,z)=>free(x,z))
   if(way?.length){
    const nearbyStep=way.findIndex(([x,z])=>closeTo(x,z)<range-.25)
    if(nearbyStep>=0){
     const [x,z]=way[nearbyStep]
     ben.root.position.set(x,0,z);path=way.slice(nearbyStep+1)
    }
   }
  }
  return startTalk('seat','我会在一楼待一会儿。打开地图可以结束做客。')
 }
 if(a==='skipWord'&&mode==='talk'&&task==='fieldWord'&&!working&&!recording&&!said)return startTalk('nature','',false,'fairy')
 if(a==='lesson'&&mode==='talk'&&chosenCourse(data))return startTalk('lesson','',false,partner)
 if(a==='normalTalk'&&mode==='talk')return startTalk('','',false,partner)
 if(lines[a]&&a!=='lesson')return startTalk(a)
 if(a==='map')return atlas()
 if(a==='trailMap')return atlas(true)
 if(mode==='map'&&a.startsWith('trail-'))return travelTrail(a.slice(6))
 if(/^go\d+$/.test(a))return go(0,...[...places,...clearings][+a.slice(2)].slice(1,3))
 if(a==='inventory')return inventory()
 if(a==='journal')return journal()
 if(a==='settings')return settings()
 if(a==='parent')return parent()
 if(a==='profile')return profile()
 if(a==='shot'){
  renderer.render(scene,cam)
  let url=canvas.toDataURL('image/jpeg',.94)
  return openCard('photo','溪湾明信片','<img alt="明信片预览" src="'+url+'" width="100%" style="border-radius:14px"><p>只保存无声的游戏画面到本机。</p>'+row(btn('download','保存图片','good'),btn('close','取消')),true)
 }
 if(a==='download'){let link=document.createElement('a');link.href=panel.querySelector('img').src;link.download='乐享奇境-溪湾.jpg';link.click();closeAll();return}
 if(a==='save'){if(save()){toast(storage.temporary?'当前仅临时保存，刷新后会丢失':'已保存到本机');closeAll()}return}
 if(['sound','slow','subtitle','firstPerson'].includes(a)){data[a]=!data[a];save();settings();return}
 if(a==='micAllow'){
  stopAudio();data.mic=!data.mic
  if(!save()){data.mic=!data.mic;return}
  if(data.mic&&resumeTask)return returnFromConsent('已同意成人试音，点话筒开始。')
  parent();return
 }
 if(a==='clearLog'||a==='reset')return openCard('confirm','请确认','<p>'+(a==='clearLog'?'仅清空本档英语练习记录，保留作品和委托。':'将删除本档案所有作品、进度和记录，无法撤销。')+'</p>'+row(btn('yes'+a,'确认清除','warn'),btn('parent','取消')))
 if(a==='yesclearLog'||a==='yesreset'){
  const previous=data,previousHeading=heading
  if(a==='yesreset'){data=newSave();heading=0}else{data={...data,log:[]};delete data.wordPractice;delete data.practice}
  if(!save(true)){data=previous;heading=previousHeading;return}
  if(a==='yesreset'){music.settings();dress();history=[];undoBird=false;if(!atTitle){updateVillage(true);refresh()}}
  closeAll();toast('已清除');return
 }
 if(/^slot/.test(a)){
  if(!atTitle&&!save())return
  slot=+a.slice(-1)
  if(atTitle){rememberSlot(slot);showTitle();music.settings();return}
  introGuide.stop();closeAll();load();toast('你好，'+nickname[slot]);return
 }
 if(a.startsWith('item:')){
  const o=consider(a.slice(5));if(!o)return
  openCard('item',names[o.id],note((itemText[o.id]||'你在'+region(o.x,o.z)+'建造的'+names[o.id]+'。')+(o.id===9?new Date().toLocaleTimeString():''))+row(btn('edit:'+o.key,'移动或收起','good'),btn(o.id===6?'inventory':o.id===1?'reading':o.id===0?'seat':'close',o.id===6?'打开背包':o.id===1?'布置阅读角':o.id===0?'邀请就座':'知道了')))
  if(o.id===5)readAloud(['fairy',itemText[5]])
  return
 }
 if(a==='extend'){
  openCard('extend','为木屋加一间侧厅',note('沿一楼左墙扩出 4 米宽的空间，增加一扇窗。已有陈设保持原位。')+(data.goal?'<p>已和 Benny 商量过二楼的用途。扩建只生效一次，不消耗鸟屋专料。</p>'+row(btn('extendOK','确认扩建','good'),btn('build','取消')):'<p>先和 Benny 用英语商量二楼做什么，再回来扩建。</p>'+row(btn('goal','聊聊二楼','good'),btn('build','下次再说'))))
  const cx=-right-wing/2
  const area=box(ghost,0xffde8f,cx,.008,0,wing,.03,depth);area.material=translucent
  for(let j=0;j<depth*2;j++)for(let k of [-1,1]){
   box(ghost,0xfffbe5,cx+k*(wing/2-.01),.046,j*.5-depth/2+.25,.058,.028,.31)
   if(j<wing*2)box(ghost,0xfffbe5,cx-wing/2+.25+j*.5,.046,k*(depth/2-.01),.31,.028,.058)
  }
  return
 }
 if(a==='extendOK'&&mode==='extend'&&data.goal&&!data.expanded&&data.f===1){
  data.expanded=true;refresh();save();build();toast('左侧新房间准备好了！');return
 }
 if(a==='build')return build()
 if(a.startsWith('hot')){selected=+a.slice(3);markHot();return selected===5?startTalk('bird'):build(hotIds[selected])}
 if(mode==='build'&&a==='clearing'&&!data.f){
  const id=preview.item.id
  const index=clearings.findIndex(([,x,z,r])=>closeTo(x,z)<=r)
  const [name,x,z]=clearings[(index+1)%clearings.length]
  go(0,x,z);build(id);toast('来到'+name);return
 }
 if(mode==='build'&&a.startsWith('tab-'))return build(-1,null,{...preview,tab:a.slice(4)})
 if(mode==='build'&&a==='plansBack')return build()
 if(mode==='build'&&a.startsWith('meet-')){
  const n=neighbors[a.slice(5)]
  go(0,...places[n.place].slice(1))
  return toast('靠近 '+n.name+'，按 V 交谈')
 }
 if(a.startsWith('pick'))return build(+a.slice(4))
 if(a.startsWith('edit:')){
  let o=consider(a.slice(5))
  if(isOutdoor(o.id)&&data.f){toast('庭院结构请到屋外调整');return}
  return build(o.id,o.key)
 }
 if(a==='undo')return undo()
 if(mode==='build'){
  const o=preview.item
  if(a==='rotate'&&o.id>=0){o.r=(o.r+1)%4;updatePreview()}
  if(a==='floor'){
   let {key,id}=o
   go(data.f===1?2:1,0,2.31);build(id,key);return
  }
  if(a==='remove'&&o.key){
   if(commitItems(data.items.filter(i=>i.key!==o.key))){data.lastAction='item';build();toast('已收起'+names[o.id])}return
  }
  if(a==='place'&&o.id>=0){
   if(!put(o)){toast(blocked(o)||'未能放置');return}
   data.lastAction='item';build();announcePlacement(o.id,1);return
  }
  return
 }
 if(!stillHere())return
 const q=data.q
 if(a==='mic')return mic()
 if(a==='sendVoice'&&said)return respond(said,true)
 if(a==='cancelMic'){stopAudio();said='';notice('已取消，进度保留。');dialog();readAloud([feedbackRole,msg]);return}
 if(a==='readSubtitle'&&mode==='talk'&&!recording&&!working&&!said){
  const sub=panel.querySelector('.sub-with-reader > :first-child')
  if(sub)return readAloud([subtitleRole(),sub.textContent.trim()])
  return
 }
 if(a==='repeat')return said?readAloud([heroOf(data),said]):readTurn()
 if(a==='hint'||a==='listen'){
  const typing=!!$('words')?.value
  if(a==='hint')help=Math.min(2,help+1)
  dialog()
  if(typing)$('words')?.focus({preventScroll:true})
  readAloud(['fairy',currentQuestion()[help+1]])
  return
 }
 if(a==='moveDesk'&&task==='desk'&&proposal){
  const o={...proposal,key:proposal.key||uid()}
  const route=delivery.plan(o,data.items,free)
  if(!route){notice('书桌搬不过去，先留出一条通道吧。');dialog();readAloud([feedbackRole,msg]);return}
  if(!put(o)){notice('这里有点挤，请先移开家具');dialog();readAloud([feedbackRole,msg]);return}
  if(!data.first)data.first={key:o.key,side:o.side,f:o.f}
  data.lastAction='item';proposal=null
  result('Your reading corner is ready!',data.f?'书桌放在'+loc(o.side)+'，聊完我就搬过去！':'书桌放在'+loc(o.side)+'，回家就能看到啦！')
  if(data.f&&route.length>1)pendingDelivery={key:o.key,route}
 }
 if(a==='lightHome'&&data.light){go(2,0,2.31);build(data.light);return}
 if(a==='seeBird'&&q.done){const [x,z]=anchors[q.place];return go(0,x,z+2.36)}
 if(a==='unplace')return unplace()
 if(a==='restoreBird'&&task==='bird'&&q.paused&&q.place){q.paused=false;save();startTalk('preview');return}
 if(task!=='preview'||q.paused||!q.place||q.done)return
 if(a==='turnBird'){q.r=(q.r+1)%4;save();dialog()}
 if(a==='changeBird'){q.paused=true;save();startTalk('bird');return}
 if(a==='confirmBird'&&!conflict()){
  q.done=true;data.lastAction='bird'
  if(!save()){q.done=false;return}
  undoBird=true;refresh();startTalk('done')
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a)})
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='say')respond($('words').value)})
window.addEventListener('blur',()=>{cancelDrag();resetKeys();if(recording||working){stopAudio();notice('已暂停，点击话筒再试。');dialog()}})
window.addEventListener('keydown',e=>{
 if(conflictPanel.open)return
 const k=e.code
 if(atTitle){
  if(k==='Escape'&&mode!=='title'){e.preventDefault();act('close')}
  if(k==='Enter'&&mode==='title'&&e.target===document.body&&!e.repeat){e.preventDefault();play()}
  return
 }
 if(k==='KeyF'&&!mode&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  if(data.f){toast('走出木屋后可以切换视角');return}
  data.firstPerson=!data.firstPerson;armLength=0;eyePitch=.035;save();return
 }
 if(k==='KeyH'&&!mode&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){hud.hidden=!hud.hidden;return}
 if(k==='Escape'&&drag?.start){e.preventDefault();cancelDrag();return}
 if(k==='Escape'){e.preventDefault();if(!mode&&hud.hidden){hud.hidden=false;return}if(resumeTask)return returnFromConsent();if(!mode)settings();else if(mode==='build'&&(preview.item.id>=0||preview.info))build();else closeAll();return}
 if(e.target.tagName==='INPUT'||e.isComposing)return
 if(['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
 if(e.ctrlKey&&k==='KeyZ'){e.preventDefault();if(!e.repeat&&(!mode||mode==='build'))undo();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return
 keys[k]=true
 if(mode==='build'&&drag?.start)return
 if(mode==='build'&&k.startsWith('Arrow')){
  let o=preview.item;if(o.id<0)return
  o.x+=(k==='ArrowRight'?1:k==='ArrowLeft'?-1:0)*.25;o.z+=(k==='ArrowDown'?1:k==='ArrowUp'?-1:0)*.25;updatePreview();return
 }
 if(e.repeat)return
 if(mode==='build'){
  if(k==='KeyR')act('rotate')
  if(k==='KeyB')closeAll()
  if(k==='Enter')act('place')
  return
 }
 if(mode==='talk'){
  if(!stillHere())return
  if(k==='KeyM'&&isField(task))return atlas()
  if(k==='KeyV'&&lines[task])act('mic')
  if(k==='KeyR')act('turnBird')
  if(k==='KeyB')build()
  if(k==='Enter'&&task==='preview')act('confirmBird')
  return
 }
 if(mode){if((mode==='map'&&k==='KeyM')||(mode==='inventory'&&k==='Tab'))closeAll();return}
 let a={KeyE:'interact',KeyB:'build',KeyV:'talk',KeyM:'map',Tab:'inventory',Space:'jump'}[k]
 if(/^Digit[1-6]$/.test(k))a='hot'+(+k.slice(-1)-1)
 if(a)act(a)
})
window.addEventListener('keyup',e=>{delete keys[e.code]})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(mode&&mode!=='build'&&mode!=='talk')return
 if(drag||!e.isPrimary)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,len:0,button:e.button}
 if(mode==='build'&&e.button===0&&canDraw()){
  const p=pointerGround(e)
  if(p)drag.start={x:snap(p.x),z:snap(p.z)}
 }
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y;drag.len+=Math.hypot(x,y);drag.x=e.clientX;drag.y=e.clientY
 if(mode==='build'){
  if(drag.start){if(drag.len>=7)drawRow(e);return}
  let v=buildScale()/innerHeight,edge=data.f?right:limit
   preview.cx=clamp(preview.cx-x*v,data.f?plan(expanded()).left:-edge,edge);preview.cz=clamp(preview.cz-y*v*1.17,data.f?-depth/2:-edge,data.f?depth/2:edge)
 }else if(!data.f){heading-=x*.006;if(data.firstPerson)eyePitch=clamp(eyePitch+y*.004,-1.34,1.34);else pitch=clamp(pitch+y*.004,-.14,1.065)}
}
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(drag.start&&(drag.len>=7||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=7)){
  if(e.clientX<0||e.clientY<0||e.clientX>=innerWidth||e.clientY>=innerHeight)return cancelDrag()
  return endRow(e)
 }
 if(drag.len<7&&drag.button===0){
  if(mode==='build')buildClick(e)
  else if(!mode){
   const id=nearest(),target=residents[id]?.root.position
   const projected=target&&new T.Vector3(target.x,target.y+(id==='fairy'?0:1.15),target.z).project(cam)
   if(projected&&projected.z<1&&Math.hypot((projected.x+1)*innerWidth*.5-e.clientX,(1-projected.y)*innerHeight*.5-e.clientY)<90)startTalk()
   else if(near)act('interact')
  }
 }
 drag=null
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id)cancelDrag()}
canvas.onwheel=e=>{if(drag?.start)return;if(mode==='build')preview.scale=clamp(preview.scale+Math.sign(e.deltaY),5,data.f?28:46);else zoom=clamp(zoom+Math.sign(e.deltaY)*.58,2.75,11)}
let pad=$('pad')
function movePad(e){
 let rect=pad.getBoundingClientRect(),x=(e.clientX-rect.left-56)/37,z=(e.clientY-rect.top-56)/37,k=Math.max(1,Math.hypot(x,z))
 padX=x/k;padY=z/k;pad.firstChild.style.transform='translate('+padX*33+'px,'+padY*33+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);movePad(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))movePad(e)}
pad.onlostpointercapture=()=>{padX=padY=0;pad.firstChild.style.transform=''}
icons();resize();showTitle()


