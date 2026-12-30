import * as T from 'three'
import {group,mesh,box,ball,tube,stick,shadow,furniture,batch,S,C,pi} from './art'
import {valleyGlass,halo,lamp,dial,wallGarden,shelf,mat,weave,nightRug,pools,edge} from './scenery'

// X runs from left to right. Negative Z is the window wall.
// All built-ins are outside the old 10 x 9 m (13 x 9 m extended) furnishing area.
export const wing=4, right=9, depth=14, stairX=7.51, landing=[6.97,2.42], doorZ=6.18
export const deskZ=-5.25, windowX=3.75
function floorPlan(extended){
 const left=-right-(extended?wing:0),width=right-left,center=(right+left)*.5
 const solids=[
  [stairX,-2.65,2.42,8.46], // stairs, upper landing and headroom
  [0,-6.32,3.35,1.36], // hearth or upstairs feature
  [left+1.22,-2.24,2.46,3.91], // upholstered nook and tea table
  [left+.81,-6.24,1.61,1.52],
  [left+.32,2.12,.64,2.6]
 ]
 if(extended)solids.push([-7.25,-6.498,3.12,1])
 const keepClear=[[0,6,2.45,2],[stairX,2.41,2.72,1.8]]
 return {left,width,center,solids,keepClear}
}
const plans=[floorPlan(false),floorPlan(true)]
export const plan=extended=>plans[+!!extended]

const wood=0x93502b,walnut=0x613423,chestnut=0xb87239,maple=0xe4a15e,linen=0xffeed1,
 brass=0xeeb346,pine=0x216d60,sea=0x449882,cobalt=0x436990,berry=0xbc4a35
const plank=[0xd89552,0xe3a365,0xe5a565,0xe7aa69,0xe5a261,0xdf9d58]
const pad=(g,c,x,y,z,w,h,d)=>box(g,c,x,y,z,w,h,d,true)

