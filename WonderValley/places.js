import * as T from 'three'
import {group,box,ball,stick,tube,mesh,pi,C,S,shadow} from './art'

const oak=0x965630,bark=0x63392a,leaf=0x397e57,sage=0x76ad51,cream=0xffedbd,
      gold=0xffb636,red=0xd84129,teal=0x227c77,midnight=0x264454
function coin(p,c,x,y,z,r,d=.04,n=24){
 return tube(p,c,x,y,z,r,d,1,n).rotateX(pi/2)
}
function sunburst(p,x,y,z,r){
 coin(p,gold,x,y,z,r*.43)
 for(let j=0;j<8;j++){
  const a=j*pi/4
  box(p,cream,x+r*.78*S(a),y+r*.78*C(a),z,.14*r,.38*r,.035).rotation.z=-a
 }
}
function bloom(p,x,y,z,k=1){
 const a=group(p,x,y,z);a.scale.setScalar(k)
 for(let j=0;j<9;j++)ball(a,gold,.148*C(j*.698),.148*S(j*.698),0,.117,.059,.047,1).rotation.z=j*.698
 coin(a,bark,0,0,.04,.112)
}
function crate(p,x,z,rotation,fruit){
 const a=group(p,x,.037,z,rotation)
 for(let j of [-1,1]){
  for(let k of [-1,1])box(a,bark,.427*j,.227,k*.27,.08,.45,.08)
  for(let u=0;u<3;u++){
   const y=.092+.143*u,col=u===1?0xcf8746:0xe4a557
   box(a,col,0,y,j*.311,.972,.122,.042)
   box(a,col,.471*j,y,0,.047,.122,.612)
  }
 }
 for(let j=0;j<12;j++){
  let u=j%4*.211-.31,v=Math.floor(j/4)*.181-.18,y=.447+.046*S(j*6.7)
  ball(a,fruit?j%3?0xe34022:0xf58126:0xac7338,u,y,v,.12,.114,.11,1)
  if(fruit)ball(a,leaf,u+.042,y+.114,v,.061,.025,.038,1).rotation.z=.39
 }
}
// Small landmarks sit beside existing obstacles, away from the player's placement targets.
export function yard(p,g,orchard){
 const door=group(g,0,0,-5.456)
 for(let side of [-1,1]){
  for(let j=0;j<4;j++)box(door,0xb57145,side*.92,.31+.574*j,.028,.115,.56,.182,true)
  stick(door,bark,[side*1.09,2.01,.08],[side*1.09,2.43,.62],.064)
  for(const y of [.42,1.94]){
   box(door,midnight,-.651,y,.089,.334,.064,.037,true)
   ball(door,gold,-.517,y,.115,.025)
  }
  box(door,bark,side*1.28,1.893,.134,.29,.49,.175,true)
  box(door,0xffde7c,side*1.28,1.9,.229,.207,.355,.093,true)
  tube(door,teal,side*1.28,2.19,.18,.24,.176,.19,6)
  tube(door,gold,side*1.28,1.615,.18,.051,.124,.9,8)
  for(let j=-2;j<=2;j++)box(door,0xe4a16d,side*(1.86+.298*j),2.704,.126,.278,.14,.183)
 }
 for(let i=-6;i<=6;i++){
  const x=i*.202
  box(door,i%2?0xc53b21:0xda5423,x,2.629,.31,.201,.09,1.42).rotation.x=.188
  ball(door,i%2?0xbd4126:0xe55732,x,2.383,.998,.107,.12,.082)
 }
 coin(door,bark,0,1.63,.122,.341)
 coin(door,0x165c58,0,1.63,.149,.284)
 sunburst(door,0,1.63,.175,.231)
 box(door,bark,0,.115,.276,2.25,.208,.796,true)
 box(door,0xc98b57,0,.058,.697,2.38,.117,.39,true)
 box(door,teal,0,.228,.393,1.31,.029,.481,true)
 for(let i of [-1,1])box(door,gold,0,.245,.391+.19*i,1.24,.008,.023)
 const mail=group(g,2.65,0,-4.12,-.43)
 box(mail,oak,0,.56,0,.122,1.12,.134)
 box(mail,teal,0,1.127,0,.53,.429,.38,true)
 box(mail,red,0,1.36,0,.632,.106,.456,true)
 box(mail,bark,0,1.191,.201,.361,.057,.021)
 box(mail,cream,0,1.057,.222,.286,.156,.016)
 for(const i of [-1,1])stick(mail,0xb87647,[i*.142,1.134,.234],[0,1.031,.234],.009)
 tube(mail,oak,.296,1.484,0,.017,.455)
 box(mail,red,.396,1.643,0,.204,.133,.041)
 crate(orchard,-5.29,1.183,.29,true);crate(orchard,-5.95,.919,.66,true)
 shadow(p,-5.59,1.17,2.58,1.63)
}

