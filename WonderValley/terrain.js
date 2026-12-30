import {verges} from './verges'
import {turfMaterial,brook} from './brush'
import {archHeight,onPier} from './layout'
import {stick} from './art'
import * as T from 'three'
import {group,mesh,ball,box,tube,batch,pi,S,C} from './art'
import {extent,tracks,river,bridges,wet,places,elevation,groves,clearings} from './layout'

let seed=97
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const size=extent*2,res=4096,px=res/size
// A closed skirt with a rounded shoulder, an irregular fringe and a dark underside.
// Share the indexed rings between trees, including the lower face seen looking up.
const bough=new T.BufferGeometry()
{
 const pos=[],idx=[],sides=24
 for(const [r,y,bend] of [[0,.62,0],[.43,.29,.16],[.77,-.04,.54],[.93,-.26,1],[.79,-.32,.8],[0,-.26,0]]){
  const base=pos.length/3
  for(let i=0;i<sides;i++){
   const a=2*pi*i/sides,tip=C(8*a)+.46*S(3*a)+.27*C(5*a)
   const radius=r*(1+.126*tip*bend)
   pos.push(radius*C(a),y-.089*tip*bend,radius*S(a))
   const k=base+i,n=base+(i+1)%sides
   if(base){
    if(base>sides)idx.push(k-sides,n-sides,k)
    if(r)idx.push(k,n-sides,n)
   }
  }
 }
 bough.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 bough.setIndex(idx)
 bough.computeVertexNormals()
}
function meadow(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=res
 const c=canvas.getContext('2d',{willReadFrequently:true})
 c.scale(px,px);c.translate(extent,extent)
 c.lineJoin=c.lineCap='round'
 function stroke(d,w,col){
  c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(d))
 }
 for(const d of tracks)stroke(d,5.8,'white')
 const mask=c.getImageData(0,0,res,res).data
 const road=(x,z)=>mask[4*(Math.floor((z+extent)*px)*res+Math.floor((x+extent)*px))+3]>0
 c.fillStyle='#99be57';c.fillRect(-extent,-extent,size,size)
 function wash(x,z,r,col){
  const g=c.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
 }
 for(const [x,z,r] of groves)wash(x,z,r*1.7,'#387753ef')
 for(const [x,z,r] of [[-95,-37,44],[87,-34,36],[86,51,37],[-9,65,42],[0,-7,21]]){
  wash(x,z,r,x<-80?'#276556ff':x>80?'#aac44ded':'#b1d05fcf')
 }
 for(let i=0;i<2300;i++){
  const x=rand()*size-extent,z=rand()*size-extent,r=1.5+rand()*9
  wash(x,z,r,i%2?'#36814b4a':'#e4de7444')
 }
 for(let i=0;i<33000;i++){
  c.fillStyle=i%2?'#276c4510':'#fff48014'
  c.beginPath();c.ellipse(rand()*size-extent,rand()*size-extent,rand()*2.5,rand()*.91,rand(),0,pi*2);c.fill()
 }
 for(const d of tracks)stroke(d,2.66,'#83974f')
 for(const d of tracks)stroke(d,2.42,'#d1b374')
 for(const d of tracks)stroke(d,2.16,'#e3c389')
 for(const [x,z,w,h] of [[-12,-95,10,6],[34,92,7,3],[8,-27,3,1.7]]){
  c.fillStyle='#d9b57d';c.beginPath();c.ellipse(x,z,w,h,0,0,pi*2);c.fill()
 }
 for(let i=0;i<185000;i++){
  c.fillStyle=['#fff6bc39','#5a673526','#41602425','#ffffc939'][i%4]
  c.fillRect(rand()*size-extent,rand()*size-extent,rand()*.26+.04,.06+rand()*.065)
 }
 let bank=''
 for(let z=-extent;z<=extent;z++)bank+=(bank?'L':'M')+river(z)+' '+z
 stroke(bank,10.9,'#76a44b');stroke(bank,9.5,'#a6b26d');stroke(bank,8.9,'#8c9a72')
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return {tex,road,wash}
}
function stream(p,block){
 const water=new T.BufferGeometry(),points=[],idx=[],colors=[]
 for(let i=0;i<=size;i++){
  const z=i-extent,x=river(z)
  for(let j=0;j<7;j++){
   points.push(x+(j-3)*1.4,.022,z)
   colors.push(...new T.Color([0x92ddc6,0x54c8c2,0x3eb7c2,0x36abbb,0x3eb7c2,0x54c8c2,0x92ddc6][j]).toArray())
   const n=i*7+j
   if(i&&j)idx.push(n-8,n-1,n-7,n-7,n-1,n)
  }
 }
 water.setAttribute('position',new T.Float32BufferAttribute(points,3));water.setAttribute('color',new T.Float32BufferAttribute(colors,3));water.setIndex(idx);water.computeVertexNormals()
 mesh(p,water,brook(),0,0,0).castShadow=false
 const waves=group(p),banks=group(p)
 for(let j=0;j<1260;j++){
  let z=rand()*size-extent,x=river(z)
  const offset=rand()*7.6-3.8,w=rand()*.37+.09,d=.014+rand()*.026
  if(j%6===0)box(waves,0xb8fffa,x+offset,.039,z,w,.005,d)
  if(j%3||bridges.some(b=>Math.abs(z-b)<2.7))continue
  let sign=j%2?-1:1,r=.13+rand()*.53
  const rockX=x+sign*(4.1+rand()*.55)
  if(!onPier(rockX,z))ball(banks,[0x8d9d90,0x94a795,0xb4b29d,0xb4b7aa][j%4],rockX,.02,z,r,r*.7,r*.79,1)
  if(j%5===0)for(let i=0;i<9;i++){
   const u=x+sign*(4.3+rand()),v=z+rand()*1.65,h=.56+rand()*.6
   if(!onPier(u,v))tube(banks,0x73a241,u,.26,v,.072,h,0,4)
  }
 }
 for(const z of bridges){
  const x=river(z),bridge=group(banks,x,0,z)
  for(let j=-15;j<=15;j++){
   const dx=j*.35,y=archHeight(dx)
   const plank=box(bridge,[0xc7814c,0xad643f,0xd7955f][(j+15)%3],dx,y-.04,0,.353,.155,3.86,true)
   plank.rotation.z=Math.atan(-.055*dx)
  }
  for(const side of [-1,1]){
   const rz=side*1.89
   for(let j=-3;j<=3;j++){
    const a=j*1.74,y=archHeight(a)
    tube(bridge,0x8e4d2c,a,y+.51,rz,.132,1.22,1,10)
    tube(bridge,0xffc468,a,y+1.016,rz,.153,.095,1,10)
    tube(bridge,0xc67a44,a,y+1.134,rz,.135,.12,.69,10)
    if(Math.abs(j)===3){
     tube(bridge,0xffefad,a,y+1.32,rz,.165,.36,1,6)
     tube(bridge,0x20605b,a,y+1.58,rz,.28,.21,0,6)
     ball(bridge,0xffb538,a,y+1.706,rz,.067)
    }
   }
   for(let j=-12;j<12;j++){
    const a=j*.441,b=a+.441
    for(const h of [.44,.93])stick(bridge,h>.6?0xb76939:0x814327,[a,archHeight(a)+h,rz],[b,archHeight(b)+h,rz],h>.6?.098:.056)
    const dx=(a+b)/2,y=archHeight(dx)
    const stone=box(bridge,[0x927265,0xba9376,0xb18c7c,0xc39a7c][(j+12)%4],dx,y-.229,rz,.451,.42,.39,true)
    stone.rotation.z=-.055*dx
    if(Math.abs(dx)>2.3)box(bridge,0x897674,dx,(y-.45)*.5,rz,.45,Math.max(.1,y-.23),.36)
   }
   block(x,z+1.89*side,10.6,.17)
  }
 }
 batch(waves,false);batch(banks)
 return waves
}
function woodland(p,road,block,wash){
 const trees=group(p),flowers=group(p),rocks=group(p)
 const planted=[]
 function clear(x,z,margin=0){
  return !(Math.max(Math.abs(x),Math.abs(z))<24||wet(x,z,2)||road(x,z)||
   places.some(([,a,b])=>(x-a)**2+(z-b)**2<(8+margin)**2)||
   clearings.some(([,a,b,r])=>(x-a)**2+(z-b)**2<(r+margin)**2))
 }
 function plant(x,z,k,pine,birch){
  // The two market houses already cover these plots. Consume the usual pine
  // rotation and palette variation. Reserve its spacing so all other trees stay in place.
  if(pine&&Math.abs(z+101)<3.5&&Math.abs(Math.abs(x+12)-15)<4){
   rand();rand();planted.push([x,z]);return
  }
  const y=elevation(x,z)
  wash(x,z,k*3.2,'#114939cf')
  block(x,z,k*.64,k*.64)
  const a=group(trees,x,y,z,rand()*pi)
  a.scale.setScalar(k)
  tube(a,birch?0xf1dfba:0x855335,0,1.71,0,.31,3.65,.59,7)
  if(pine){
   const palette=rand()<.5?[0x155947,0x267952,0x3d9056,0x69ac57,0x95c95a]:[0x145452,0x206b5c,0x298269,0x48975f,0x79b758]
   const width=1+.15*C(x*3.6+z),lean=.056*S(x-z)
   for(let j=0;j<5;j++){
    const r=Math.max(.78,width*(1.99-.28*j)),h=j===4?2.6:2.16
    const layer=mesh(a,bough,palette[j],lean*j,1.96+j*.94,0,r,h,r*.96)
    layer.rotation.set(.047*S(j+x),j*.54,.06*C(z+j))
   }
  }else{
   if(birch)for(let i=0;i<4;i++)tube(a,0x544e3a,0,.4+i*.62,0,.298-i*.023,.08+rand()*.095,1,7)
   const pal=birch?[0xc59031,0xe3af36,0xefcc4c,0xffdf6a]:rand()>.5?[0x378551,0x5a9942,0x76b34a,0x9fc850]:[0x30744c,0x428a40,0x629f31,0x85b538]
   for(let j=0;j<5;j++)ball(a,pal[Math.min(j,3)],j===4?0:C(j*1.6),3.28+.33*j,j===4?0:S(j*1.6),1.61,1.42,1.64,1)
   for(let j=0;j<8;j++){
    const t=j*2.4,h=2.99+j*.32,r=2.02-.013*j*j
    ball(a,pal[Math.floor(j/2)],C(t)*r,h,S(t)*r,.91,.84,.92,1)
    if(!(j%2))stick(a,birch?0xd6c7a7:0x75472c,[0,1.5,0],[C(t)*r,h,S(t)*r],.135,.56)
   }
  }
  planted.push([x,z])
 }
 for(const [a,b,r] of groves){
  for(let j=0;j<r*r*.083;j++){
   const t=rand()*pi*2,d=Math.sqrt(rand())*r,x=a+C(t)*d,z=b+S(t)*d
   if(!clear(x,z)||Math.hypot(x-47,z-33)<11||planted.some(([u,v])=>(x-u)**2+(z-v)**2<11))continue
   plant(x,z,.79+rand()*.81,x<-62&&z<20||z<-70||x>90&&z<40,x<-60&&z>=20)
  }
 }
 for(let i=0;i<156;i++){
  const x=rand()*250-125,z=rand()*250-125
  if(!clear(x,z,3))continue
  const k=.35+rand()**3*1.95
  if(k>.55)block(x+k*.35,z+k*.11,k*2.5,k*1.68)
  for(let j=0;j<3;j++){
   const r=k/(1+j*.64),a=x+k*j*.62,b=z+S(j)*k*.58
   const rock=ball(rocks,[0x82908a,0x9ca595,0xb1b7a2][j],a,elevation(a,b),b,r,r*.84,r*.83,1)
   rock.rotation.y=i;rock.rotation.z=S(i)*.32
  }
 }
 // Small islands of flowers leave long, open sightlines between them.
 for(let i=0;i<720;i++){
  const a=rand()*270-135,b=rand()*270-135
  if(wet(a,b,1)||Math.hypot(a,b)<22||clearings.some(([,x,z,r])=>Math.hypot(a-x,b-z)<r*.85))continue
  const hue=[0xffedb2,0xffbc37,0xe09fea,0xfff8f2][i%4]
  for(let j=0;j<13;j++){
   const x=a+rand()*4-2,z=b+rand()*2-1
   if(road(x,z)||wet(x,z,.2))continue
   const h=.14+rand()*.26,y=elevation(x,z)
   tube(flowers,j%2?0x8cad40:0x6e9b3f,x,y+h*.43,z,.065,h,0,4).rotation.z=rand()-.5
   if(j%4===0)ball(flowers,hue,x,y+h,z,.08,.073,.08,2)
  }
 }
 for(const [x,z] of [[-19,8],[-17,-3],[16,-1],[7,-12],[10,16],[-8,-7],[-7,14],[19,7],[-20,17],[-21,-13]]){
  for(let i=0;i<24;i++){
   const a=x+rand()*4-2,b=z+rand()*1.4
   if(road(a,b))continue
   const h=.12+rand()*.18
   tube(flowers,0x74a436,a,h*.44,b,.062,h,0,4).rotation.z=rand()-.5
   if(i%6===0)ball(flowers,i%4?0xffc955:0xfffee6,a,h,b,.079,.066,.079,2)
  }
 }
 // Low, overlapping leaf masses tie the orchard and the riverbanks to the ground.
 // Use a separate, deterministic pattern to preserve tree and stone placement.
 for(const [x,z,r] of [[-14,-9,2.3],[24,-23,2.4],[-37,8,1.65],[-35,-4,1.9],
   [14,-26,1.64],[-41,7.7,1.25],[-42,-2,1.52],[-54,8,1.9],[-54,-2,1.7],
   [-8,-12,1.7],[6,-9,1.39],[-4,-19,1.5],[-11,-23,2.4],[17,-18,2.1],
   [-20,-99,1.52],[-4,-99,1.75],[81,-38,1.67],[95,-35,1.8],[28,88,1.56],[40,89,1.62]]){
  for(let j=0;j<9;j++){
   const t=j*2.4+x,k=r*(.33+.1*C(t*3)),u=x+.78*r*S(t),v=z+.44*r*C(t)
   if(road(u,v)||wet(u,v,.4))continue
   const y=elevation(u,v)
   wash(u,v,k*1.9,'#234a36df')
   ball(trees,[0x3c8539,0x71a92e,0x5a9429,0x84b43d][j%4],u,y+.13*k,v,k*1.18,k*.87,k,1)
   for(let n=0;n<3;n++){
    const a=t+2.09*n
    ball(trees,n===0?0x9ac743:0x77a937,u+.66*k*C(a),y+.51*k,v+.62*k*S(a),k*.54,k*.44,k*.51,1)
    if(j%3===0)ball(flowers,n===1?0xff8265:0xffdf8c,u+.87*k*C(a),y+.85*k,v+.81*k*S(a),.07,.059,.066,1)
   }
  }
 }
 batch(trees);batch(rocks);batch(flowers,false,true)
}
export function terrain(p,block){
 const {road,tex,wash}=meadow()
 const geo=new T.PlaneGeometry(size,size,size,size).rotateX(-pi/2),v=geo.attributes.position
 for(let i=0;i<v.count;i++)v.setY(i,elevation(v.getX(i),v.getZ(i)))
 geo.computeVertexNormals()
 const turf=turfMaterial(tex)
 const ground=mesh(p,geo,turf,0,0,0)
 ground.castShadow=false
 const waves=stream(p,block)
 woodland(p,road,block,wash)
 verges(p,wash)
 for(const [x,z,r] of [[-14,-9,5],[24,-23,5],[-37,8,4],[-35,-4,4],[14,-26,4],[-30.78,.15,4],[8,-31,7],[89,-39,5]])wash(x,z,r,'#1d5434bf')
 return {ground,waves}
}