const openingStart=-3.6,openingEnd=1.6
function floor(g,p,layout,up,hall){
 const {left,center,width}=layout
 // Continue the entry hall under the tracking camera, past the threshold.
 const gap=stairX-1.056
 if(up){
  box(g,wood,(left+gap)/2,-.11,0,gap-left,.16,14)
  for(const [a,b] of [[-7,openingStart],[openingEnd,7]])box(g,wood,(gap+right)/2,-.11,(a+b)*.5,right-gap,.16,b-a)
  box(g,wood,8.78,-.11,-1,.44,.16,5.2)
 }else box(g,0x8d5431,center,-.11,0,width+.2,.16,14)
 box(hall,0x8d5431,center,-.11,11.5,width+.2,.16,9)
 for(let j=0;j<58;j++){
  const z=-6.8+j*.4
  let a=left
  const hole=up&&z>openingStart&&z<openingEnd
  const end=hole?gap:right
  if(hole)box(g,wood,8.78,-.045,z,.44,.09,.396)
  for(let i=0;a<end-.001;i++){
   const b=Math.min(end,a+(i===0?1.09+(j*1.76)%3.61:4.31))
   box(z>7?hall:g,plank[(i*5+7*j+Math.floor(j/4))%plank.length],(a+b)/2,-.045,z,b-a-.009,.09,.396)
   a=b
  }
 }
 mat(p,edge,center,0,width,14,.003)
 mat(p,up?nightRug:weave,0,-.61,5.89,4.87,.008)
 for(const x of [-windowX,windowX,...(left<-9?[-10.4]:[])])mat(p,pools,x+.37,-4.16,4.98,5.31,.009)
 // A short runner marks the way back outside without occupying the central aisle.
 const rug=up?cobalt:pine
 box(g,rug,0,.013,6.171,2.34,.022,1.553)
 for(let k of [-1,1]){
  box(g,brass,k*1.058,.027,6.171,.039,.008,1.416)
  box(g,brass,0,.027,6.171+k*.694,2.11,.008,.036)
  for(let j=0;j<2;j++)stick(g,linen,[k*.33,.031,5.819+j*.33],[0,.031,6.067+j*.33],.034)
 }
 for(const z of [6.97,7.16])box(g,walnut,center,.005,z,width,.018,.113)
 // A step down into the vestibule and a deeper carpet frame the doorway.
 for(const side of [-1,1]){
  const end=side<0?left:right,w=Math.abs(end)-1.23
  const x=(end+side*1.23)*.5
  box(hall,walnut,x,.141,7.188,w,.282,.286)
  pad(hall,chestnut,x,.288,7.18,w,.095,.381)
  box(hall,wood,x,.014,9.48,w,.026,4.48)
  for(let j=0;j<4;j++)box(hall,j%2?0x804331:0x864b32,x,.024,7.96+j*.952,w,.047,.934)
  box(hall,brass,1.019*side,.038,9.1,.034,.014,3.955)
 }
 box(hall,rug,0,.018,9.1,2.318,.032,3.979)
}
function shell(g,roof,layout,up){
 const {left,center,width}=layout
 const plaster=up?0xd6e9da:0xffe1af,paint=up?0x599297:0xac7042
 // The three long walls meet a real timber ceiling. No outside backdrop is in the view frustum.
 function wall(a,w){
  box(a,plaster,0,2.81,-.103,w+.22,5.8,.205)
  box(a,paint,0,.51,.022,w,1.02,.08)
  for(let i=0;i<w*2;i++)box(a,up?0x487c7e:wood,-w/2+.25+i*.5,.54,.064,.024,.83,.021)
  for(const [h,thickness,c] of [[.11,.21,walnut],[.975,.095,walnut],[1.046,.059,maple],[4.68,.18,wood],[4.83,.063,maple],[5.41,.315,walnut]]){
   box(a,c,0,h,.06,w+.05,thickness,.163)
  }
 }
 wall(group(g,center,0,-7),width)
 for(const x of [left+.13,-6.09,-1.74,1.74,6.09,right-.13,...(left<-9?[-8.46]:[])]){
  box(g,wood,x,2.76,-6.882,.229,5.52,.234)
  for(const y of [.22,4.48])box(g,walnut,x,y,-6.839,.32,.33,.286)
 }
 for(const i of [-1,1]){
  const x=i<0?left:right
  wall(group(g,x,0,4.5,-i*pi/2),23)
  for(const z of [-6.74,-3.57,.28,4.13,7.96,11.83]){
   box(g,wood,x-i*.086,2.76,z,.258,5.52,.222)
   stick(g,wood,[x-i*.098,4.21,z],[x-i*1.21,5.4,z],.146)
  }
  for(const z of [-4.77,-.518,2.11,5.56]){
   const a=group(g,x-i*.122,2.67,z,-i*pi/2)
   pad(a,walnut,0,0,0,.27,.727,.117)
   lamp(a,0,0,.244,.97)
  }
 }
 for(const z of [-6.73,-3.57,.28,4.13,7.96,11.83,15.61]){
  box(roof,walnut,center,5.42,z,width,.34,.288)
  box(roof,chestnut,center,5.247,z,width,.04,.202)
 }
 for(let i=0;i<width*2;i++)box(roof,i%3?0xe3ad73:0xeebd86,left+.25+i*.5,5.69,4.5,.496,.24,23.25)
 box(roof,wood,center,5.875,4.5,width+.25,.15,23.3)
}
function windowBay(g,p,x,up){
 const y=2.52,z=-6.87,a=group(g,x,y,z)
 pad(a,walnut,0,0,0,3.73,3.23,.199)
 valleyGlass(p,x,y,z+.119,3.4,2.88,x<-6?.05:x<0?.275:.55)
 for(const i of [-1,1]){
  box(a,chestnut,i*1.737,0,.136,.129,2.98,.108)
  box(a,linen,i*.81,0,.158,.061,2.86,.073)
  box(a,linen,0,.544*i,.153,3.35,.066,.074)
 }
 box(a,linen,0,0,.159,.115,2.97,.113)
 pad(a,wood,0,-1.491,.134,3.84,.176,.478)
 pad(a,maple,0,-1.385,.137,3.92,.066,.493)
 pad(a,walnut,0,1.699,.229,4.36,.105,.109)
 for(let i of [-1,1]){
  const drape=up?[0x314f75,0x4578a3,0x659bba,0x5285a6,0x335b84]:[0x164f4b,0x227568,0x53a189,0x368e79,0x1e6355]
  ball(a,brass,i*2.19,1.70,.23,.103)
  for(let j=0;j<5;j++){
   const dx=1.286+j*.154
   stick(a,drape[j],[i*dx,1.66,.33+j%2*.049],[i*(1.723+.044*j),-.298,.338],.132,.55)
   stick(a,drape[j],[i*(1.723+.044*j),-.298,.338],[i*(dx+.079),-1.52,.42+j%2*.061],.077,1.69)
  }
  ball(a,brass,i*1.816,-.297,.343,.232,.072,.129)
  stick(a,brass,[1.72*i,-.3,.448],[1.67*i,-.62,.529],.018)
  tube(a,brass,i*1.67,-.641,.526,.054,.162,.34)
 }
 for(let j=0;j<2;j++)wallGarden(g,x+(j?-1:1)*1.132,1.285,-6.56)
}
function cabinet(g,x,z,w,n=2,color=pine){
 pad(g,walnut,x,.51,z,w,1.014,.646)
 pad(g,chestnut,x,1.035,z,w+.13,.124,.754)
 for(let j=0;j<n;j++){
  const u=x+w*((j+.5)/n-.5)
  pad(g,color,u,.543,z+.336,w/n-.068,.81,.062)
  pad(g,color===pine?0x328974:0x6082a1,u,.54,z+.377,w/n-.209,.642,.033)
  ball(g,brass,u,.772,z+.421,.048)
 }
}
function tree(g,x,z,k){
 const a=group(g,x,0,z)
 a.scale.setScalar(k)
 tube(a,0xbc5835,0,.31,0,.32,.62,1.31,20)
 tube(a,0xf1b97d,0,.597,0,.445,.121,1,20)
 tube(a,0x633121,0,.666,0,.391,.016)
 for(let j=0;j<14;j++){
  const b=group(a,0,.596,0,j*2.4),h=.232+j*.076,r=.548-j*.027
  stick(b,0x417944,[0,0,0],[0,h,r],.031)
  ball(b,[0x20734b,0x77aa3c,0x4a9537,0x9ac442][j%4],0,h,r,.197,.404,.103,1).rotation.x=.68+r
 }
}
function lounge(g,p,left,up){
 const x=left+1.31,z=-2.19,seat=group(g,x,0,z,pi/2-.24)
 mat(p,weave,x+.1,z,3.79,4.21,.006)
 shadow(p,x,z,3.46,4.25)
 const fabric=up?cobalt:0x247c7e,soft=up?0x739fc1:0x50a58c
 pad(seat,walnut,0,.224,-.427,2.94,.273,1.01)
 pad(seat,fabric,0,.776,-.846,3.02,1.066,.311).rotation.x=-.112
 for(let i of [-1,1]){
  pad(seat,soft,i*.68,.517,-.36,1.349,.284,1.028)
  pad(seat,fabric,i*1.426,.539,-.372,.248,.67,1.13)
  const pillow=pad(seat,i<0?0xffc450:0xff8951,i*.942,.933,-.518,.658,.619,.274)
  pillow.rotation.set(-.19,0,i*.17)
  ball(seat,linen,i*.936,.946,-.375,.051)
 }
 const table=group(seat,0,0,.782)
 tube(table,walnut,0,.245,0,.108,.45,1,16)
 tube(table,wood,0,.068,0,.345,.095,1,24)
 tube(table,chestnut,0,.476,0,.542,.109,1,32)
 tube(table,maple,0,.529,0,.534,.036,1,32)
 tube(table,linen,.158,.648,.06,.085,.205,1.25,20)
 tube(table,walnut,.158,.752,.06,.102,.012)
 pad(table,berry,-.17,.59,-.044,.261,.071,.349).rotation.y=.33
 const side=group(g,left+.126,0,2.133,pi/2)
 cabinet(side,0,.19,2.38,3,fabric)
 shelf(side,-.409,1.112,.177,8)
 wallGarden(side,.792,1.254,.219)
 tree(g,left+.912,-6.01,1.24)
}


