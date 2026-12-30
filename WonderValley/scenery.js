import {panorama,wind} from './brush'
import * as T from 'three'
import {ball,box,group,tube,stick,mesh,pi,C,S,shadow} from './art'

const oak=0x904b2b,walnut=0x5f3227,honey=0xe7a246,linen=0xffefbf,lagoon=0x21766b
const smooth=(x)=>T.MathUtils.smoothstep(x,0,1)
function paper(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}
const glow=paper(96,96,c=>{
 const g=c.createRadialGradient(48,48,0,48,48,48)
 for(const [k,a] of [[0,1],[.065,.89],[.16,.48],[.39,.17],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,96,96)
})
const halos=new Map()
function halo(p,x,y,z,w,col=0xffb132){
 if(!halos.has(col))halos.set(col,new T.SpriteMaterial({map:glow,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 const s=new T.Sprite(halos.get(col));s.scale.setScalar(w);s.position.set(x,y,z);p.add(s)
 return s
}
const spills=new Map()
export function glowLamp(p,x,z,blue){
 const col=blue?0x48dff8:0xffab32
 if(!spills.has(col))spills.set(col,new T.MeshBasicMaterial({map:glow,color:col,blending:T.AdditiveBlending,transparent:true,opacity:.74,depthWrite:false}))
 const spot=mesh(p,floorPlane,spills.get(col),x,.031,z,2.98,2.98)
 spot.rotation.x=-pi/2;spot.castShadow=spot.receiveShadow=false
 halo(p,x,.812,z+.064,2.09,col)
}
function lamp(g,x,y,z,k=1){
 const a=group(g,x,y,z);a.scale.setScalar(k)
 tube(a,0xffe491,0,0,0,.19,.419,.91,8)
 for(const j of [-1,1])tube(a,walnut,0,j*.217,0,.227,.064,1,8)
 for(let j=0;j<4;j++)tube(a,0x78452e,.137*C(.785+j*pi/2),0,.137*S(.785+j*pi/2),.018,.443)
 tube(a,lagoon,0,.34,0,.289,.19,.21,8);ball(a,honey,0,.46,0,.064)
}
function garland(g,a,b,h,z,n,sag){
 const at=i=>[a+(b-a)*i/n,h-sag*S(i*pi/n),z]
 for(let j=0;j<n;j++){
  stick(g,walnut,at(j),at(j+1),.017)
  let [x,y]=at(j+.5)
  tube(g,[0xffb721,0xd34936,0x329789,0xffe6a7][j%4],x,y-.21,z,.23,.42,0,3).rotation.z=pi
 }
}
function dial(p,x,y,z,r){
 const a=group(p,x,y,z);a.scale.setScalar(r)
 for(const [radius,col,d] of [[1.06,walnut,0],[1,honey,.07],[.89,linen,.105]])tube(a,col,0,0,d,radius,.08,1,36).rotation.x=pi/2
 for(let i=0;i<12;i++){
  let b=i*pi/6;box(a,oak,.74*S(b),.74*C(b),.17,.052,i%3?.1:.19,.036).rotation.z=-b
 }
 for(const [u,v] of [[-.37,.32],[.46,.49]])stick(a,walnut,[0,0,.22],[u,v,.22],.048)
 ball(a,honey,0,0,.24,.094)
}
export function landmarks(p,g,mill,tower,board){
 // The clock and pennants read from street level as well as from the bridge.
 dial(tower,0,6.87,2,1.21)
 for(let i=1;i<4;i++){
  const face=group(tower,0,0,0,i*pi/2)
  dial(face,0,6.87,1.78,1.21)
  for(const side of [-1,1])box(face,oak,side*1.55,2.71,1.704,.2,5.42,.18)
  for(const h of [1.68,4.02]){
   box(face,walnut,0,h,1.745,1.24,1.66,.14)
   box(face,0x5f9dad,0,h,1.832,1.02,1.43,.074)
   box(face,linen,0,h,1.892,.067,1.46,.06)
   box(face,linen,0,h+.17,1.892,1.07,.067,.06)
   box(face,oak,0,h-.86,1.804,1.43,.14,.36)
  }
 }
 for(let j of [-1,1]){
  lamp(tower,1.42*j,2.08,2,.83)
  halo(p,1.42*j,2.05,-21.79,1.24)
  for(let k=0;k<4;k++)box(tower,0xb5784f,j*1.54,k*.21+.111,1.8,.32,.19,.26,true)
 }
 garland(g,-3.3,3.3,3.2,-19.6,13,.65)
 for(let i=0;i<16;i++){
  let a=group(mill,0,0,0,pi*i/8)
  box(a,oak,0,2.27,1.849,.087,4.53,.086).rotation.x=-.115
  for(let j=0;j<3;j++)box(a,[0xc48754,0xac6741,0xba794e][(j+i)%3],0,.154+.256*j,2.079-.029*j,.791,.234,.146,true)
 }
 for(let j=0;j<6;j++){
  const a=group(mill,0,2.36,0,j*pi/3)
  box(a,walnut,0,0,1.83,1.21,1.67,.167,true)
  for(const i of [-1,1]){
   for(const k of [-1,1])box(a,k>0?0x79c0c1:0x39828a,i*.241,k*.319,1.94,.43,.576,.047)
   box(a,lagoon,i*.791,0,1.77,.29,1.45,.154,true)
  }
  box(a,oak,0,-.77,1.97,1.45,.15,.478,true)
  for(let m=-4;m<5;m++){ball(a,0x589534,m*.151,-.62,2.043,.154,.163,.136,1);ball(a,m%2?linen:0xea745a,m*.148,-.5,2.105,.09)}
 }
 for(let j=0;j<7;j++){
  const r=2.12-.28*j
  tube(mill,j%2?0xb84026:0xde6135,0,6.906+j*.39,0,r,.419,1-.341/r,20)
 }
 ball(mill,honey,0,9.486,0,.149)
 // Canopy supported by the timetable posts and the existing platform rail.
 for(let side of [-1,1]){
  box(board,lagoon,side*.819,1.5,0,.18,3,.181,true)
  stick(board,oak,[side*.82,2.11,0],[side*1.57,2.88,0],.081)
  lamp(board,side*1.32,2.22,0,.82)
  box(board,0x216455,0,3.14,side*.56,4.67,.19,1.36).rotation.x=side*.255
  box(board,honey,0,2.95,side*1.18,4.74,.127,.145)
  for(let j=-7;j<=7;j++)box(board,j%2?0xc34229:linen,j*.312,2.759,side*1.18,.309,.262,.088,true)
 }
 dial(board,0,2.83,1.29,.525)
 for(let j=0;j<7;j++)box(board,j%2?0xc48755:0xe0a166,0,.014,-.83+.278*j,4.29,.062,.271)
 for(let j=0;j<3;j++){
  const bag=group(board,-.53+.42*j,.207+j*.015,.314,j*.19)
  box(bag,[oak,lagoon,0xba4933][j],0,0,0,.384,.342,.368,true)
  for(let s of [-1,1])box(bag,0xe2ab5f,.112*s,0,0,.029,.35,.385)
  box(bag,walnut,0,.199,0,.17,.055,.063,true)
 }
}
function arch(p,g){
 const pillar=[0x777991,0x9b96a9,0x827d91,0xa29eaf,0x868b9f]
 const z=-1.69
 // Brass mobile suspended inside the arch, with a different drop on each chain.
 for(let i=-3;i<=3;i++){
  const x=-16+i*.469,h=2.31+Math.sqrt(4-(x+16)**2)
  const y=3.254-.26*Math.abs(i)+.169*S(i*2.58)
  stick(g,honey,[x,h,z+.137],[x,y,z+.137],.011)
  const r=i===0?.259:.115
  for(let j=0;j<4;j++){
   const a=j*pi/2
   stick(g,0xffdf7f,[x,y,z+.137],[x+C(a)*r,y+S(a)*r*1.53,z+.137],r*.337,.04)
  }
  halo(p,x,y,z+.206,r*5.2,0xffba4b)
 }
 for(const j of [-1,1]){
  const x=-16+j*2
  for(let i=0;i<5;i++)box(g,pillar[i],x,.228+.456*i,z,.71,.45,.842,true)
  for(let y of [.183,2.174])box(g,0x747384,x,y,z,.982,.335,1.08,true)
  lamp(g,x,1.79,z+.633,1.12)
  halo(p,x,1.79,z+.863,2.61)
 }
 for(let i=0;i<15;i++){
  let a=pi*(i+.5)/15,x=-16+2*C(a),y=2.32+2*S(a)
  const k=group(g,x,y,z);k.rotation.z=a
  box(k,pillar[i%5],0,0,0,i===7?1.021:.761,.429,.897,true)
  for(let j=0;j<6;j++)ball(k,j%3?0x387876:0x518b56,.378+.072*S(i+j),.19*C(j*2),.387*S(j*5),.216,.156,.189,1)
  if(i%3===1)ball(k,0xffb349,0,0,.479,.121,.091,.046,1)
 }
 for(let i=0;i<17;i++){
  let u=i*.932
  ball(g,i%2?0x9895a6:0xbbb5b4,-16+.4*S(u),.006,-4.55+i*.448,.826,.059,.32,1)
 }
 for(let i=0;i<35;i++){
  let x=-16+(i%2?1:-1)*(1.83+.74*C(i*2.1)+.88*S(i*.56)**2),zz=-2.67+(i%18)*.408,h=.27+.492*(1+C(i*2.7))*.5
  if(Math.abs(x+16)<1.48&&zz>2)continue
  let cool=i%3!==1
  tube(g,0xc9effa,x,h*.45,zz,.096,h*.945,.71,8)
  ball(g,cool?0x1bb8c8:0xaa7edf,x,h,zz,h*.52,h*.319,h*.52)
  ball(g,cool?0x9dfff5:0xffb3fa,x,h*.931,zz,h*.535,.046,h*.535)
  for(let j=0;j<5;j++)ball(g,0xc8ffff,x+h*.32*C(1.26*j),h*1.247,zz+h*.32*S(1.26*j),.041,.03,.044,1)
  if(h>.58)halo(p,x,h,zz+.18,1.63,cool?0x24faff:0xf276ee)
 }
}
export function forest(p,g){
 arch(p,g)
 const mist=paper(512,512,c=>{
  c.translate(256,256)
  const grad=c.createRadialGradient(0,120,18,0,30,224)
  for(const [t,v] of [[0,'#a1fffc'],[.38,'#4cd8ea'],[.72,'#6261ce'],[1,'#694aae00']])grad.addColorStop(t,v)
  c.fillStyle=grad;c.fillRect(-256,-256,512,512)
  for(let j=0;j<64;j++){
   c.fillStyle='#fff5df';c.beginPath()
   c.arc(145*S(j*2.4),143*C(j*.938),.8+j%3*.48,0,pi*2);c.fill()
  }
 })
 const curtain=mesh(p,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:mist,transparent:true,depthWrite:false,fog:false}),-16,2,-2.17,5.19,5.78)
 curtain.castShadow=curtain.receiveShadow=false
 const blueStar=halo(p,-16.96,.98,3.19,2.4,0x32faff),goldStar=halo(p,-15.04,.98,3.19,2.4,0xffc23a)
 const pos=[]
 for(let i=0;i<120;i++)pos.push(-16+C(i*2.4)*(1+i%6*.728),.32+((i*71)%103)/27,1+S(i*2.4)*4.7)
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const lights=new T.Points(geo,new T.PointsMaterial({map:glow,color:0xffda6d,size:.206,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 p.add(lights)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 return function(t,x,z,inside,sky,sun,fill,rim,fog,beacon){
  x-=p.position.x;z-=p.position.z
  blueStar.visible=goldStar.visible=beacon.visible
  const twilight=inside?0:smooth((8.8-Math.hypot(x+16,z-2.2))/5.4)
  curtain.visible=twilight>.12&&z>-.99
  curtain.material.opacity=twilight*smooth((z+.99)/2.55)*(.86+.075*S(t*1.31))
  lights.visible=twilight>.03;lights.material.opacity=twilight
  if(!reduced){lights.position.y=.15*S(t*1.24);lights.position.x=.21*C(t*.65)}
  sky.material.uniforms.twilight.value=twilight
  fog.color.setHex(0x93bdd8).lerp(dusk,twilight);fog.density=.0098+twilight*.054
  sun.color.setHex(inside?0xffe3bc:0xffedce).lerp(moon,twilight);sun.intensity=inside?1.96:2.74-1.09*twilight
  fill.color.setHex(inside===2?0xd0eaff:inside?0xfff4de:0xd4e9ff).lerp(blue,twilight);fill.intensity=inside?1.62:1.39-.13*twilight
  fill.groundColor.setHex(inside?0xffcb94:0xf6c4a8).lerp(bounce,twilight)
  rim.color.setHex(inside===2?0xffebcb:0xffe4b2).lerp(peach,twilight);rim.intensity=inside?1.42:1.38+.52*twilight
 }
}
const dusk=new T.Color(0x846498),moon=new T.Color(0xb5c8ff),blue=new T.Color(0x92adff),bounce=new T.Color(0x686eba),peach=new T.Color(0xffbc7e)


const floorPlane=new T.PlaneGeometry(1,1)
function floorMap(draw){
 const tex=paper(1024,1024,draw);tex.anisotropy=4
 return new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
}
const weave=floorMap(c=>{
 c.translate(512,512)
 for(const [r,col] of [[492,'#60361655'],[481,'#163e40'],[471,'#4b9083'],[457,'#30746e'],[405,'#e8ae5d'],[395,'#ffeabc'],[388,'#aa533a'],[353,'#fff0bc'],[347,'#418476'],[337,'#f0bf78'],[327,'#ffe6b1'],[265,'#eeaf69'],[258,'#f5c98d'],[137,'#e7a358'],[130,'#fff0be'],[120,'#286961']]){
  c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,pi*2);c.fill()
 }
 for(let j=0;j<72;j++){
  c.rotate(pi/36)
  c.fillStyle='#ffda91';c.beginPath();c.ellipse(0,431,7,19,.56,0,pi*2);c.fill()
  c.fillStyle='#fff0bf';c.beginPath();c.arc(0,370,5,0,pi*2);c.fill()
  if(j%6===0){c.fillStyle='#ffcd67';c.beginPath();c.ellipse(0,68,10,30,0,0,pi*2);c.fill()}
 }
 c.fillStyle='#ffce68';c.beginPath();c.arc(0,0,27,0,pi*2);c.fill()
 c.globalCompositeOperation='source-atop'
 for(let i=-500;i<500;i+=4){c.fillStyle='#5d371b15';c.fillRect(-512,i,1024,1.6)}
})
const pools=floorMap(c=>{
 c.transform(1,0,.31,1,-155,0);c.filter='blur(16px)'
 const g=c.createLinearGradient(0,0,0,1024)
 g.addColorStop(0,'#ffffcbb0');g.addColorStop(1,'#ffeb9022')
 c.fillStyle=g;for(let i=0;i<2;i++)for(let j=0;j<2;j++)c.fillRect(197+326*i,40+474*j,301,435)
})
const edge=floorMap((c,w,h)=>{
 for(let i=0;i<4;i++){
  const g=c.createLinearGradient(0,0,0,109);g.addColorStop(0,'#4e1e0e96');g.addColorStop(.37,'#5b281734');g.addColorStop(1,'#4a1b1200')
  c.fillStyle=g;c.fillRect(0,0,w,109);c.transform(0,1,-1,0,w,0)
 }
})
function mat(p,finish,x,z,w,d,level){
 const m=mesh(p,floorPlane,finish,x,level,z,w,d);m.rotation.x=-pi/2;m.castShadow=m.receiveShadow=false
 m.renderOrder=-3
}
const nightRug=floorMap((c,w,h)=>{
 c.translate(w/2,h/2)
 const ring=(r,color)=>{c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,pi*2);c.fill()}
 for(const [r,k] of [[493,'#43221755'],[480,'#283854'],[465,'#fbd287'],[454,'#326785'],[410,'#efbd68'],[398,'#ffe7af'],[376,'#346e83'],[327,'#264668'],[310,'#6ba2a2'],[300,'#315478']])ring(r,k)
 for(let j=0;j<48;j++){
  c.rotate(pi/24)
  c.fillStyle='#ffeaaf';c.beginPath();c.ellipse(0,431,8,15,.49,0,pi*2);c.fill()
  if(j%3===0){
   c.fillStyle='#fac775';c.beginPath();c.moveTo(0,201);c.lineTo(16,232);c.lineTo(0,268);c.lineTo(-16,232);c.closePath();c.fill()
   c.fillStyle='#bce6cf';c.beginPath();c.arc(0,351,10,0,pi*2);c.fill()
  }
 }
 for(let j=0;j<8;j++){
  c.rotate(pi/4)
  c.fillStyle=j%2?'#efac54':'#ffe3a1';c.beginPath();c.moveTo(-42,0);c.lineTo(0,j%2?142:194);c.lineTo(42,0);c.fill()
 }
 ring(54,'#ffefb2');ring(34,'#fea937')
 for(let i=-465;i<465;i+=5){c.fillStyle='#fff5a812';c.fillRect(-Math.sqrt(465**2-i*i),i,2*Math.sqrt(465**2-i*i),1.6)}
})
function wallGarden(g,x,y,z){
 const a=group(g,x,y,z)
 tube(a,0xad4b24,0,0,0,.153,.281,1.37)
 tube(a,0xffb578,0,.113,0,.234,.067)
 for(let j=0;j<7;j++){
  const b=group(a,0,.135,0,j*2.4)
  ball(b,j%2?0x39825c:0x94b844,0,.038,.146,.067,.065,.186,1).rotation.x=-.387
  ball(b,j%3?0xff8462:linen,0,.161,.141,.057,.071,.067,1)
 }
}
function shelf(g,x,y,z,n=7){
 box(g,oak,x,y,z,n*.134+.12,.066,.316)
 for(let i=0;i<n;i++){
  const dx=x+(i-(n-1)*.5)*.134,h=.265+i%4*.069
  box(g,[0xcc5330,0x368373,honey,0x466793][i%4],dx,y+h*.5+.033,z,.123,h,.228)
  box(g,linen,dx,y+.129,z+.116,.096,.026,.024)
 }
}
// The panes share the outside panorama but look towards different hills.
const panes=new Map()
const glassView=new T.MeshBasicMaterial({map:panorama})
const morning=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 uniforms:{seconds:wind},
 vertexShader:'varying vec2 st;void main(){st=uv;vec3 q=position;q.x+=.38*(1.-uv.y);q.z+=.81*(1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',
 fragmentShader:`
  varying vec2 st; uniform float seconds;
  void main(){
   float band=smoothstep(.02,.16,st.x)*(1.-smoothstep(.82,.98,st.x));
   band*=.32+.68*smoothstep(.0,.095,abs(st.x-.51));
   float mist=band*smoothstep(.0,.78,st.y)*(.16+.02*sin(.8*seconds+st.x*8.));
   gl_FragColor=vec4(1.,.84,.57,mist);
  }`
})
// Use separate crops of the valley for adjacent windows.
export function valleyGlass(p,x,y,z,w,h,offset){
 const key=[w,h,offset].join('/')
 if(!panes.has(key)){
  const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,offset+uv.getX(i)*.202,.089+uv.getY(i)*.548)
  panes.set(key,geo)
 }
 const pane=mesh(p,panes.get(key),glassView,x,y,z)
 const shaft=mesh(p,floorPlane,morning,x,y-.41,z+.41,w,h+.86,3.35)
 pane.castShadow=pane.receiveShadow=shaft.castShadow=shaft.receiveShadow=false
 shaft.renderOrder=1
}
export {halo,lamp,dial,wallGarden,shelf,mat,weave,nightRug,pools,edge}
