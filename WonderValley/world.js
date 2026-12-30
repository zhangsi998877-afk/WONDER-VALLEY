import {horizon} from './brush'
import * as T from 'three'
import {garden} from './garden'
import {yard,harvest,station,plaza} from './places'
import {landmarks,forest} from './scenery'
import {group,box,ball,tube,stick,batch,rnd,pi,C,S,mesh,shadow,furniture} from './art'
const cream=0xffe7ae,wood=0x9e5933,white=0xfff6df,dark=0x63382a,gold=0xffbf3e,glass=0x3d747b,red=0xd34c2a
import {shift,local,elevation} from './layout'
import {terrain} from './terrain'
export {places,anchors} from './layout'
export const blocks=[]
function block(x,z,w,d){blocks.push([x,z,w,d])}
function windowFrame(p,x,y,z,w=1.35){
 let g=group(p,x,y,z)
 box(g,dark,0,0,0,w+.26,1.68,.164);box(g,glass,0,0,.092,w,1.41,.104)
 box(g,0x6cabb8,0,.351,.146,w-.09,.608,.014)
 for(const side of [-1,1]){
  box(g,0xbad9d4,w*side*.24,.529,.155,w*.36,.053,.007)
  box(g,0x925138,side*(w*.5+.272),.58,.127,.31,.075,.047)
  box(g,0x925138,side*(w*.5+.272),-.58,.127,.31,.075,.047)
 }
 for(let i of [-1,0,1]){
  box(g,cream,i*w/2,0,.169,.065,1.48,.072)
  box(g,cream,0,i*.714,.167,w,.072,.076)
  if(i)box(g,0x208388,i*(w/2+.273),0,.048,.33,1.56,.14)
 }
 box(g,wood,0,-.824,.1,w+.32,.25,.53)
 for(let i=-3;i<=3;i++){
  ball(g,0x429534,i*.214,-.63,.28,.189,.174,.187,1)
  ball(g,[0xff6170,0xffb52e,white][(i+3)%3],i*.214,-.523,.388,.104,.102,.126,1)
 }
}
function house(p,x,z,k=1,rot=0,color=red,home=false){
 let g=group(p,x,0,z,rot);g.scale.setScalar(k)
 box(g,cream,0,2.637,0,7.8,5.27,6.4)
 for(let y of [.2,2.68,5.14])box(g,y===.2?0x987965:wood,0,y,0,8.07,.263,6.58)
 for(let i of [-1,1]){
  for(let j of [-1,1])box(g,wood,i*3.804,2.667,j*3.143,.251,5.334,.256)
  box(g,wood,i*1.164,2.622,3.21,.17,5.24,.187)
  windowFrame(g,i*2.47,1.489,3.227);windowFrame(g,i*2.47,3.988,3.227)
  let side=group(g,i*3.91,0,0,i*pi/2)
  for(let a of [-1,1])for(let b of [1.49,3.987])windowFrame(side,a*1.56,b,0)
  let roof=group(g,i*2.139,6.436,0);roof.rotation.z=-i*.58
  box(roof,dark,0,0,0,5.318,.296,7.72)
  for(let j=0;j<10;j++){
   box(roof,j%2?color:new T.Color(color).multiplyScalar(1.18),i*(j-4.5)*.529,.19,0,.561,.192,7.66)
   for(let r of [-1,1])box(roof,0xffb66c,i*(j-4.5)*.529,.081,r*3.877,.568,.243,.119)
  }
  // The gabled skylight sits just above the clay tiles on both slopes.
  const dormer=group(g,i*2.93,6.69,1.24,i*pi/2)
  box(dormer,cream,0,.02,-.59,1.56,1.35,1.26)
  for(const s of [-1,1]){
   box(dormer,wood,s*.705,0,.09,.13,1.36,.15)
   box(dormer,dark,s*.49,.93,-.75,1.29,.17,2.21).rotation.z=-s*.61
   box(dormer,color,s*.49,1.06,-.75,1.33,.16,2.21).rotation.z=-s*.61
   box(dormer,0xffbd72,s*.49,.97,.39,1.32,.16,.11).rotation.z=-s*.61
  }
  for(let j=0;j<5;j++)box(dormer,cream,0,.72+.1*j,-.51,1.45-.27*j,.13,1.08)
  box(dormer,wood,0,.04,.08,1.03,1.13,.14)
  box(dormer,0x57919e,0,.04,.161,.83,.94,.04)
  box(dormer,cream,0,.04,.205,.066,.96,.072)
  box(dormer,cream,0,.12,.205,.88,.065,.072)
  box(dormer,wood,0,-.54,.105,1.24,.135,.39)
 }
 for(let i=0;i<13;i++)box(g,cream,0,5.27+.199*i,0,7.682-.58*i,.229,6.39)
 box(g,wood,0,6.321,3.248,.173,2.49,.119)
 box(g,color,0,8.008,0,.442,.385,7.917,true)
 for(let j=-6;j<=6;j++)tube(g,0xc56139,0,8.073,j*.601,.239,.58,1.06,10).rotation.x=pi/2
 for(const side of [-1,1]){
  stick(g,wood,[side*3.71,5.11,3.286],[0,7.628,3.286],.106)
  stick(g,dark,[side*1.18,2.85,3.274],[side*1.68,3.515,3.274],.07)
  for(let k=0;k<8;k++)box(g,k%2?0xc1997a:0xaa8066,side*(.251+k*.488),.194,3.305,.47,.313,.147,true)
 }
 box(g,0xb45940,2.56,6.77,-1.34,.809,2.63,.837);box(g,cream,2.56,8.031,-1.34,1.01,.249,1.054)
 box(g,0xcb5632,2.56,8.21,-1.34,1.08,.154,1.11,true)
 windowFrame(g,0,3.982,3.22,1.12)
 for(let [r,c,d] of [[.626,wood,3.286],[.479,glass,3.397]])tube(g,c,0,6.101,d,r,.143,1,24).rotation.x=pi/2
 box(g,cream,0,6.101,3.49,.067,.967,.08);box(g,cream,0,6.101,3.49,.967,.067,.08)
 box(g,dark,0,1.18,3.28,1.92,2.42,.18)
 let door=group(g,-.831,0,3.4)
 box(door,0x267d77,.83,1.131,0,1.66,2.262,.114,true)
 for(let j=0;j<6;j++)box(door,0x3e998b,.15+j*.271,1.144,.065,.24,2.12,.034)
 ball(door,gold,1.421,1.006,.142,.084)
 box(g,wood,0,2.553,3.72,2.51,.209,1.327).rotation.x=.19
 if(home){
  for(let i of [-1,1]){box(g,dark,i*1.28,1.88,3.514,.25,.515,.221);box(g,gold,i*1.28,1.88,3.611,.178,.35,.129)}
 }
 return g
}
// Beyond the walkable square, low-detail houses give the valley a second skyline.
// Deep stone plinths follow the rising ground. No new obstacles or travel points.
function hillside(p){
 const hamlet=group(p)
 for(const [x,z,angle,k] of [
  [-38,-136,.42,.88],[-28,-140,-.64,.83],[-18,-135,.17,.76],[-7,-143,.93,.79],
  [4,-137,-.53,.85],[14,-141,-.26,.96],[24,-135,.07,.71],
  [-137,-17,.94,.92],[-143,-7,2.24,1.04],[-136,3,1.23,.75],[-141,13,.41,.97],[-136,24,1.85,.77]
 ]){
  const a=group(hamlet,x,elevation(x,z)-.76,z,angle)
  a.scale.setScalar(k)
  box(a,0xa18068,0,-3.1,0,8.1,7,6.6)
  for(let i=0;i<12;i++){
   const t=pi*i/6,u=x+5.1*C(t)*k,v=z+5.1*S(t)*k
   const r=1.47+.36*S(x+3*i)
   ball(hamlet,i%3===1?0x6b9d37:0x438241,u,elevation(u,v)+.17,v,r*1.2,r,r*1.14,1)
  }
  box(a,cream,0,2.78,0,8,4.86,6.4)
  const tile=k>.95?0xbc4930:k>.82?0xe27742:0x467c8a
  for(const y of [.5,2.74,5.1])box(a,wood,0,y,0,8.19,.24,6.59)
  for(let j=0;j<9;j++)box(a,cream,0,5.35+j*.31,0,7.76-.86*j,.36,6.4)
  for(const side of [-1,1]){
   const roof=group(a,side*2.26,6.58,0)
   roof.rotation.z=-side*.61
   box(roof,dark,0,0,0,5.62,.28,7.53)
   box(roof,tile,0,.23,0,5.69,.32,7.66)
   for(const z of [-3.17,3.17])box(a,wood,side*3.93,2.7,z,.23,5.06,.23)
   for(const [yaw,d] of [[side*pi/2,4.04],[side===1?0:pi,3.24]]){
    const face=group(a,0,0,0,yaw)
    for(const h of [1.66,3.92]){
     for(const s of [-1,1]){
      box(face,wood,s*1.97,h,d,1.42,1.63,.18)
      box(face,glass,s*1.97,h,d+.11,1.16,1.36,.1)
      box(face,cream,s*1.97,h,d+.18,.09,1.39,.06)
     }
    }
   }
  }
  box(a,tile,0,8.31,0,.49,.4,7.66)
  box(a,0xac5038,2.53,7.11,-1.76,.96,3.28,.9)
  box(a,cream,2.53,8.71,-1.76,1.21,.31,1.17)
  box(a,wood,0,1.54,3.31,1.8,2.51,.16)
  tube(a,glass,0,6.16,3.28,.62,.18,1,12).rotation.x=pi/2
 }
 batch(hamlet,false,true)
}
function tree(p,x,z,s=1,apple=false,pine=false){
 let a=group(p,x,0,z);a.scale.setScalar(s)
 if(apple)a.name='yard_apple'
 else if(!pine&&p.name==='landscape')a.name='street_tree'
 tube(a,wood,0,1.6,0,.41,3.2,.54,9)
 for(let j=0;j<4;j++)stick(a,wood,[0,.77,0],[C(j*1.67)*.65,0,S(j*1.67)*.65],.232,.41)
 if(pine&&p.name==='landscape'){
  for(let j=0;j<5;j++){
   const k=1.01-j*.161,h=2.016+j*.68
   tube(a,[0x185345,0x1b6552,0x288059,0x309367,0x6caf53][j],0,h,0,k,2,0)
   for(let i=0;i<11;i++){
    let b=i*2.4+j,w=k*(.69+.08*S(i)),y=h-.48+.24*C(i)
    const q=group(a,w*C(b),y,w*S(b),-b)
    ball(q,[0x17534b,0x1d725a,0x2e8964,0x49985c,0x69b34e][j],0,0,0,k*.56,.225,k*.29,1).rotation.z=-.57
   }
  }
  return
 }
 if(pine){
  for(let j=0;j<5;j++){
   const r=1.42-j*.219,h=1.78+.739*j
   tube(a,[0x18594b,0x216e53,0x3a8354,0x53994a,0x7cae4f][j],0,h,0,r,2,0,8).rotation.y=j
   for(let n=0;n<5;n++){
    const angle=n*1.257+j
    ball(a,[0x195d4a,0x297454,0x3f8856,0x56994f,0x7cae4f][j],r*.719*C(angle),h-.658+.149*C(n*j),r*.719*S(angle),r*.54,.38,r*.53,2)
   }
  }
  return
 }
 const palette=apple?[0x55972c,0x72b525,0x97cc29,0xb5d944]:rnd()<.26?[0x117454,0x318845,0x54a838,0x83c83b]:[0x428933,0x6bab2a,0x8ac737,0xb0d844]
 for(let i=0;i<10;i++){
  let r=i<6?1.17:.633,t=i*2.3999,x=C(t)*r,z=S(t)*r,y=2.93+i*.168+rnd()*.44
  stick(a,wood,[0,1.47,0],[x,y,z],.178,.56)
  const crown=ball(a,palette[(i/3)|0],x,y,z,apple?1.052:1.28,apple?.88:1.089,apple?1.023:1.267,1)
  crown.rotation.y=t;crown.name='crown'
  if(apple)for(let j=0;j<3;j++){
   let q=group(a,x+C(t+j-.89)*1.08,y-.779,z+S(t+j-.89)*1.08)
   stick(a,0x784728,[q.position.x,y-.43,q.position.z],[q.position.x,y-.72,q.position.z],.016)
   ball(q,0xe43118,0,0,0,.136,.147,.132)
   ball(q,0xff946c,-.065,.062,.102,.019,.027,.009)
   ball(q,0x578729,.069,.157,.063,.126,.043,.065).rotation.z=.36
  }
 }
}
function fence(p,x,z,n,rot=0){
 let g=group(p,x,0,z,rot)
 for(let i=0;i<n;i++){
  let a=furniture(g,13);a.position.x=i*1.75
  block(x+1.75*i*C(rot),z-1.75*i*S(rot),rot?.21:1.86,rot?1.86:.21)
 }
}
export function valley(p){
 const {ground,waves}=terrain(p,block)
 hillside(p)
 const detail=group(p)
 detail.name="landscape"
 const site=(name,parent=detail)=>group(parent,shift[name][0],0,shift[name][1])
 const solid=(name,x,z,w,d)=>block(...local(name,x,z),w,d)
 const sky=mesh(p,new T.SphereGeometry(170,48,28),horizon(),0,0,0)
 sky.castShadow=sky.receiveShadow=false
 sky.renderOrder=2
 const cottageSite=site('house'),millSite=site('mill'),square=site('square'),platform=site('station'),apple=site('apple')
 house(cottageSite,0,-9,1,0,red,true);solid('house',0,-9,8,6.6)
 for(const side of [-1,1]){
  house(square,side*15,-27,.83,-side*.48,side<0?0x367f85:0xb75935)
  solid('square',side*15,-27,8,7)
 }
 let mill=group(millSite,15,0,-9,-.48)
 solid('mill',15,-9,4,4);tube(mill,cream,0,3.37,0,2.09,6.74,.631,16);tube(mill,red,0,7.635,0,1.97,2.75,0)
 for(let y of [.25,4.57,6.75])tube(mill,wood,0,y,0,y<1?2.15:1.677,.227)
 const spinner=group(site('mill',p),15,5.85,-9,-.48),fan=group(spinner,0,0,1.902)
 for(let i=0;i<4;i++){let a=group(fan);a.rotation.z=i*pi/2;box(a,wood,0,1.812,0,.14,3.75,.148);box(a,white,.428,2.325,0,.801,2.556,.082);for(let j=0;j<5;j++)box(a,wood,.45,1.12+j*.635,.062,.893,.065,.073)}
 ball(fan,gold,0,0,.1,.344)
 let tower=group(square,0,0,-24);box(tower,cream,0,4.218,0,3.4,8.45,3.4);tube(tower,0x214e9a,0,10,0,3.44,4,0,4).rotation.y=.785
 for(const i of [-1,1])for(const j of [-1,1]){
  tube(tower,0xad6040,i*1.59,6.857,j*1.59,.183,2.92,1,8)
  tube(tower,0xcc7837,i*1.59,8.428,j*1.59,.31,.339,.98,8)
  ball(tower,gold,i*1.59,8.711,j*1.59,.18)
 }
 for(let k=0;k<4;k++){
  const dormer=group(tower,0,9.185,0,k*pi/2)
  box(dormer,cream,0,0,1.623,.844,.883,.42,true)
  tube(dormer,0x7a412f,0,.04,1.852,.339,.082,1,20).rotation.x=pi/2
  tube(dormer,0x5c8ead,0,.04,1.901,.263,.04,1,20).rotation.x=pi/2
  box(dormer,cream,0,.04,1.93,.045,.52,.04)
  for(const s of [-1,1])box(dormer,0x193b77,s*.268,.477,1.69,.768,.144,.79,true).rotation.z=-s*.62
 }
 box(tower,wood,0,1.29,1.72,2.22,2.58,.23)
 box(tower,0x237972,0,1.22,1.872,1.892,2.44,.136)
 for(let i of [-1,1]){
  box(tower,wood,i*1.55,2.72,1.705,.21,5.44,.214)
  box(tower,cream,i*.45,1.778,1.973,.694,.843,.098)
  ball(tower,gold,i*.164,.97,2,.084)
  let f=furniture(tower,7);f.position.set(i*1.533,.02,2.433)
 }
 windowFrame(tower,0,4.019,1.729)
 box(tower,red,0,2.699,2.102,2.821,.258,1.173).rotation.x=.194
 for(let i=0;i<10;i++)box(tower,i%2?cream:red,-1.261+i*.281,2.501,2.659,.29,.37,.144,true)
 for(let i of [-1,1]){
  let pole=group(square,i*3.3,0,-19.6)
  tube(pole,dark,0,1.356,0,.092,2.719);tube(pole,gold,0,2.76,0,.235,.56,1.2,6);tube(pole,0x23675d,0,3.23,0,.477,.421,0,6)
  solid('square',i*3.3,-19.6,.198,.198)
 }
 let board=group(platform,4.42,0,15.556,.42)
 for(let i of [-1,1])box(board,wood,i*.818,.994,0,.139,1.988,.143)
 box(board,wood,0,1.426,0,2.12,1.064,.146,true);box(board,0x256e6c,0,1.426,.086,1.933,.885,.062)
 tube(board,cream,-.45,1.426,.16,.317,.083,1,22).rotation.x=pi/2
 box(board,dark,-.45,1.52,.203,.027,.181,.033);box(board,dark,-.376,1.426,.207,.162,.03,.032)
 for(let y of [1.235,1.456,1.675])box(board,cream,.384,y,.14,.736,.059,.045)
 box(board,red,0,2.011,0,2.356,.211,.563,true);solid('station',4.42,15.556,2,.432)
 for(let y of [5.4,8.32])box(tower,wood,0,y,0,3.87,.284,3.87)
 for(let [r,c,z] of [[1.326,wood,1.733],[1.084,white,1.846]])tube(tower,c,0,6.872,z,r,.136,1,28).rotation.x=pi/2
 box(tower,dark,0,7.186,1.937,.09,.673,.057);box(tower,dark,.291,6.87,1.94,.638,.09,.059)
 tree(apple,-4.78,.15,1.12,true);solid('apple',-4.78,.15,1,1)
 shadow(site('apple',p),-4.78,.15,4.5)
 for(const [x,z,k] of [[-14,-9,1.16],[24,-23,1.2],[-37,8,.99],[-35,-4,.93],[14,-26,.96]]){
  tree(detail,x,z,k);block(x,z,k*.84,k*.84);shadow(p,x,z,4*k)
 }
 fence(detail,25.42,.094,3)
 fence(detail,84,-35.04,2);fence(detail,88.25,-35.04,2)
 yard(site('apple',p),cottageSite,apple);harvest(millSite,mill,fan);station(platform,board);plaza(square,tower)
 solid('station',4.87,12.948,5.4,1.79);solid('square',0,-24,3.5,3.93)
 for(const side of [-1,1]){
  solid('square',5.307*side,-21.521,3.12,1.49)
  solid('forest',-16+side*2,-1.69,.9,1)
 }
 solid('apple',-5.62,1.11,1.51,.81);solid('house',2.65,-4.12,.39,.34)
 const breeze=garden(p,detail)
 landmarks(site('square',p),square,mill,tower,board)
 const glen=site('forest',p),lighting=forest(glen,site('forest'))
 batch(detail);batch(fan)
 const beacon=group(glen,-16,0,3);for(let i of [-1,1]){let a=furniture(beacon,i===-1?14:15);a.position.x=i*.96;a.scale.setScalar(1.26)}
 batch(beacon)
 return {fan,waves,ground,beacon,sky,lighting,breeze}
}