export function harvest(g,mill,fan){
 for(let j=0;j<4;j++){
  const a=group(fan);a.rotation.z=j*pi/2
  for(let i=0;i<4;i++)box(a,i%2?0xea6737:0xde4128,.436,3.451+i*.093,.056,.775,.063,.016)
  stick(a,oak,[.041,.83,.088],[.829,1.143,.088],.027)
  stick(a,oak,[.838,1.1,.088],[.838,3.636,.088],.027)
 }
 coin(fan,bark,0,0,.25,.403,.152)
 sunburst(fan,0,0,.355,.329)
 for(let j=0;j<24;j++){
  let a=group(mill,0,4.571,0,j*pi/12)
  box(a,oak,0,0,1.91,.54,.126,.863)
  tube(a,0x89412a,0,.356,2.255,.044,.71)
  box(a,0xd7944e,0,.708,2.256,.617,.084,.097)
 }
 for(let side of [-1,1]){
  const x=13+side*2.06
  box(g,0x774226,x,.008,-3.22,2.97,.075,3.33,true)
  for(let j=-1;j<=1;j++)box(g,0x9c5632,x+j*.975,.054,-3.21,.93,.09,3.18,true)
  for(let j of [-1,1]){
   box(g,0xac7246,x+1.48*j,.09,-3.22,.11,.186,3.46,true)
   box(g,0xc5864f,x,.09,-3.22+j*1.66,2.98,.18,.125,true)
  }
 }
 for(let i=0;i<28;i++){
  const col=i%7,x=10+col+.081*C(i),z=-4.426+Math.floor(i/7)*.796
  if(col===3||col===5&&i<21)continue
  const a=group(g,x,0,z,2.4*i);a.scale.setScalar(.83+.185*S(i*1.641))
  for(let j=0;j<8;j++){
   const side=group(a,0,0,0,j*pi/4)
   ball(side,[0xf17a17,0xff9d16,0xffaf1b,0xe96812][i%4],0,.281,.203,.147,.283,.198,1)
  }
  stick(a,leaf,[0,.417,0],[.044,.683,.049],.062,.67)
  for(let j of [-1,1])ball(a,j>0?leaf:sage,j*.307,.131,0,.32,.071,.194,1).rotation.z=j*.28
 }
 for(let j of [-1,1]){
  for(let n=0;n<8;n++){
   const x=13+j*(1.95+n*.247),y=.95+.517*S(n*.87)**2,z=-4.812+.2*S(n*3)
   stick(g,leaf,[x,0,z],[x+.046,y,z],.024)
   for(let k of [-1,1])ball(g,sage,x+.126*k,y*.48,z,.192,.064,.102,1).rotation.z=k*.52
   bloom(g,x+.046,y,z,1)
  }
 }
 crate(g,11.447,-5.766,.28,false)
}

