import * as T from 'three'
import {birdhouse,furniture,names} from './art'

// Isometric portraits are taken from the same meshes used for building.
const portraits=new Map()
export function catalogue(renderer,ids){
 const missing=ids.filter(i=>!portraits.has(i))
 if(!missing.length)return
 const stage=new T.Scene(),view=new T.OrthographicCamera(-1,1,1,-1,.01,80)
 const key=new T.DirectionalLight(0xffe4c1,2.36)
 key.position.set(-3,6,4)
 stage.add(key,new T.HemisphereLight(0xfffaff,0xf7c1a1,1.94))
 const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio(),cast=renderer.shadowMap.enabled
 try{
  renderer.shadowMap.enabled=false;renderer.setPixelRatio(1);renderer.setSize(144,144,false)
  for(const id of missing){
   const turn=typeof id==='string'&&id.startsWith('nest')
   const obj=turn?birdhouse(stage,true):furniture(stage,id)
   if(turn)obj.rotation.y=Number(id.slice(4))*Math.PI/2
   const bounds=new T.Box3().setFromObject(obj),at=bounds.getCenter(new T.Vector3())
   view.position.copy(at).add(new T.Vector3(12,10.65,21));view.lookAt(at);view.updateMatrixWorld()
   const ext=bounds.applyMatrix4(view.matrixWorldInverse).getSize(new T.Vector3())
   view.zoom=1.91/Math.max(ext.x,ext.y);view.updateProjectionMatrix()
   renderer.render(stage,view)
   portraits.set(id,renderer.domElement.toDataURL());stage.remove(obj)
  }
 }finally{renderer.shadowMap.enabled=cast;renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false)}
}
export const portraitOf=id=>'<img class="miniature" alt="" src="'+portraits.get(id)+'"><span>'+names[id]+'</span>'

// Render face badges once using the actual joints and materials from the playable cast.
export function castPortraits(renderer,girl,bear,fairy,boy,neighbors){
 const stage=new T.Scene(),light=new T.DirectionalLight(0xfff3d5,2.45)
 light.position.set(-4,6,5)
 stage.add(light,new T.HemisphereLight(0xfffaff,0xffd7b5,1.82))
 const size=renderer.getSize(new T.Vector2()),shadows=renderer.shadowMap.enabled,faces={}
 try{
  renderer.shadowMap.enabled=false;renderer.setSize(128,128,false)
  for(const [name,joint,r,y] of [['girl',girl.head,.47,.065],['boy',boy.head,.457,.062],['bear',bear.head,.594,.067],['fairy',fairy.f,.369,.063],...Object.entries(neighbors).map(([id,n])=>[id,n.head,n.r,n.y])]){
   const model=joint.clone()
   model.position.set(0,0,0);model.scale.setScalar(1);model.rotation.y=.18
   const view=new T.OrthographicCamera(-r,r,r,-r,.01,10)
   view.position.set(0,y,4)
   stage.add(model);renderer.render(stage,view);stage.remove(model)
   faces[name]='<img class="face '+name+'" alt="" src="'+renderer.domElement.toDataURL()+'">'
  }
 }finally{renderer.shadowMap.enabled=shadows;renderer.setSize(size.x,size.y,false)}
 return faces
}

export function nestPreview(renderer,rotation){
 const id='nest'+rotation
 catalogue(renderer,[id])
 return '<img class="nest-preview" alt="鸟屋朝向 '+rotation*90+' 度" src="'+portraits.get(id)+'">'
}
