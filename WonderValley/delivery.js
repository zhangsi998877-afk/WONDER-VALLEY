import {group,furniture,batch,clear} from './art'
import {doorZ} from './home'
import {pathTo} from './route'

// Delivery is cosmetic. The approved destination is the only saved desk position.
export function makeDelivery(scene,ben){
 const cart=group(scene)
 let journey=null
 function cancel(){
  if(!journey)return
  ben.root.visible=journey.visible
  clear(cart);journey=null
 }
 function plan(target,items,free){
  const src=items.find(o=>o.key===target.key&&o.f===target.f)
  const others=items.filter(o=>o.key!==target.key)
  const from=src?[src.x,src.z]:[0,doorZ],to=[target.x,target.z]
  const canWalk=(x,z)=>free(x,z,target.f,others)
  if(!canWalk(...from)||!canWalk(...to))return null
  const path=pathTo(from,to,canWalk)
  return path?[from,...path]:null
 }
 function start(points){
  if(points.length<=1)return
  const obj=furniture(cart,1);obj.scale.setScalar(.82);batch(obj)
  journey={points,age:0,visible:ben.root.visible};ben.root.visible=true
 }
 function tick(dt){
  if(!journey)return false
  const {points}=journey,n=points.length-1
  journey.age+=dt
  const u=Math.min(1,journey.age/Math.max(.65,n*.085))
  const index=u*n,k=Math.min(n-1,Math.floor(index)),a=points[k],b=points[k+1]
  const x=a[0]+(b[0]-a[0])*(index-k),z=a[1]+(b[1]-a[1])*(index-k)
  ben.root.position.set(x,0,z);ben.root.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])
  cart.position.set(x,1.91*Math.min(1,Math.sin(Math.PI*u)*4),z)
  if(u>=1){cancel();return true}
  return false
 }
 return {cancel,plan,start,tick,get active(){return !!journey}}
}
