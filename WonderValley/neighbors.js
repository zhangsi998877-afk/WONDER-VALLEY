import {ball,box,group,tube,stick,shadow,batch,S} from './art'
import {elevation,places} from './layout'

export const neighbors={
 pippa:{name:'Pippa',job:'农场主',place:3,dx:2,dz:-1.12,base:.1,topic:'plant',color:'#a64738',paper:'#ffe2b7'},
 otto:{name:'Otto',job:'站长',place:5,dx:1.85,dz:-1.32,base:0,topic:'trip',color:'#325a87',paper:'#ceeaff'},
 finn:{name:'Finn',job:'画家',place:6,dx:2.12,dz:-.88,base:0,topic:'paint',color:'#8050a1',paper:'#eadcff'}
}
export const questions={
 plant:['What shall we plant today?','今天想种胡萝卜还是南瓜？','carrots / pumpkins','Carrots, please.'],
 carrots:['Carrots! Can you water them?','胡萝卜！你能给它们浇水吗？','yes / no','Yes, I can.'],
 pumpkins:['Pumpkins! Can you water them?','南瓜！你能给它们浇水吗？','yes / no','Yes, I can.'],
 trip:['Where would you like to go?','你想坐车去农场还是森林？','farm / forest','To the farm, please.'],
 farm:['To the farm! How many tickets?','去农场！要几张票？','one / two','Two tickets, please.'],
 forest:['To the forest! How many tickets?','去森林！要几张票？','one / two','Two tickets, please.'],
 paint:['What should I paint?','我画一只鸟，还是一朵花？','bird / flower','A flower, please.'],
 birdArt:['A bird! What color should it be?','小鸟！给它涂上什么颜色呢？','blue / red','Red, please.'],
 flowerArt:['A flower! What color should it be?','花朵！给它涂上什么颜色呢？','blue / red','Red, please.']
}
export const roleFor=key=>['plant','carrots','pumpkins'].includes(key)?'pippa':['trip','farm','forest'].includes(key)?'otto':['paint','birdArt','flowerArt'].includes(key)?'finn':['light','lit'].includes(key)?'fairy':'benny'
const first={
 plant:['carrots?','pumpkins?','carrots','pumpkins','Carrots or pumpkins?'],
 trip:['farm','forest|woods','farm','forest','The farm or the forest?'],
 paint:['birds?','flowers?','birdArt','flowerArt','A bird or a flower?']
}
export function reply(key,has){
 const choose=(a,b)=>!!has(a)===!!has(b)?null:has(a)
 if(first[key]){
  const [a,b,left,right,ask]=first[key],choice=choose(a,b)
  return choice==null?{ask}:{next:choice?left:right}
 }
 if(key==='carrots'||key==='pumpkins'){
  const yes=has("no|not|never|cannot|[a-z]+n't|dont|cant")?false:has('yes|sure|okay|ok|water|can')?true:null
  if(yes==null)return {ask:questions[key][0]}
  const crop=key==='carrots'?'胡萝卜':'南瓜'
  return {crop:key,watered:yes,en:yes?'Thanks! Look at them grow!':'I can water them for you.',zh:yes?'谢谢你，看这些'+crop+'在长大！':'我来给'+crop+'浇水吧。',memory:'和 Pippa 种下了'+crop}
 }
 if(key==='farm'||key==='forest'){
  const one=choose('one|a ticket|1','two|2')
  if(one==null)return {ask:questions[key][0]}
  const ticket=(one?'一张':'两张')+'去'+(key==='farm'?'风车农场':'林边灯谷')+'的车票'
  return {en:one?'Here is your ticket.':'Here are your two tickets.',zh:'给你'+ticket+'。',memory:'从 Otto 那里拿到了'+ticket}
 }
 const blue=choose('blue','red')
 if(blue==null)return {ask:questions[key][0]}
 const picture=(blue?'蓝色':'红色')+(key==='birdArt'?'小鸟':'花朵')
 return {artwork:(blue?'blue':'red')+key,en:blue?'I love that shade of blue!':'Red looks lovely!',zh:picture+'画好啦，送给你！',memory:'和 Finn 画了'+picture}
}

