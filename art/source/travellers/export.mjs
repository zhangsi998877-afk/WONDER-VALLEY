import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {buildSync} from '../../../WonderValley/node_modules/esbuild/lib/main.js'
import {createRequire} from 'node:module'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const require=createRequire(import.meta.url)
globalThis.FileReader=class{
 readAsArrayBuffer(blob){blob.arrayBuffer().then(result=>{this.result=result;this.onloadend()})}
}
const src=`
import {traveller,jogRate} from './travellers.js'
import * as T from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
export async function make(id){
 const actor=traveller(id),model=actor.root,joints=[]
 model.userData={authoring:'Wonder Valley / Sculta 0.6.0',rig:'rigid joint hierarchy'}
 model.traverse(p=>{
  if(p.isMesh)p.material=new T.MeshStandardMaterial({vertexColors:true,roughness:p.parent.name.startsWith('eye')?.25:.72})
  else if(p!==model)joints.push(p)
 })
 const animations=[]
 for(const [name,duration] of [['Idle',4.3],['Walk',4*Math.PI/10.8],['Jump',.84],['Wave',2.1],['Run',1/jogRate]]){
  const tracks=[],frames=name==='Run'?96:Math.ceil(duration*30),times=[]
  const poses=joints.map(()=>({rotation:[],position:[],scale:[]}))
  for(let j=0;j<=frames;j++){
   const u=j/frames,t=u*duration
   times.push(t)
   const jump=name==='Jump'?4*u*(1-u)*.91:0
   if(name==='Run')actor.update(t,1,0,false,1,(u+.25)*2*Math.PI)
   else actor.update(t,name==='Walk'?1:0,jump,false)
   if(name==='Wave'){
    const blend=T.MathUtils.smoothstep(Math.min(u,1-u),0,.21)
    const arm=model.getObjectByName('armR'),fore=model.getObjectByName('foreR')
    arm.rotation.z+=blend*(2.04+.33*Math.sin(t*10)-arm.rotation.z)
    fore.rotation.x-=blend*.42
   }
   for(const [k,b] of joints.entries()){
    const pose=poses[k]
    pose.rotation.push(...b.quaternion.toArray());pose.position.push(...b.position.toArray());pose.scale.push(...b.scale.toArray())
   }
  }
  for(const [k,b] of joints.entries())for(const [key,values] of Object.entries(poses[k])){
   const rot=key==='rotation',n=rot?4:3
   for(let j=0;j<=frames;j++){
    const blend=name==='Run'?Number(j===frames):T.MathUtils.smoothstep(j/frames,.83,1)
    for(let a=0;a<n;a++)values[n*j+a]+=blend*(values[a]-values[n*frames+a])
    if(rot)new T.Quaternion().fromArray(values,n*j).normalize().toArray(values,n*j)
   }
   const Type=rot?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
   tracks.push(new Type(b.name+'.'+(rot?'quaternion':key),times,values))
  }
  animations.push(new T.AnimationClip(name,duration,tracks).optimize())
 }
 actor.update(0,0,0)
 const glb=await new GLTFExporter().parseAsync(model,{binary:true,animations,trs:true})
 const loaded=await new GLTFLoader().parseAsync(glb,'')
 if(loaded.animations.length!==5)throw Error('clips')
 const mixer=new T.AnimationMixer(loaded.scene)
 for(const clip of loaded.animations){
  const action=mixer.clipAction(clip).play()
  mixer.setTime(clip.duration*.443)
  const box=new T.Box3().setFromObject(loaded.scene)
  if(!Number.isFinite(box.min.x)||box.getSize(new T.Vector3()).y<1.6||box.max.y>3.28)throw Error('bounds')
  if(clip.name==='Jump'&&box.min.y<.5)throw Error('jump missing')
  if(clip.name==='Wave'&&loaded.scene.getObjectByName('armR').rotation.z<1.5)throw Error('wave missing')
  action.stop()
 }
 return new Uint8Array(glb)
}
`
const compiled=buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/../../../WonderValley'},write:false,bundle:true,platform:'node',format:'cjs'}).outputFiles[0].text
const m={exports:{}};new Function('module','exports','require',compiled)(m,m.exports,require)
fs.mkdirSync('../../models',{recursive:true})
for(const id of ['girl','boy']){
 const glb=await m.exports.make(id)
 fs.writeFileSync('../../models/'+id+'.glb',glb)
 console.log(id,glb.length,'bytes, reimported and sampled 5 animation clips')
}
