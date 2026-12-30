import {traveller} from '../../../WonderValley/travellers'
import * as T from 'three'

// Each row is one full left/right cycle. The first frame is foot strike.
// Angles are in world sagittal space, not accumulated parent rotations.
const styles=[
 {name:'轻快小跑',desc:'小步快频，手肘轻摆',rate:1.76,lean:7,sway:2.5,twist:6,arm:32,elbow:59,flap:9,
  hip:[579,567,563,568,576,586,602,620,639,648,636,606],
  thigh:[-33,-30,-19,-3,14,22,18,5,-16,-34,-44,-42],
  calf: [ -3, 14, 24,27,37,59,74,76,65, 39, 13, -5],
  foot: [ -5,  0,  0, 6,25,46,58,49,31, 14,  1, -7]},
 {name:'俯身冲刺',desc:'重心前移，大幅摆臂',rate:1.98,lean:20,sway:3.1,twist:12,arm:55,elbow:76,flap:12,
  hip:[565,551,547,564,588,611,627,646,666,678,658,611],
  thigh:[-43,-34,-11,14,32,35,21,-7,-40,-67,-76,-64],
  calf: [ -4, 18, 27,33,54,82,99,91, 66, 32,  5,-15],
  foot: [  2,  0,  3,21,43,69,82,65, 41, 17, -3,-11]},
 {name:'蹦跳跑',desc:'抬膝蹬地，腾空更高',rate:1.36,lean:4,sway:5.5,twist:8,arm:44,elbow:57,flap:21,
  hip:[584,559,549,566,591,615,639,681,726,746,720,651],
  thigh:[-36,-34,-14, 8,24,30,19,-10,-41,-62,-64,-50],
  calf: [  1, 22, 26,25,46,74,87, 89, 64, 35, 12, -6],
  foot: [  2,  0,  3,16,47,74,85, 75, 50, 28, 12,  1]},
 {name:'飞机跑',desc:'双臂展开，左右倾斜',rate:1.62,lean:14,sway:8,twist:4,arm:0,elbow:10,flap:0,
  hip:[581,571,565,571,587,612,634,647,664,673,654,615],
  thigh:[-37,-30,-14, 4,21,31,27,10,-15,-38,-51,-48],
  calf: [ -5, 17, 23,25,42,68,87,86, 67, 42, 10, -9],
  foot: [ -4,  0,  1,11,34,57,71,65, 42, 19,  2, -8]}
]
export {styles}
const rad=Math.PI/180,tau=2*Math.PI, sin=Math.sin,cos=Math.cos
function curve(a,u,scale=rad){
 const n=a.length,x=(u%1)*n,i=Math.floor(x),f=x-i
 const b=a[i],c=a[(i+1)%n],m=(c-a[(i+n-1)%n])/2,k=(a[(i+2)%n]-b)/2
 return (b+f*(m+f*(3*(c-b)-2*m-k+f*(2*(b-c)+m+k))))*scale
}
export function runner(sex){
 const actor=traveller(sex),j={}
 actor.root.traverse(o=>{if(o.isGroup)j[o.name]=o})
 const {body,head,tail,bag}=j
 const shoeVerts=['L','R'].map(k=>{
  const points=[]
  j['shoe'+k].traverse(o=>{
   if(!o.isMesh)return
   const p=o.geometry.attributes.position
   for(let i=0;i<p.count;i++)points.push(new T.Vector3().fromBufferAttribute(p,i))
  })
  // Keep only support points so exact contact is cheap even on a phone.
  const support=new Set()
  for(let a=-.55;a<1.95;a+=.025)for(const tilt of [-.16,0,.16]){
   const d=new T.Vector3(tilt,cos(a),-sin(a))
   let best=Infinity,chosen
   for(const p of points){const h=p.dot(d);if(h<best){best=h;chosen=p}}
   support.add(chosen)
  }
  return [...support]
 })
 const feet=[new T.Vector3(),new T.Vector3()]
 function pose(idx,t,old=false){
  const p=styles[idx],u=(t*p.rate+0.354)%1,phase=tau*u
  if(old){actor.update(t,1);actor.root.updateMatrixWorld(true)}
  else{
   const hit=(u*2)%1,push=sin(phase*2-.2),cycle=cos(phase-.31),sway=sin(phase+.6)
   const lean=(p.lean+1.65*push)*rad, bank=rad*p.sway*(idx===3?sin(Math.PI*(t*p.rate+.354)+.64):sway)
   body.rotation.set(lean,-p.twist*rad*cycle,bank,'YXZ')
   body.position.set((idx===3?.041:.018)*sway,.61,0)
   head.rotation.set(-lean*.82+.021*sin(2*phase-1.32),p.twist*.72*rad*cycle,-bank*.61+.012*sin(phase-.4),'YXZ')
   tail.rotation.set(-.22+(.15+idx*.015)*sin(2*phase-1.15),.13*sin(phase-.72),.042*cycle)
   bag.rotation.set(-.062+.064*sin(2*phase-1.65),.035*sway,-.044*cycle)
   bag.position.y=.366+.018*cos(2*phase-.26)
   for(const [i,k] of ['L','R'].entries()){
    const side=i*2-1,w=(u+.5*i)%1
    const thigh=curve(p.thigh,w),shin=curve(p.calf,w),ankle=curve(p.foot,w)
    const a=cos(tau*(w-.035))-.19*sin(tau*(w-.025))
    j['eye'+k].scale.y=1-.94*Math.exp(-(((t%3.18-2.77)/.052)**2))
    // Cancel the chest twist before posing the legs. Keep knees in separate lanes.
    const leg=j['leg'+k]
    leg.quaternion.copy(body.quaternion).invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(thigh,side*.037,side*.039,'ZXY')))
    j['shin'+k].rotation.x=shin-thigh
    j['shoe'+k].rotation.x=ankle-shin
    const arm=j['arm'+k],fore=j['fore'+k]
    if(idx===3){
     arm.rotation.set(.26+.14*side*cycle,.31*side,side*(1.28+.09*sin(phase*2-.45)),'YXZ')
     fore.rotation.set(.04,.05*side,-side*.13)
    }else{
     const front=(1-a)/2
     arm.rotation.set(rad*(p.arm*a+13)-lean,side*rad*(4-14*front),side*rad*(p.flap+4*sin(tau*w+.41)),'YXZ')
     fore.rotation.set(-rad*(p.elbow+front*14+9*sin(tau*w-.32)),0,-side*.07)
    }
   }
   // Combine the hip curve with a support constraint sampled on both soles.
   actor.root.updateMatrixWorld(true)
   let yFloor=-Infinity
   for(let i=0;i<2;i++){
    const e=j[i?'shoeR':'shoeL'].matrixWorld.elements
    for(const v of shoeVerts[i])yFloor=Math.max(yFloor,-e[13]-e[1]*v.x-e[5]*v.y-e[9]*v.z)
   }
   const target=curve(p.hip,hit,.001)-.61
   const offset=Math.max(yFloor,target)
   body.position.y+=offset
   actor.root.updateMatrixWorld(true)
  }
  for(let i=0;i<2;i++)feet[i].setFromMatrixPosition(j[i?'shoeR':'shoeL'].matrixWorld)
  return feet
 }
 return {root:actor.root,pose}
}