const ember=new T.MeshBasicMaterial({color:0xff5c12}),flame=new T.MeshBasicMaterial({color:0xffcf42})
const flameShape=new T.LatheGeometry([[.02,-1],[.76,-.83],[1,-.41],[.83,.12],[.42,.608],[.001,1]].map(([x,y])=>new T.Vector2(x,y)),12)
function hearth(g,p,walls){
 const a=group(g,0,0,-6.58),lit=group(p,0,0,-6.58)
 const stack=group(walls,0,0,-6.58)
 box(stack,0xd5935f,0,2.83,-.122,2.687,5.69,.576)
 for(let row=0;row<11;row++){
  const n=row%2?5:4
  for(let i=0;i<n;i++){
   const tint=[0xdeac72,0xc27650,0xb9613d,0xe19565,0xda9060][(i*2+row)%5]
   pad(stack,tint,2.688*((i+.5)/n-.5),2.208+row*.302,.176,2.688/n-.023,.281,.084)
  }
 }
 pad(a,walnut,0,.131,.357,3.314,.263,1.154)
 pad(a,0xf3b578,0,.297,.364,3.283,.113,1.096)
 pad(a,0x462421,0,.933,.322,2.872,1.309,.638)
 for(let k of [-1,1])for(let j=0;j<4;j++)pad(a,j%2?0xe4ac79:0xf2c596,k*1.162,.509+.322*j,.557,.487,.315,.459)
 for(let j=-5;j<=5;j++){
  const angle=j*.257
  pad(a,j%2?0xf0bb81:0xffd6a2,1.085*S(angle),.976+.746*C(angle),.584,.303,.493,.412).rotation.z=-angle
 }
 for(const [y,c,w] of [[1.995,walnut,3.28],[2.117,chestnut,3.49],[2.207,maple,3.46]])pad(a,c,0,y,.342,w,.114,.893)
 dial(stack,0,3.323,.26,.752)
 for(const k of [-1,1]){
  lamp(a,k*1.256,2.487,.534,.834)
  halo(lit,k*1.256,2.51,.728,1.66)
 }
 for(let i=-1;i<=1;i++)stick(a,0x70331c,[-.682,.454+i*.043,.54+i*.085],[.674,.443-i*.038,.59-i*.06],.092)
 const sparks=[]
 for(let i=0;i<9;i++){
  const x=i*.155-.62
  const f=group(lit,x,.493,.746)
  const h=.279+.28*C(x*2.13)+.124*S(i*4)
  mesh(f,flameShape,ember,0,h*.519,0,.149,h*.796,.083).rotation.z=S(i*4)*.39
  mesh(f,flameShape,flame,0,h*.337,.051,.083,h*.426,.067)
  sparks.push(f)
 }
 for(let i of [-1,1]){
  stick(a,0x6f3320,[0,.427,.883],[i*.694,.511,.841],.092)
  stick(a,0x412622,[i*.513,.32,.93],[i*.53,.612,.93],.034)
 }
 stick(a,0x402127,[-.72,.477,.951],[.72,.477,.951],.032)
 const glow=halo(lit,0,.821,1.013,3.93,0xff742b)
 shadow(p,0,-6.046,5.11,2.515)
 return t=>{
  for(let j=0;j<sparks.length;j++)sparks[j].scale.y=1+.199*S(6.68*t+j*1.27)+.145*S(11.31*t+j*2.98)
  glow.scale.setScalar(3.55+.151*S(7.69*t))
 }
}
function library(g,x,z,rows=5){
 cabinet(g,x,z,2.84,3,cobalt)
 pad(g,walnut,x,1.08+rows*.309,z-.158,2.82,rows*.632,.312)
 for(const k of [-1,1])box(g,wood,x+k*1.38,1.08+rows*.31,z+.086,.144,rows*.62,.471)
 for(let j=0;j<rows;j++){
  const y=1.14+.597*j
  shelf(g,x-(j%2?.449:.175),y,z+.098,j%2?12:16)
  if(j%2)wallGarden(g,x+.788,y+.161,z+.137)
 }
 pad(g,maple,x,1.16+rows*.601,z,3.013,.148,.714)
}
function bouquet(g,x,y,z,tint){
 const a=group(g,x,y,z)
 for(let i=0;i<7;i++){
  const b=group(a,0,0,0,i*2.4)
  const h=.188+.21*C(i*2)
  stick(b,0x4b842f,[0,-.862,0],[0,h,.383],.028)
  const bloom=group(b,0,h,.395)
  bloom.rotation.x=-.5
  for(let k=0;k<6;k++)ball(bloom,i%3?tint:linen,.11*C(k*pi/3),.11*S(k*pi/3),0,.082,.09,.057)
  ball(bloom,brass,0,0,.035,.083)
 }
}
function upstairs(g,p,goal){
 const conservatory=goal==='garden'
 if(goal==='read')library(g,0,-6.539)
 else{
  cabinet(g,0,-6.432,2.982,3,conservatory?pine:cobalt)
  if(conservatory){
   const a=group(g,0,1.082,-6.415)
   for(let k=-1;k<=1;k++){
    tree(a,k*.943,0,k?.76:1.13)
    bouquet(a,k*.943,k?1.267:1.949,.044,[0xf7676a,0xffad1b,0xc27cd3][k+1])
   }
   for(let x of [-windowX,windowX])for(let i of [-1,1]){
    const u=x+i*.947,y=i===1?3.16:3.61
    wallGarden(g,u,y,-6.173)
    for(let k of [-1,1])stick(g,brass,[u,4.693,-6.31],[u+.218*k,y,-6.173],.017)
   }
  }else{
   dial(g,0,2.987,-6.715,.793)
   const books=furniture(g,5);books.position.set(-.844,1.093,-6.369)
   wallGarden(g,.831,1.262,-6.463)
  }
 }
 for(let k of [-1,1]){
  const point=j=>[k*(.183+j*.716),4.644-.522*S(pi*j/8),-6.137]
  for(let j=0;j<=8;j++){
   const [x,y,z]=point(j)
   if(j)stick(g,walnut,point(j-1),point(j),.015)
   ball(g,j%2?0xffd65e:linen,x,y-.048,z,.076)
   halo(p,x,y-.055,z+.048,.974)
  }
 }
}
function staircase(g,p,up,walls){
 const x=stairX,a=group(g,x,0,1.48)
 const n=14,step=.389,rise=.295
 if(up){
  for(let k of [-1,1]){
   box(a,0x542f22,k*1.085,-2.25,-2.48,.102,4.5,5.266)
   box(a,0x4c2e23,0,-2.25,-2.48+k*2.641,2.21,4.5,.104)
  }
  box(a,walnut,0,-4.29,-2.48,2.21,.152,5.33)
  for(let j=0;j<13;j++){
   const z=-.08-j*.4,y=-.18-.294*j
   box(a,0x81452b,0,y-.155,z,2.1,.316,.41)
   box(a,chestnut,0,y,z,2.09,.072,.411)
   box(a,cobalt,0,y+.044,z,1.277,.022,.411)
   for(let k of [-1,1])box(a,brass,k*.538,y+.059,z,.034,.009,.409)
  }
 }else{
  // Cabinet doors and open bookshelves set into the side of the stairs.
  const alcove=group(a,-1.041,0,-3.511,-pi/2)
  for(let j=0;j<4;j++){
   const u=1.147-j*.779
   pad(alcove,walnut,u,.566,.021,.778,1.128,.075)
   pad(alcove,chestnut,u,.582,.074,.703,.975,.067)
   pad(alcove,wood,u,.582,.112,.586,.819,.031)
   ball(alcove,brass,u+.198*(j%2?1:-1),.847,.166,.041)
  }
  for(let j=0;j<3;j++){
   const u=.458+j*.429,y=1.142+j*.61
   pad(alcove,0x613425,u,y+.278,.029,2.061-j*.772,.592,.106)
   shelf(alcove,u,y,.149,14-j*5)
  }
  const landingTop=group(walls,x,0,1.48)
  box(landingTop,wood,0,2.042,-6.704,2.061,4.084,3.152)
  pad(landingTop,chestnut,0,4.099,-6.704,2.109,.093,3.152)
 }
 if(!up)for(let i=0;i<n;i++){
  const y=(i+1)*rise,z=-i*step
  box(a,wood,0,y*.5,z,2.061,y,step+.008)
  pad(a,chestnut,0,y,z,2.18,.073,step+.032)
  box(a,pine,0,y+.046,z,1.24,.025,step+.025)
  box(a,pine,0,y-rise*.5,z+step/2+.01,1.24,rise,.022)
  for(const k of [-1,1])box(a,brass,k*.55,y+.062,z,.031,.009,step+.03)
 }
 for(const k of [-1,1]){
  const dx=k*1.024
  for(let j=0;j<=n;j++){
   const h=up?0:j*rise,z=.147-j*step
   const cap=j%7===0
   box(a,cap?walnut:wood,dx,h+.615,z,cap?.154:.073,1.23,cap?.155:.071)
   if(cap){
    pad(a,maple,dx,h+1.21,z,.208,.131,.204)
    ball(a,brass,dx,h+1.384,z,.12)
   }
  }
  stick(a,walnut,[dx,1.186,.17],[dx,1.186+(up?0:n*rise),-n*step+.147],.092)
 }
 if(up)box(a,walnut,0,1.18,-n*step+.147,2.088,.138,.165)
 const z=2.448
 box(g,up?cobalt:pine,x,.019,z,2.147,.028,1.32)
 for(let k of [-1,1])stick(g,linen,[x+k*.29,.041,z+(up?-.142:.142)],[x,.041,z+(up?.105:-.105)],.036)
 shadow(p,x,1.464,3.34,1.565)
}

