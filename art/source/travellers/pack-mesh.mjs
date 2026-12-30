// Compact the strict Sculta GLB outputs by joint and finish. No engine is needed at runtime.
import fs from 'node:fs'
import {Vector3,Matrix4,Matrix3,Quaternion} from '../../../WonderValley/node_modules/three/build/three.module.js'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const data={}
for(const sex of ['girl','boy']){
 const src=fs.readFileSync(sex+'.glb')
 const len=src.readUInt32LE(12), gl=JSON.parse(src.toString('utf8',20,len+20)),bin=src.subarray(len+28)
 function read(id){
  const a=gl.accessors[id],view=gl.bufferViews[a.bufferView],offset=bin.byteOffset+(view.byteOffset||0)+(a.byteOffset||0)
  const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
  return new Type(bin.buffer,offset,a.count*(a.type==='VEC3'?3:1))
 }
 const sets={}
 for(const node of gl.nodes){
  if(!node.extras.sculta.watertight||node.extras.sculta.non_manifold_edges)throw Error(node.name)
  const [joint,name]=node.name.split('_')
  // Runtime hands have three poses. Keep the separately modelled watch.
  if(joint.startsWith('fore')&&['wrist','palm','finger','thumb'].includes(name))continue
  const style=['lock','cap','tuft','fringe'].includes(name)?'hair':joint.startsWith('eye')?'glass':name==='face'?'skin':'cloth'
  const key=joint+'_'+style
  const g=sets[key]??={v:[],i:[]}
  const prim=gl.meshes[node.mesh].primitives[0],P=read(prim.attributes.POSITION),N=read(prim.attributes.NORMAL),I=read(prim.indices)
  const matrix=new Matrix4().compose(new Vector3(...(node.translation||[0,0,0])),new Quaternion(...(node.rotation||[0,0,0,1])),new Vector3(...(node.scale||[1,1,1])))
  const normals=new Matrix3().getNormalMatrix(matrix)
  const pos=new Vector3(),normal=new Vector3()
  const base=gl.materials[prim.material].pbrMetallicRoughness.baseColorFactor.slice(0,3)
  const start=g.v.length/12
  for(const idx of I)g.i.push(start+idx)
  for(let j=0;j<P.length;j+=3){
   const {x,y,z}=pos.fromArray(P,j).applyMatrix4(matrix)
   normal.fromArray(N,j).applyNormalMatrix(normals)
   let col=base.slice()
   // Warm cheek paint feathered into the head; soft local shadows under locks and hems.
   if(style==='skin'){
    const cheek=Math.exp(-(((Math.abs(x)-.205)/.083)**2+((y-1.326)/.045)**2))*Math.min(1,Math.max(0,z*6))
    const ao=1-.18*Math.max(0,Math.min(1,(y-1.48)*11))
    col=col.map((v,i)=>v*ao*(1-[0,.38,.29][i]*cheek))
   }
   if(style==='hair')col=col.map(v=>v*(.72+.33*Math.min(1,Math.max(0,(y-1.23)*1.85))))
   if(name==='anorak')col=col.map(v=>v*(1-.18*Math.max(0,1-Math.abs(y-1.045)*10)))
   for(let k=0;k<3;k++){const q=Math.round(pos.getComponent(k)*14000);g.v.push(q&255,q>>8&255)}
   for(let k=0;k<3;k++)g.v.push(Math.round(normal.getComponent(k)*127)&255)
   for(const c of col)g.v.push(Math.round(Math.sqrt(Math.min(1,c))*255))
  }
 }
 for(const [k,g] of Object.entries(sets)){
  if(g.v.length/12>65535)throw Error(k)
  sets[k]=[Buffer.from(g.v).toString('base64'),Buffer.from(Uint16Array.from(g.i).buffer).toString('base64')]
 }
 data[sex]=sets
 console.log(sex,gl.nodes.length,'parts',gl.nodes.reduce((n,m)=>n+m.extras.sculta.tris,0),'triangles',Object.keys(sets).length,'draws')
}
fs.writeFileSync('../../../WonderValley/traveller-mesh.json',JSON.stringify(data))
