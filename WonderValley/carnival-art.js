import * as T from 'three'
import {group,ball,box,tube,stick,batch,mesh,S,C,pi} from './art'
import {customOrder,keys,sides} from './carnival'

const cream=0xfff3cf,ink=0x30263b,gold=0xffb62f,teal=0x078589,red=0xe83439,pink=0xff6981,wood=0x954829
const colors={red,blue:0x178aff,yellow:0xffd203,pink,strawberry:0xff7495,vanilla:cream,chocolate:0x753720}
const ease=t=>T.MathUtils.smoothstep(t,0,1)
function star(p,x,y,z,r){
 const path=new T.Shape()
 for(let i=0;i<10;i++){
  const d=i%2?.53:1
  path[i?'lineTo':'moveTo'](d*S(pi*i/5),d*C(pi*i/5))
 }
 path.closePath()
 return mesh(p,new T.ExtrudeGeometry(path,{depth:.18,bevelThickness:.09,bevelSize:.09,bevelSegments:2}),gold,x,y,z,r,r,r)
}
function disc(p,c,x,y,z,r,h=.05){
 const m=tube(p,c,x,y,z,r,h,1,24);m.rotation.x=pi/2;return m
}
function tint(m,c){
 if(!m.userData.dyed){m.material=m.material.clone();m.userData.dyed=true}
 if(m.userData.dye!==c){m.material.color.setHex(c);m.userData.dye=c}
}
function sundae(root){
 const cart=group(root)
 for(const j of [-1,1]){
  disc(cart,ink,j*.85,.31,.44,.32,.14)
  disc(cart,cream,j*.85,.31,.52,.258)
  disc(cart,teal,j*.85,.31,.557,.204)
  disc(cart,gold,j*.85,.31,.591,.085)
  stick(cart,wood,[j*1.09,.51,-.38],[j*1.09,2.45,-.38],.047)
  for(let i=0;i<4;i++)tube(cart,cream,j*1.09,1.2+i*.31,-.38,.052,.131)
 }
 box(cart,teal,0,.63,0,2.38,.64,.83,true)
 box(cart,cream,0,.67,.42,1.29,.37,.07,true)
 for(let i=-2;i<=2;i++)disc(cart,i%2?red:teal,i*.22,.67,.47,.055)
 box(cart,cream,0,.974,0,2.58,.118,1.13,true)
 box(cart,pink,0,.894,0,2.5,.052,1.04)
 for(let i=-5;i<=5;i++){
  const c=i%2?pink:cream
  box(cart,c,i*.25,2.46,-.054,.258,.137,1.36,true).rotation.x=.175
  ball(cart,c,i*.25,2.322,.591,.128,.155,.069)
 }
 for(let i=0;i<3;i++){
  const x=-.98+i*.235
  tube(cart,teal,x,1.12,.12,.095,.172,1.22)
  ball(cart,[pink,cream,0x803422][i],x,1.23,.12,.11)
 }
 tube(cart,red,.836,1.183,.09,.151,.304,1.17)
 for(let i=-2;i<=2;i++)stick(cart,i%2?cream:gold,[.84,1.2,.09],[.84+i*.089,1.63-.025*i,.09],.028)
 batch(cart)
 const order=group(root,0,1.046,.416),cone=group(order),cup=group(order)
 tube(cone,0xed9834,0,.242,0,.053,.48,4.1,24)
 for(let i=0;i<4;i++)tube(cone,0xffc25e,0,.124+.103*i,0,.107+.034*i,.025,1,24)
 tube(cup,pink,0,.216,0,.175,.414,1.37,24)
 tube(cup,cream,0,.438,0,.25,.048,1,24)
 star(cup,0,.235,.207,.104)
 const scoops=Array.from({length:3},(_,i)=>ball(order,cream,0,.566+i*.274,0,.244,.214,.244))
 const cherry=group(order),candy=group(order)
 ball(cherry,red,0,0,0,.096)
 stick(cherry,wood,[0,.055,0],[.07,.203,0],.013)
 ball(cherry,0x6ab837,.1,.166,0,.07,.036,.028).rotation.z=.46
 for(let j=0;j<18;j++){
  const u=j*2.4,d=.086+.037*(j%4)
  box(candy,[red,teal,gold,cream][j%4],d*S(u),.212*Math.sqrt(1-(d/.244)**2),d*C(u),.067,.031,.028,true).rotation.y=u*.5
 }
 batch(candy)
 return (t,a,r)=>{
  const v={...r,...(a&&customOrder(a))},n=v.scoops||1
  cone.visible=v.holder!=='cup';cup.visible=!cone.visible
  scoops.forEach((m,i)=>{
   m.visible=i<n
   tint(m,colors[v.flavor]||colors.strawberry)
   m.position.y=.566+i*.274+(a?.phase==='done'&&!a.round?.48*(1-ease((a.elapsed-i*.16)*3)):0)
  })
  cherry.position.y=.838+(n-1)*.274;candy.position.y=cherry.position.y-.272
  cherry.visible=v.topping==='cherry';candy.visible=v.topping==='sprinkles'
  const give=a?.phase==='done'?ease(a.elapsed*2.1):0
  order.position.z=.41+give*.51
  order.position.y=1.046+give*(.12+.032*S(t*3))
  order.rotation.z=.055*S(t*2)*give
  order.scale.setScalar(a?.phase==='ready'?.02+.98*ease(a.elapsed*2):1)
 }
}
function robot(root){
 const base=group(root,0,.135)
 tube(base,ink,0,.035,0,1.07,.358,1,32)
 tube(base,teal,0,.245,0,1.02,.097,1,32)
 tube(base,cream,0,.296,0,.897,.027,1,32)
 batch(base)
 const lights=Array.from({length:16},(_,i)=>ball(root,gold,.997*S(i*pi/8),.292,.997*C(i*pi/8),.073))
 const dancer=group(root,0,.455),hip=group(dancer,0,.37),chassis=group(hip)
 for(const s of [-1,1]){
  tube(dancer,ink,s*.161,.249,0,.093,.292)
  box(dancer,red,s*.17,.098,.046,.282,.185,.385,true)
  ball(chassis,gold,s*.45,.814,0,.101,.166,.143)
 }
 box(chassis,teal,0,.277,0,.594,.551,.471,true)
 box(chassis,cream,0,.817,0,.923,.577,.561,true)
 box(chassis,ink,0,.823,.259,.791,.411,.113,true)
 for(const s of [-1,1])ball(chassis,0x5bffff,s*.174,.858,.32,.047,.095,.027)
 for(let j=-3;j<=3;j++)ball(chassis,cream,j*.024,.717+j*j*.004,.322,.016)
 star(chassis,0,.284,.238,.14)
 stick(chassis,ink,[0,1.08,0],[0,1.284,0],.023)
 ball(chassis,red,0,1.316,0,.089)
 batch(chassis)
 const winding=group(hip,0,.254,-.39)
 for(const j of [-1,1])mesh(winding,new T.TorusGeometry(.098,.033,6,14),gold,j*.115,0,0)
 stick(winding,gold,[0,0,0],[0,0,.19],.034)
 const arms=[-1,1].map(s=>{
  const arm=group(hip,s*.33,.421,0)
  ball(arm,gold,0,0,0,.104)
  tube(arm,ink,0,-.163,0,.068,.28)
  tube(arm,cream,0,-.233,0,.101,.186)
  ball(arm,red,0,-.392,0,.126)
  batch(arm);return arm
 })
 return (t,a,r)=>{
  const v={...r,...(a&&customOrder(a))},round=a?.round??((r.count||0)-1)%3
  const show=a?.phase==='done',elapsed=a?.elapsed||0
  const dancing=round===2&&(show||!a&&r.count)
  const beat=dancing?t*(v.speed==='fast'?8:3):t*2.8
  const step=a?.first&&round===0?Math.min(v.times,elapsed*1.32):0
  const wave=round===1&&a?.first&&!show
  const clap=show&&round===1&&v.finale==='clap'
  const bow=show&&round===1&&v.finale==='bow'
  const jump=v.move==='jump'?4*(step%1)*(1-step%1):0
  dancer.position.y=.455+.65*jump+(dancing?.1*Math.abs(S(beat)):0)
  dancer.rotation.y=v.move==='spin'?2*pi*ease(step%1):0
  hip.rotation.x=bow?.96*S(pi*ease(elapsed*.67)):0
  hip.rotation.z=(dancing?.29:.052)*S(beat)
  winding.rotation.z=t*(a?.phase==='ready'?11:1)
  arms.forEach((m,i)=>{
   const s=i*2-1
   const waving=wave&&v.hand===(i?'left':'right')
   m.rotation.set(clap?-pi/2:0,0,s*(clap?-.46-.34*C(10*elapsed):waving?2.54+.46*S(beat*3):dancing?1.33+s*S(beat):.36+jump*1.57))
  })
  lights.forEach((m,i)=>{
   const c=colors[v.lights]||gold
   tint(m,c)
   m.material.emissive.setHex(c).multiplyScalar(.41)
   m.scale.setScalar(.078+.018*S(i*1.571+beat*2))
  })
 }
}
function cache(root){
 const bench=group(root)
 box(bench,wood,0,.137,0,3.61,.28,1.14,true)
 for(let j=-5;j<=5;j++)box(bench,j%2?0xf6b868:0xe6a058,j*.33,.304,0,.315,.091,1.193,true)
 batch(bench)
 const boxes=sides.map((side,i)=>{
  const body=group(root,(i-1)*1.17,.355),bottom=group(body),lid=group(body,0,.464,-.354)
  box(bottom,wood,0,.219,0,.992,.432,.712,true)
  box(bottom,ink,0,.443,0,.98,.036,.7)
  box(lid,0xb25b31,0,.134,.354,1,.262,.722,true)
  for(const s of [-1,1]){
   box(lid,gold,s*.367,.146,.354,.085,.29,.751,true)
   box(bottom,gold,s*.367,.228,0,.084,.44,.744,true)
  }
  for(const y of [.05,.421])box(bottom,gold,0,y,0,1.033,.068,.746,true)
  box(bottom,cream,0,.305,.387,.369,.338,.065,true)
  disc(bottom,colors[keys[i]],0,.31,.438,.15,.062)
  disc(bottom,ink,0,.345,.48,.047)
  box(bottom,ink,0,.28,.48,.047,.083,.028)
  batch(lid);batch(bottom)
  return {side,body,lid}
 })
 const signal=star(root,0,1.56,0,.213)
 const prizes=Array.from({length:3},()=>{
  const p=group(root)
  const coin=disc(p,gold,0,0,0,.187,.076)
  const gem=mesh(p,new T.OctahedronGeometry(.216),0x02dbce,0,0,0)
  const badge=star(p,0,0,0,.189)
  return {p,coin,gem,badge}
 })
 return (t,a,r)=>{
  const v={...r,...(a&&customOrder(a))}
  const opened=a?a.phase==='done':!!r.count
  const u=opened?(a?ease(a.elapsed*2):1):0
  const target=a?.round===1?a.direction:a?.round===2?'center':a?.first
  const x=(sides.indexOf(target||v.chest||'center')-1)*1.17
  signal.visible=!opened
  const approach=a?.phase==='ready'&&!a.first?ease(a.elapsed):1
  signal.position.set(x*approach,1.57+.086*S(t*4)+.37*S(pi*approach),.036)
  signal.rotation.y=.32*S(t*2)
  boxes.forEach(({body,lid,side})=>{
   body.position.y=.355+(!opened&&target===side?.112:0)
   lid.rotation.x=side===v.chest?-u*1.95:0
  })
  prizes.forEach(({p,coin,gem,badge},i)=>{
   p.visible=u>0&&i<v.amount
   if(!p.visible)return
   coin.visible=v.prize==='coin';gem.visible=v.prize==='gem';badge.visible=v.prize==='star'
   p.position.set(x+(i-(v.amount-1)/2)*.477*u,.71+.89*u+.086*S(t*3+i),.123)
   p.rotation.y=.63*S(t*3+i)
   p.scale.setScalar(u)
  })
 }
}
export const carnivalArt={sundae,robot,cache}