// The builder uses an overhead plan with low walls to keep every tile accessible.
const drafting=new T.ShaderMaterial({
 vertexShader:'varying vec2 q;void main(){q=uv*360.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
  varying vec2 q;
  void main(){
   vec2 g=abs(fract(q+0.5)-0.5)/max(fwidth(q),vec2(.001));
   float line=1.-smoothstep(0.,.96,min(g.x,g.y));
   float tint=1.-.51*smoothstep(6.,29.,length(q-180.));
   gl_FragColor=vec4((vec3(.018,.066,.061)+.009*line)*tint,1.);
   #include <colorspace_fragment>
  }`
})
const plane=new T.PlaneGeometry(1,1)
function planView(p,layout){
 const {left,center,width}=layout,g=group(p)
 const bg=mesh(p,plane,drafting,0,-5,0,360,360)
 bg.rotation.x=-pi/2;bg.castShadow=bg.receiveShadow=false
 for(const k of [-1,1]){
  const x=k<0?left:right
  pad(g,walnut,x,.106,0,.243,.32,14.27)
  pad(g,maple,x,.29,0,.178,.048,14.154)
  pad(g,walnut,center,.106,k*7,width,.32,.24)
  pad(g,maple,center,.29,k*7,width,.041,.155)
 }
 batch(g,false)
}
export function room(p,wide,up,goal){
 const layout=plan(wide),{left}=layout
 const play=group(p),editor=group(p),g=group(p),walls=group(play),roof=group(play)
 const ground=group(p)
 floor(ground,p,layout,up,walls)
 shell(walls,roof,layout,up)
 const accent=group(play)
 for(const x of [-windowX,windowX,...(wide?[-10.4]:[])])windowBay(walls,accent,x,up)
 const flicker=up?null:hearth(g,p,walls)
 if(up)upstairs(g,p,goal)
 lounge(g,p,left,up)
 staircase(g,p,up,walls)
 if(wide){
  const shelves=group(g,-7.25,0,-6.514)
  library(shelves,0,0,4)
  mat(p,nightRug,-6.637,-.608,4.33,4.32,.007)
 }
 // A compact landscape print and sconces above the sofa.
 const a=group(walls,left+.18,2.562,-2.136,pi/2)
 pad(a,walnut,0,0,0,1.744,1.415,.143)
 pad(a,linen,0,0,.089,1.583,1.258,.061)
 pad(a,0x83d1dc,0,0,.137,1.339,1.011,.029)
 ball(a,brass,.279,.183,.17,.163,.163,.026)
 for(let k of [-1,1])ball(a,k<0?pine:sea,k*.272,-.297,.164,.384,.196,.024)
 for(let i of [-1,1]){
  const x=i<0?left:right
  const fringe=group(walls,i*5.818,4.6,-6.441)
  for(let j=0;j<9;j++){
   const dx=.099*S(j*1.78),h=-j*.152
   stick(fringe,0x407038,[dx,h,0],[.099*S((j+1)*1.78),h-.156,0],.023)
   for(let k of [-1,1])ball(fringe,j%2?0x659536:0x4c7837,dx+k*.123,h-.14,.056,.112,.182,.052,1).rotation.z=.714*k
  }
  for(const z of [-4.77,-.518,2.11,5.56])halo(accent,x-i*.546,2.694,z,1.995)
 }
 batch(walls,false);batch(roof,false);batch(g);batch(ground,false)
 planView(editor,layout)
 return (editing,t)=>{
  play.visible=!editing;editor.visible=editing
  flicker?.(t)
 }
}
