import * as T from 'three'
import {group,ball,box,tube,stick,shadow,batch,mesh,S,C,pi} from './art'

const cream=0xfff3cf,bark=0x864026,gold=0xffbf1b,red=0xef3934,teal=0x098e8b,ink=0x342039
const ramp=t=>Math.min(1,Math.max(0,t))
const ease=t=>T.MathUtils.smoothstep(t,0,1)
const axis=new T.Vector3(0,1,0),delta=new T.Vector3()
function thread(g,color,w){
 const line=tube(g,color,0,0,0,w,1)
 return (from,to)=>{
  delta.subVectors(to,from)
  line.position.copy(from).addScaledVector(delta,.5)
  line.scale.y=delta.length()
  line.quaternion.setFromUnitVectors(axis,delta.normalize())
 }
}
function daisies(p,x,z,n=7){
 for(let i=0;i<n;i++){
  const u=x+.43*S(i*2.4),v=z+.31*C(i*2.4),y=.14+.15*S(i*4)**2
  stick(p,0x549138,[u,0,v],[u,y,v],.015)
  ball(p,0x74ac2b,u+.046,y*.55,v,.093,.04,.05).rotation.z=.62
  for(let j=0;j<5;j++)ball(p,i%3?cream:gold,u+.064*S(j*1.257),y+.06*C(j*1.257),v,.048)
  ball(p,i%3?gold:red,u,y,v+.034,.053)
 }
}
function fish(root){
 const gear=group(root)
 for(let j=-4;j<=4;j++)box(gear,j%2?0xd38643:0xf3af55,0,.1,j*.25,3.35,.16,.24,true)
 for(const j of [-1,1]){
  tube(gear,bark,1.46*j,.18,-.98,.12,.82)
  tube(gear,cream,1.46*j,.47,-.98,.13,.13)
 }
 const tip=new T.Vector3(.68,2.29,-2.08)
 stick(gear,bark,[.97,.12,.43],tip.toArray(),.058,.32)
 stick(gear,red,[.97,.12,.43],[.88,.76,-.31],.075)
 ball(gear,gold,.91,.73,-.22,.125)
 tube(gear,teal,-1.02,.46,.19,.27,.54,1.19,24)
 tube(gear,cream,-1.02,.727,.19,.34,.06,1,24)
 tube(gear,0x458ea5,-1.02,.763,.19,.3,.014,1,24)
 batch(gear)
 const bob=group(root),line=thread(root,cream,.011)
 ball(bob,red,0,.09,0,.139,.159,.139)
 tube(bob,cream,0,.063,0,.15,.07)
 tube(bob,red,0,.277,0,.027,.25)
 ball(bob,gold,0,.41,0,.055)
 const rings=[0,1].map(()=>{const m=mesh(root,new T.TorusGeometry(1,.017,6,40),cream,0,.066,-3);m.rotation.x=pi/2;return m})
 const carp=group(root)
 ball(carp,0xff8616,0,0,0,.508,.292,.21)
 ball(carp,gold,.01,-.065,0,.455,.22,.214)
 for(const j of [-1,1]){
  ball(carp,0xf04d20,-.519,.122*j,0,.26,.115,.07).rotation.z=-j*.64
  ball(carp,cream,.263,.069,j*.164,.114)
  ball(carp,ink,.289,.074,j*.218,.066)
  ball(carp,0xffffff,.307,.1,j*.27,.02)
  ball(carp,0xff5920,-.12,-.056,.19*j,.17,.069,.052).rotation.z=.41
 }
 ball(carp,0xff6223,-.08,.25,0,.184,.12,.046)
 ball(carp,0xff5533,.492,-.017,0,.054,.068,.089)
 batch(carp)
 return (t,a)=>{
  const bite=a?.phase==='bite',up=a&&['catch','talk','done'].includes(a.phase)
  const rise=a?.phase==='catch'?ease(a.elapsed/.85):+!!up
  const release=a?.phase==='done'?ramp(a.elapsed*(a.choice==='slowly'?.44:1)):0
  const u=rise*(1-release)
  bob.position.set(1.51-.83*u,(bite?-.29:.084)+.061*S(t*5)+1.38*u,-3.37+2.24*u)
  line(tip,bob.position)
  rings.forEach((r,i)=>{r.scale.setScalar(.24+((t*(bite?1.6:.61)+i*.5)%1)*.83);r.position.x=1.51})
  carp.visible=!!up&&release<1
  carp.position.set(.42+.19*S(t*2)+release*2,.08+u*1.29+.66*S(u*pi)+.08*S(t*4),bob.position.z+.18)
  carp.rotation.set(0,.34*S(t*5),.21*C(t*4)-release*.6)
 }
}
function bunny(p,color){
 const b=group(p)
 ball(b,color,0,.35,0,.33,.36,.334)
 ball(b,cream,0,.333,.158,.26,.24,.211)
 ball(b,color,0,.73,0,.416,.365,.354)
 for(const j of [-1,1]){
  const ear=group(b,.16*j,1,0);ear.rotation.z=-.23*j
  ball(ear,color,0,.22,0,.135,.372,.113)
  ball(ear,0xff988b,0,.245,.048,.083,.288,.08)
  ball(b,ink,.16*j,.765,.313,.052,.067,.041)
  ball(b,0xffffff,.16*j-.013,.786,.35,.018)
  ball(b,0xffad98,.246*j,.681,.273,.072,.039,.035)
  ball(b,color,.211*j,.127,.143,.16,.129,.221)
  ball(b,color,.226*j,.373,.254,.098,.169,.107).rotation.z=-j*.42
  ball(b,0xfff9e5,.055*j,.65,.349,.076,.062,.042)
 }
 ball(b,0xcc5947,0,.689,.394,.042,.03,.03)
 ball(b,teal,0,.466,.31,.092)
 for(const j of [-1,1])ball(b,teal,.1*j,.466,.3,.078,.079,.059)
 return batch(b)
}
function rabbit(root){
 const nest=group(root)
 for(let j=0;j<4;j++)tube(nest,j%2?0xc07130:0xffbd59,0,.068+j*.059,-.19,.54+j*.023,.07,1,24)
 ball(nest,0xffce82,0,.266,-.19,.53,.112,.53)
 const patch=group(root)
 daisies(patch,-1.46,-.65);daisies(patch,1.39,-.58)
 tube(patch,teal,0,.097,.79,.374,.169,1.27,28)
 tube(patch,cream,0,.183,.79,.482,.057,1,28)
 batch(patch);batch(nest)
 const food=[group(root,0,.23,.79),group(root,0,.23,.79)]
 for(let j=0;j<3;j++){
  const v=group(food[0],0,.052+j*.089,0);v.rotation.y=j*.64
  stick(v,0xff6307,[.268,0,0],[-.187,0,0],.026,4.7)
  for(let k=-1;k<=1;k++)ball(v,0x67af24,-.294,.058*k,0,.134,.046,.062).rotation.z=-k*.58
 }
 for(let j=0;j<8;j++)ball(food[1],j%2?0x8ed133:0x59a723,.17*S(j*2.4),.116,.16*C(j*2.4),.129,.187,.114).rotation.z=-S(j*2.4)
 const rabbits=[0xfff9e8,0xc6895c,0xffe4b6].map(c=>bunny(root,c))
 return (t,a,r)=>{
  const done=a?.phase==='done',called=a?.phase==='ready'
  const n=done&&a.round===0?r.friends:!a?r.friends||0:0
  const kind=a?.round===0?a.first:r.food
  food.forEach((g,i)=>g.visible=(kind==='lettuce'?1:0)===i)
  nest.visible=r.bed!=='grass'
  rabbits.forEach((b,i)=>{
   b.visible=i<=n
   if(!b.visible)return
   const u=i?done?ease(a.elapsed-.16*i):1:called?ease(a.elapsed/1.52):a||r.count?1:0
   const hop=Math.abs(S(u*3*pi))*.38+(done&&a.round===1?.4*Math.abs(S(a.elapsed*6))*ramp(2-a.elapsed):0)
   const size=i?.74:1
   b.scale.set(size,size*(1+.028*S(t*4+i)),size)
   b.position.set(i?(i===1?1:-1)*(.96+1.5*(1-u)):-.66*(1-u),hop+(!i&&nest.visible?.32*u:0),-.19-2.53*(1-u)+i*.19)
   b.rotation.y=i?(i===1?-.66:.66):.17*C(t*2)
   b.rotation.x=a?.first&&a.round===0?.25+.15*S(t*7):0
   b.rotation.z=done&&a.round===2?-.41:0
  })
 }
}
function sprout(root){
 const bed=group(root)
 box(bed,0x763c22,0,.105,0,2.16,.2,1.61,true)
 for(const j of [-1,1]){
  box(bed,0xd48941,j*1.1,.167,0,.12,.32,1.83,true)
  box(bed,0xe69a4e,0,.167,j*.83,2.12,.32,.119,true)
 }
 for(let j=-1;j<=1;j++)ball(bed,0x9a5731,j*.61,.18,0,.338,.133,.73)
 daisies(bed,-1.42,.43)
 batch(bed)
 const can=group(root,1.52,.36,.78)
 tube(can,teal,0,0,0,.307,.61)
 tube(can,cream,0,.252,0,.317,.064)
 stick(can,teal,[-.15,-.16,0],[-.708,.25,0],.097,.63)
 stick(can,gold,[-.708,.25,0],[-.82,.33,0],.065,2)
 mesh(can,new T.TorusGeometry(.244,.043,8,24),teal,.31,.071,0)
 batch(can)
 const drops=Array.from({length:12},()=>ball(root,0x67dffa,0,0,0,.031,.086,.031))
 const tree=group(root,0,.23,0)
 tube(tree,bark,0,.71,0,.148,1.42,.54)
 for(let j=-1;j<=1;j++){
  stick(tree,bark,[0,.53,0],[j*.62,1.37,0],.082,.65)
  ball(tree,j?0x65b628:0x8ecf2e,j*.571,j?1.44:1.93,0,.716,.73,.69,1)
  for(let i=0;i<6;i++)ball(tree,i%2?0x6db62e:0x94cc26,j*.55+.52*C(i),1.58+.23*S(i)+(j?0:.47),.43*S(i),.31,.36,.33,1)
 }
 batch(tree)
 const fruit=[-1,1,0].map(j=>{
  const root=group(tree,j*.651,j?1.38:1.93,.67)
  stick(root,bark,[0,.1,0],[.057,.314,0],.022)
  ball(root,0x31651e,-.083,.265,0,.138,.057,.05).rotation.z=-.47
  const apple=group(root),pear=group(root)
  for(const k of [-1,1])ball(apple,red,.066*k,0,0,.167,.212,.182)
  ball(pear,gold,0,-.06,0,.191,.176,.164);ball(pear,gold,0,.082,0,.119,.18,.111)
  return {root,apple,pear}
 })
 return (t,a,r)=>{
  const wet=a?.phase==='water',u=wet?ramp(a.elapsed/1.46):0
  can.rotation.z=u?S(pi*u)*1.15:0
  can.position.set(1.52-.4*S(pi*u),.36+1.12*S(pi*u),.78-.74*S(pi*u))
  drops.forEach((d,i)=>{
   const v=(t*2.15+i/12)%1
   d.visible=u>.22&&u<.81
   d.position.set(.54-.54*v+.095*S(i*7),.31+.71*(1-v),.11*C(i))
  })
  const scale=a?a.phase==='ready'?.01:wet?.01+.99*ease((u-.39)*1.72):1:r.count?1:.17
  tree.scale.setScalar(scale);tree.rotation.z=.038*S(t*2)
  fruit.forEach(({root,apple,pear},i)=>{
   const type=a?.round===0&&a.first||r.fruit
   root.visible=scale>.93&&i<(r.size||3)
   apple.visible=type!=='pear';pear.visible=!apple.visible
   root.scale.setScalar(a?.phase==='done'?1+.22*S(pi*ramp(a.elapsed)):1)
  })
 }
}
function kite(root){
 const spool=group(root),sail=group(root),tail=group(sail,0,-1.04,0)
 const string=thread(root,cream,.013),a=new T.Vector3(),b=new T.Vector3()
 tube(spool,bark,0,.49,0,.088,.92)
 for(let i=0;i<9;i++)tube(spool,i===0||i===8?red:cream,0,.248+i*.061,0,i===0||i===8?.33:.256,.061,1,20)
 batch(spool)
 const tips=[[0,.84,0],[.826,0,0],[0,-1.08,0],[-.826,0,0]]
 for(let i=0;i<4;i++){
  const from=tips[i],to=tips[(i+1)%4]
  const geo=new T.BufferGeometry().setFromPoints([from,to,[0,0,.176]].map(p=>new T.Vector3(...p)))
  geo.computeVertexNormals()
  mesh(sail,geo,new T.MeshBasicMaterial({color:[0xfc5944,0xffc51e,0x18b3c6,0xff9522][i],side:T.DoubleSide}),0,0,0)
  stick(sail,cream,from,to,.026)
  stick(sail,cream,from,[0,0,.18],.019)
 }
 ball(sail,gold,0,0,.193,.115)
 const bows=[]
 for(let i=0;i<5;i++){
  const bow=group(tail)
  const mat=new T.MeshLambertMaterial({color:red})
  for(const j of [-1,1])ball(bow,mat,.108*j,0,0,.135,.086,.047).rotation.z=j*.37
  ball(bow,cream,0,0,.046,.055)
  bows.push({bow,mat,link:thread(tail,cream,.015)})
 }
 const base=group(root);daisies(base,-1,.24);batch(base)
 return (t,state,r,data)=>{
  const running=state?.phase==='ready'
  const lift=state?running?state.progress/5:1:r.count?.64:0
  const x=state?(running?data.x:state.target.x)-root.position.x:0
  const z=state?(running?data.z-2.1:state.target.z)-root.position.z:0
  const direction=(state?.round===2&&state.first||r.turn)==='left'?-1:1
  const height=r.height==='higher'?.68:r.height==='lower'?-.47:0
  spool.scale.setScalar(state?.46:1)
  spool.position.set(x+.37,state?.55:0,z+(state?1.96:.44))
  sail.position.set(x+direction*(.85+.46*lift)+.26*S(t*2),1.75+lift*(1.23+height)+.155*C(t*2),z-.62-1.62*lift)
  sail.rotation.set(-.15,.18*S(t*2),-.19*direction+.14*S(t*2.3))
  string(a.copy(spool.position).add(b.set(0,state?.29:.54,0)),sail.position)
  a.set(0,0,0)
  bows.forEach(({bow,mat,link},i)=>{
   mat.color.setHex(({blue:0x2182f7,yellow:gold,red})[r.tail]||red)
   bow.position.set((.09*i+.17)*S(t*3-i*.63),-(i+1)*(.12+.165*lift),-.12*i)
   link(a,bow.position);a.copy(bow.position)
  })
 }
}
function goal(root){
 const net=group(root),ballRoot=group(root),arrow=group(root)
 for(const j of [-1,1]){
  for(let i=0;i<8;i++)tube(net,i%2?cream:red,j*2.96,.17+i*.34,-5.68,.088,.34)
  stick(net,cream,[j*2.96,2.71,-5.68],[j*2.96,0,-7.12],.055)
  box(net,cream,j*3.76,.025,-2.59,.055,.035,8.84)
  stick(net,bark,[j*3.81,.02,-5.65],[j*3.81,1.76,-5.65],.038)
  box(net,j===1?red:teal,j*4.1,1.51,-5.65,.59,.386,.059,true)
 }
 box(net,cream,0,.022,-5.68,7.58,.029,.064)
 box(net,cream,0,.022,1.8,7.58,.029,.064)
 box(net,cream,0,2.727,-5.68,6.09,.166,.166,true)
 for(let i=-10;i<=10;i++)stick(net,cream,[i*.295,0,-7.12],[i*.295,2.71,-5.68],.013)
 for(let i=0;i<10;i++)box(net,cream,0,i*.269,-7.12+i*.143,5.91,.024,.024)
 batch(net)
 ball(ballRoot,0xfff7db,0,0,0,.354)
 const corners=new T.IcosahedronGeometry(.35,0).getAttribute('position')
 const used=new Set()
 for(let i=0;i<corners.count;i++){
  const v=new T.Vector3().fromBufferAttribute(corners,i)
  if(used.has(v.toArray().join()))continue
  used.add(v.toArray().join())
  const tile=tube(ballRoot,ink,...v.toArray(),.135,.03,1,5)
  tile.quaternion.setFromUnitVectors(axis,v.normalize())
 }
 batch(ballRoot)
 const shade=shadow(root,0,0,1.15,.88)
 tube(arrow,gold,0,.48,0,.106,.44)
 tube(arrow,gold,0,.13,0,.336,.386,0,4).rotation.x=pi
 ball(arrow,cream,0,.694,0,.115)
 const marker=group(root)
 for(let i=0;i<6;i++)ball(marker,cream,0,0,0,.073)
 return (t,a,r)=>{
  const ready=a?.phase==='ready',second=a?.phase==='done'&&a.round===1
  const u=!a||ready?0:a.phase==='kick'?ease((a.elapsed-.405)/.85):1
  const x=ready?a.aim||0:a?.shot||0
  const v=second?ease(a.elapsed/1.12):0
  const target=({left:-1.92,right:1.92,center:0})[r.direction]||0
  arrow.visible=marker.visible=!!ready
  arrow.position.set(x,1.06+.16*C(t*4),-5.38)
  marker.children.forEach((dot,i)=>dot.position.set(x*(i+1)/7,.113,-.78*(i+1)))
  ballRoot.position.set(x*u*(1-v)+target*v,.362+1.53*S(pi*u)+1.15*S(pi*v),-6.42*u+.86*S(pi*v))
  ballRoot.rotation.set(-u*17,-x*u,0)
  shade.position.set(ballRoot.position.x,.04,ballRoot.position.z)
 }
}
export const trailArt={fish,rabbit,kite,sprout,goal}