export function station(g,board){
 // A timber carriage parked along the back edge of the platform.
 const coach=group(g,4.87,0,12.948,.075)
 for(let i of [-1,1]){
  box(coach,midnight,0,.084,i*.553,6.61,.093,.093)
  for(let j of [-1,1]){
   coin(coach,midnight,j*1.62,.397,i*.654,.338,.138)
   coin(coach,gold,j*1.62,.397,i*.737,.158)
  }
 }
 for(let i=-6;i<=6;i++)box(coach,bark,i*.513,.044,0,.21,.082,1.68)
 box(coach,0xac3726,0,1.289,0,5.354,1.471,1.548,true)
 box(coach,cream,0,1.97,0,5.331,1.12,1.49,true)
 box(coach,teal,0,2.574,0,5.66,.32,1.83,true)
 box(coach,0xe8aa51,0,1.273,0,5.361,.082,1.57)
 for(let i=-3;i<=3;i++){
  box(coach,bark,i*.702,1.963,.757,.613,.858,.085,true)
  box(coach,0x3f8190,i*.702,1.963,.808,.519,.761,.04,true)
  box(coach,0xa4d6c8,i*.702,2.181,.832,.512,.041,.026)
 }
 for(let i of [-1,1]){
  const a=group(coach,2.68*i,1.72,0,pi/2*i)
  box(a,teal,0,-.18,.01,.924,1.875,.086,true)
  box(a,0x93babc,0,.226,.072,.68,.66,.04,true)
  coin(a,gold,0,-.506,.073,.2)
  coin(a,cream,0,-.506,.106,.145)
 }
 for(let j of [-1,1]){
  box(board,oak,j*1.677,.427,.032,1.068,.102,.484,true)
  for(let i of [-1,1])box(board,bark,j*1.677+i*.38,.22,.032,.079,.443,.329)
  box(board,oak,j*1.677,.819,-.163,1.068,.309,.074,true)
  for(let i of [-1,1])stick(board,bark,[j*1.677+i*.38,.39,-.17],[j*1.677+i*.38,.94,-.18],.037)
 }
}

export function plaza(g,tower){
 for(let j of [-1,1]){
  box(tower,bark,j*1.624,6.953,1.674,.133,2.849,.25)
  for(let i=0;i<5;i++)box(tower,0xc78a55,j*1.415,5.893+i*.512,1.729,.187,.37,.158)
  box(tower,teal,j*1.342,4.154,1.811,.436,1.873,.104)
  sunburst(tower,j*1.342,4.34,1.894,.162)
  // Pair of festival stalls with scalloped awnings.
  const a=group(g,5.307*j,0,-21.521,-.32*j)
  box(a,oak,0,.525,0,3.073,1.05,1.266)
  for(let i of [-1,1])tube(a,bark,i*1.399,1.396,-.391,.072,2.803)
  for(let i=-5;i<=5;i++){
   const dye=i%2?cream:j===1?0xde6945:teal
   box(a,dye,i*.317,2.654,.051,.317,.107,2.25).rotation.x=.206
   ball(a,dye,i*.317,2.361,1.139,.162,.222,.064,1)
   box(a,dye,i*.267,.847,.641,.241,.363,.049)
  }
  for(let k=0;k<3;k++){
   const b=group(a,(k-1)*.93,1.06,.189)
   if(j>0)crate(b,0,0,0,true)
   else for(let n=0;n<4;n++){
    const h=.37+.264*S(k+n)**2,x=n*.206-.319
    stick(b,leaf,[x,0,0],[x,h,0],.015);bloom(b,x,h,0,.73)
   }
  }
 }
 for(let j=0;j<5;j++)tube(tower,0x244981,0,8.54+j*.564,0,3.26-j*.49,.163,.94,4).rotation.y=pi/4
 tube(tower,oak,0,12.08,0,.063,1.609)
 ball(tower,gold,0,12.003,0,.232)
 box(tower,red,.527,12.521,0,1.041,.431,.041)
 for(let j=0;j<24;j++){
  let a=group(g,0,0,-20.57,j*pi/12)
  box(a,j%2?0xd59366:0xf2ce97,0,.022,2.115,.541,.03,.269)
 }
}
