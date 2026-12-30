import {group,box,tube,stick,ball} from './art'

const cream=0xffe3af,stone=0xc9c9ce,slate=0x697596,wood=0x814127,oak=0xba682e,
 gold=0xffba35,red=0xc73e33,blue=0x244e9e,sky=0x4379cd,green=0x1c8277,
 dark=0x393348,glass=0x60bfd7,light=0xffcf68,white=0xfff6d9
const sides=[-1,1],pi=Math.PI
function windowPane(p,x,y,z,lit=false){
 const g=group(p,x,y,z)
 box(g,wood,0,0,0,.77,1.16,.13)
 box(g,lit?light:glass,0,0,.073,.6,.95,.06)
 box(g,cream,0,0,.12,.06,1,.05)
 box(g,cream,0,.08,.12,.65,.068,.05)
 box(g,oak,0,-.56,.04,.94,.115,.3)
 box(g,white,0,.58,.02,.9,.1,.18)
}
function door(p,z,trim,paint){
 for(const [r,c,off] of [[.94,trim,0],[.71,dark,.05],[.63,paint,.095]]){
  box(p,c,0,.82,z+off,r*2,1.67,.14)
  tube(p,c,0,1.65,z+off,r,.14,1,24).rotation.x=pi/2
 }
 for(let i=-2;i<=2;i++)box(p,dark,.245*i,.79,z+.17,.02,1.59,.024)
 for(const j of sides)box(p,trim,0,1+j*.46,z+.19,1.23,.09,.06)
 box(p,gold,0,1.91,z+.18,.32,.32,.08).rotation.z=.785
 ball(p,gold,.42,1,z+.24,.089)
 box(p,slate,0,.07,z+.25,2.14,.19,.71)
}
function pennant(g,y){
 tube(g,oak,0,y+.53,0,.053,1.16)
 ball(g,gold,0,y+1.14,0,.117)
 for(let i=0;i<4;i++)box(g,i?red:gold,.13+i*.235,y+.77+i*.026,0,.236,.51-i*.086,.055)
}
function cone(g,y,r,h,c){
 for(let i=0;i<3;i++){
  const a=1-i*.31
  tube(g,c===blue?[0x24468e,0x305aac,sky][i]:c,0,y+h*(i+.5)/3,0,r*a,h/3+.03,(a-.36)/a,12)
  if(i)tube(g,c===blue?0x173877:0x185c54,0,y+h*i/3,0,r*a,.074,1,12)
 }
 tube(g,gold,0,y,0,r*.99,.1)
 ball(g,gold,0,y+h,0,.133)
}
function turret(g,x,z,h,r,flag=false){
 const p=group(g,x,0,z)
 tube(p,stone,0,h/2-.09,0,r,h+.18)
 for(const [y,c,w,k] of [[.23,slate,1.08,.52],[.56,cream,1.08,.16],[h-1.9,slate,1.06,.16],[h-.45,slate,1.09,.22],[h-.19,cream,1.15,.35]])tube(p,c,0,y,0,r*w,k)
 for(let i=0;i<4;i++){
  const a=group(p,0,h-1.16,0,i*pi/2)
  box(a,slate,0,0,r,.52,1.18,.086)
  box(a,light,0,0,r+.055,.29,.92,.08)
  box(a,gold,0,.6,r,.36,.36,.12).rotation.z=pi/4
 }
 cone(p,h,r*1.32,r*2.1,blue)
 for(const j of sides){
  const a=group(p,0,h*.39,0,.44*j)
  box(a,slate,0,0,r-.01,.18,.69,.074)
  box(a,light,0,0,r+.03,.068,.55,.045)
 }
 if(flag)pennant(p,h+r*2.1)
}
function wall(g,w,h){
 box(g,0xa2a5b7,0,h/2-.12,0,w,h+.22,.414)
 for(let j=0;j<Math.round(h/.45);j++){
  for(let i=0;i<w+(j%2);i++){
   const half=j%2&&(i===0||i===w),x=i-w/2+(j%2?(half?(i===0?.25:-.25):0):.5)
   box(g,[stone,0xdbd5cf,0xbcc2d0][(i+j*2)%3],x,j*.45+.215,0,half?.48:.976,.422,.455)
  }
 }
 box(g,slate,0,h,0,w,.18,.5)
 for(let i=0;i<w;i++)box(g,cream,i-w/2+.5,h+.28,0,.56,.47,.48)
}
function chateau(g){
 box(g,slate,0,.085,0,10.7,.35,8.38)
 box(g,cream,0,2.9,-1,5.38,5.8,3.8)
 for(const i of sides){
  wall(group(g,0,0,3.45*i),10,3.15)
  wall(group(g,4.55*i,0,0,pi/2),8,3.15)
  turret(g,i*4.55,3.45,5.23,1.06,true)
  turret(g,i*4.55,-3.45,6.21,1.06)
  turret(g,i*2.1,-.44,7.4,.91)
 }
 turret(g,0,-1.67,9.05,1.61,true)
 for(const i of sides){
  const face=group(g,0,0,i===1?.92:-2.92,i===1?0:pi)
  for(const y of [3.9,5.72])box(face,slate,0,y,0,5.43,.18,.21)
  box(face,gold,0,5.84,0,5.46,.09,.19)
  for(let j=-3;j<=3;j++)box(face,cream,j*.78,6.04,0,.425,.42,.27)
  for(let j=-2;j<=2;j++)box(face,0xd5a778,j*.78,3.66,.03,.23,.36,.21)
  for(const j of sides){
   box(face,blue,j*1.56,3.04,.15,.61,1.87,.084)
   box(face,gold,j*1.56,3.32,.21,.32,.32,.06).rotation.z=.785
   box(face,slate,j*1.46,4.82,.05,.16,1.72,.17)
  }
  const flank=group(g,4.55*i,0,0,pi*i/2)
  for(let j=-2;j<=2;j++){
   box(flank,slate,j*1.26,1.59,.26,.24,1.1,.065)
   box(flank,dark,j*1.26,1.59,.3,.13,.89,.042)
  }
 }
 box(g,slate,0,2.25,3.55,3.36,4.5,1.26)
 box(g,cream,0,2.34,3.61,3.09,4.38,1.28)
 const gate=group(g,0,.13,4.26);gate.scale.set(1.32,1.34,1)
 door(gate,0,slate,wood)
 box(g,blue,0,4.51,3.57,3.69,.29,1.77)
 for(let i=-2;i<3;i++)box(g,stone,i*.71,4.92,3.56,.43,.55,1.2)
 for(const i of sides){
  box(g,blue,i*2.69,2.36,3.73,.87,1.83,.09)
  box(g,gold,i*2.69,2.54,3.79,.43,.43,.067).rotation.z=.785
  windowPane(g,i*.73,4.86,.94,true)
 }
 for(const i of sides){
  box(g,slate,i*1.29,2.26,4.28,.22,4.37,.21)
  box(g,slate,i*1.29,.43,4.28,.41,.84,.39)
  for(let j=0;j<4;j++)box(g,cream,i*1.29,1.1+.89*j,4.4,.26,.25,.12)
 }
 box(g,blue,0,3.96,4.32,.93,.85,.14)
 for(let i=0;i<4;i++)box(g,0xffdb5e,0,3.99,4.41,i%2?.52:.72,.095,.064).rotation.z=i*pi/4
 ball(g,gold,0,3.99,4.45,.15)
}
function cottage(g,manor){
 const w=manor?7.8:5,d=manor?5.2:3.82,h=manor?5.32:3.09
 const color=manor?green:red,trim=manor?0x51b496:0xff7951
 box(g,cream,0,h/2,0,w,h,d)
 box(g,0xa3775a,0,.19,0,w+.13,.64,d+.12)
 for(const i of sides){
  const face=group(g,0,0,0,i===1?0:pi)
  // Stepped timber gable under the two sloped roof panels.
  for(let j=0;j<16;j++)box(face,cream,0,h+(j+.46)*w*.021,d/2-.08,w*(1-j/16),w*.022,.15)
  for(const y of manor?[.61,2.97,h]:[.61,h])box(face,wood,0,y,d/2,w+.15,.17,.19)
  box(face,wood,0,h+w*.15,d/2,.15,w*.31,.19)
  for(const k of sides){
   box(face,wood,k*w/2,h/2,d/2,.18,h,.2)
   windowPane(face,k*w*.316,1.7,d/2+.04,true)
   box(face,oak,k*w*.316,1.01,d/2+.12,1.1,.22,.29)
   for(let a=-1;a<=1;a++)ball(face,a===0?0xff8795:0x649c3b,k*w*.316+.34*a,1.19,d/2+.17,.201,.154,.18,1)
   if(manor){windowPane(face,k*2.53,4.18,d/2+.04);box(face,wood,k*1.56,h/2,d/2,.15,h,.15)}
  }
  if(i===1)door(face,d/2+.03,wood,manor?red:green)
  else windowPane(face,0,1.72,d/2+.04)
  const side=group(g,0,0,0,i*pi/2)
  for(const j of sides)for(const y of manor?[1.63,4.18]:[1.63])windowPane(side,j*d*.24,y,w/2+.02)
  const roof=group(g,i*(w/4+.15),h+w*.17-.08,0)
  roof.rotation.z=-i*.59
  const len=(w/2+.39)/Math.cos(.59)
  box(roof,color,0,0,0,len,.22,d+.76)
  for(let j=-3;j<=3;j++)box(roof,j===-3||j===3?wood:trim,0,.11,j*(d+.64)/6,len,.085,.107)
  box(roof,wood,i*len*.5,0,0,.19,.29,d+.77)
 }
 box(g,trim,0,h+w*.338+.1,0,.29,.22,d+.83)
 box(g,0xa55439,-w*.29,h+.85,-1,.66,2.45,.7)
 box(g,cream,-w*.29,h+2.1,-1,.82,.22,.86)
 if(manor){
  const rotor=group(g,0,4.99,d/2+.51);rotor.rotation.z=.58
  for(let j=0;j<4;j++){
   const a=group(rotor);a.rotation.z=j*pi/2
   box(a,wood,0,1.21,0,.12,2.48,.1)
   box(a,white,.29,1.56,0,.48,1.73,.09)
   for(let k=0;k<=4;k++)box(a,oak,.28,.7+.425*k,.06,.58,.06,.04)
  }
  tube(rotor,gold,0,0,.07,.31,.18).rotation.x=pi/2
 }
}
function belfry(g){
 box(g,slate,0,.15,0,4.33,.56,4.33)
 box(g,0xffce83,0,3.85,0,3.57,7.7,3.57)
 for(let i=0;i<4;i++){
  const p=group(g,0,0,0,i*pi/2)
  box(p,wood,1.77,4,1.77,.22,7.48,.22)
  if(!i)door(p,1.83,wood,green)
  else windowPane(p,0,1.79,1.8)
  for(const j of sides)windowPane(p,.744*j,4.02,1.8,true)
  for(const [r,z,c] of [[1.21,1.82,wood],[1.1,1.93,gold],[.999,2,white]])tube(p,c,0,6.32,z,r,.13,1,32).rotation.x=pi/2
  for(let k=0;k<12;k++){
   const a=k*pi/6
   box(p,wood,.86*Math.sin(a),6.32+.86*Math.cos(a),2.08,.067,.15,.04).rotation.z=-a
  }
  stick(p,dark,[0,6.32,2.11],[.48,6.87,2.11],.043)
  stick(p,dark,[0,6.32,2.11],[-.46,6.63,2.11],.055)
  ball(p,gold,0,6.32,2.16,.105)
 }
 for(let y of [2.91,4.99,7.69])box(g,wood,0,y,0,4.02,.19,4.02)
 tube(g,green,0,8.98,0,3.28,2.5,.22,4).rotation.y=pi/4
 pennant(g,10.19)
}
export function landmark(g,id){
 if(id===16||id===18)cottage(g,id===18)
 if(id===17){
  tube(g,oak,0,.06,0,2.21,.32,1,8)
  for(let j=0;j<8;j++){
   const p=group(g,0,0,0,(j+.5)*pi/4)
   tube(p,wood,0,1.67,1.91,.106,3.15)
   for(const y of [.36,2.9])tube(p,gold,0,y,1.91,.16,.19)
   ball(p,0x68a94d,0,3.06,1.88,.52,.23,.43,1)
   ball(p,0xff8b85,0,2.94,2.08,.15,.16,.15,1)
  }
  cone(g,3.18,2.21,1.56,green)
 }
 if(id===19)belfry(g)
 if(id===20)chateau(g)
 if(id===21)wall(g,2,1.8)
 if(id===22){
  box(g,0x907e74,0,.008,0,2,.1,2)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(g,[0xc7b49a,0xe4cfae,0xd8bda0][(i+2*j)%3],(i-1)*.665,.059,(j-1)*.665,.642,.088,.642,true)
 }
 if(id===23){turret(g,0,0,5.12,1.28,true);door(g,1.13,slate,wood)}
 return g
}