// Each portrait is rendered from this same articulated model.
export function makeNeighbors(outside){
 for(const [id,n] of Object.entries(neighbors)){
  const bunny=id==='pippa',owl=id==='otto',fox=id==='finn'
  const [,x,z]=places[n.place],root=group(outside,x+n.dx,n.base+elevation(x+n.dx,z+n.dz),z+n.dz)
  const pivot=group(root,0,.46),base=group(pivot,0,-.46),head=group(pivot,0,.79),body=group(base),white=0xffeed1,eye=0x311e2c,gold=0xffb631
  const fur=bunny?0xffebce:owl?0x966141:0xe9772a,coat=bunny?0x399074:owl?0x234879:0x565496
  const arms=[],legs=[]
  shadow(root,0,0,1.6)
  ball(body,coat,0,.655,0,.357,.456,.306)
  ball(body,bunny?0xf8a43a:owl?0x345584:0xf2dcb8,0,.619,.177,.29,.333,.167)
  for(const i of [-1,1]){
   const leg=group(root,.16*i,.427),arm=group(pivot,.306*i,.428)
   legs.push(leg);arms.push(arm)
   ball(leg,fur,0,-.187,0,.129,.205,.127)
   ball(leg,owl?gold:0x844326,0,-.324,.053,.153,.114,.195)
   ball(arm,coat,.03*i,-.172,0,.127,.277,.154).rotation.z=i*.277
   ball(arm,owl?fur:white,.086*i,-.363,.074,.116,.138,.135)
   if(!owl)stick(body,coat,[i*.16,.94,.225],[i*.159,.678,.326],.047)
   ball(body,gold,i*.147,.736,.326,.034)
  }
  const tail=group(pivot,-.27,-.04,-.18)
  if(fox){
   tail.position.x=.29;tail.scale.x=-1
   for(let k=0;k<3;k++)ball(body,[0xe44237,0x238ada,gold][k],(k-1)*.095,.55+.04*S(k*4),.35,.045)
   n.brush=group(arms[1],.086,-.363,.074)
   stick(n.brush,0x8b4625,[0,-.119,0],[.067,.465,0],.028)
   tube(n.brush,0x16a1c5,.067,.493,0,.054,.162,.04)
   ball(tail,fur,-.055,.05,-.066,.192,.393,.167).rotation.z=.81
   ball(tail,white,-.289,.277,-.066,.158,.193,.142).rotation.z=.79
  }
  ball(head,fur,0,0,0,.463,.422,.391)
  for(let i of [-1,1]){
   if(bunny){
    const ear=group(head,i*.197,.456,-.054)
    ear.rotation.z=-i*.204
    ball(ear,fur,0,0,0,.128,.38,.093)
    ball(ear,0xf59487,0,.023,.057,.074,.28,.051)
   }else if(fox){
    const ear=group(head,i*.3,.322)
    ear.rotation.z=-i*.29
    tube(ear,fur,0,.061,0,.199,.433,.026,4).rotation.y=.785
    tube(ear,0x622f32,0,.101,.052,.105,.297,.036,4).rotation.y=.785
   }
   if(owl)ball(head,white,i*.201,.01,.301,.212,.218,.12)
   if(fox)ball(head,white,i*.19,-.122,.237,.249,.143,.131).rotation.z=i*.16
   const ex=i*(owl?.194:.177),ez=owl?.407:.356
   ball(head,owl?0x633215:eye,ex,.014,ez,owl?.131:.056,owl?.14:.077,.041)
   if(owl)ball(head,eye,ex,.02,ez+.024,.086,.105,.041)
   ball(head,0xffffff,ex-.017,.048,ez+(owl?.061:.036),owl?.029:.017)
   if(!owl)ball(head,0xfa9079,i*.27,-.062,.301,.066,.03,.025)
   if(!owl)ball(head,white,i*.055,-.099,.361,.084,.071,.065)
   ball(body,owl?0xc93333:0xef6334,i*.088,.925,.291,.128,.076,.066).rotation.z=i*.233
  }
  ball(body,gold,0,.921,.344,.057)
  if(owl){
   tube(head,gold,0,-.092,.418,.014,.175,6,6)
   tube(head,coat,0,.348,0,.395,.173,1.11,24)
   tube(head,0x152742,0,.292,.19,.336,.051,1,24)
   tube(head,gold,0,.367,0,.407,.026,1,24)
   ball(head,gold,0,.38,.401,.069,.074,.03)
  }else{
   ball(head,fox?eye:0xb75754,0,-.054,.432,.061,.043,.044)
   if(bunny){
    tube(head,0xf1af44,0,.284,0,.563,.05,1,32)
    tube(head,0xfacf70,0,.349,0,.379,.193,.89,24)
    tube(head,0x298975,0,.329,0,.382,.066,1,24)
    for(let j=0;j<6;j++)ball(head,white,.226+.067*S(j*1.047),.339+.067*S(j*1.047+1.57),.319,.044)
    ball(head,gold,.226,.34,.357,.047)
   }else{
    ball(head,0xc92539,-.081,.341,.026,.394,.122,.386).rotation.z=.15
    ball(head,0x8f1935,-.131,.462,.056,.061)
   }
  }
  batch(base);batch(head)
  Object.assign(n,{root,head,pivot,legs,arms,tail,r:bunny?.666:.601,y:bunny?.188:.079})
 }
 return neighbors
}
// Display the player's choices on the farm and by the clock tower.
export function keepsakes(outside){
 const farm=group(outside,89,.1,-32.46),carrots=group(farm),pumpkins=group(farm)
 for(let j=-1;j<=1;j++){
  const x=j*.39
  tube(carrots,0xff761b,x,.101,0,.048,.209,3)
  ball(carrots,0xff8b22,x,.194,0,.145,.079,.145)
  for(let i=-1;i<=1;i++)ball(carrots,i?0x60ac30:0x3b872e,x+i*.083,.366,0,.067,.183,.066).rotation.z=-i*.54
  ball(pumpkins,0xff981b,x,.163,0,.184,.157,.181)
  tube(pumpkins,0x49883a,x,.337,0,.029,.111)
 }
 const stand=group(outside,-9.23,0,-94.36,-.37)
 for(const side of [-1,1])stick(stand,0x964a23,[side*.53,0,0],[0,1.61,0],.055)
 box(stand,0xad5c28,0,.585,.082,1.37,.087,.26,true)
 box(stand,0xffefca,0,1.065,.089,1.19,.941,.103,true)
 const versions={rainbow:group(stand),fire:group(stand)}
 // Leave the player's commissioned picture in place when it exists.
 for(const [j,color] of [0xee4967,0xffc945,0x21bce5].entries()){
  const r=.437-.09*j
  for(let i=0;i<=18;i++){
   const angle=i*Math.PI/18
   ball(versions.rainbow,color,r*Math.cos(angle),.87+r*S(angle),.168,.06,.061,.014)
  }
  ball(versions.fire,color,0,1.06-.053*j,.16+.021*j,.246-.062*j,.295-.053*j,.017)
  ball(versions.fire,color,-.05,1.182-.08*j,.16+.021*j,.123-.031*j,.228-.045*j,.017).rotation.z=.27
 }
 for(const sign of [-1,1]){
  ball(versions.rainbow,0xffffff,.36*sign,.869,.193,.158,.079,.02)
  box(versions.fire,0x813f29,0,.77,.186,.687,.071,.024,true).rotation.z=sign*.28
 }
 batch(versions.rainbow);batch(versions.fire)
 for(const color of ['blue','red']){
  const ink=color==='blue'?0x207dcc:0xd7383e
  const bloom=versions[color+'flowerArt']=group(stand)
  box(bloom,0x55944d,0,.913,.154,.038,.451,.028)
  ball(bloom,0x55944d,.092,.866,.17,.117,.046,.022).rotation.z=.4
  for(let j=0;j<6;j++)ball(bloom,ink,.166*S(j*1.047),1.196+.166*S(j*1.047+1.57),.167,.114,.114,.025)
  ball(bloom,0xffbc27,0,1.196,.192,.106,.11,.032)
  const bird=versions[color+'birdArt']=group(stand)
  ball(bird,ink,-.045,1.033,.155,.293,.18,.027)
  ball(bird,ink,.148,1.191,.16,.178,.18,.022)
  ball(bird,0x412d25,.214,1.228,.187,.034)
  ball(bird,0xff991e,.361,1.184,.18,.087,.043,.022)
  ball(bird,0xffbc43,-.105,1.06,.184,.16,.084,.017).rotation.z=-.3
  ball(bird,ink,-.343,1.104,.163,.135,.053,.019).rotation.z=-.49
  box(bird,0x773918,0,.824,.179,.716,.037,.022)
 }
 return data=>{
  const painting=data.artwork||data.stories?.finn
  for(const [id,g] of Object.entries(versions))g.visible=painting===id
  carrots.visible=data.crop==='carrots'
  pumpkins.visible=data.crop==='pumpkins'
 }
}
