const path=require('node:path'),assert=require('node:assert/strict')
process.chdir(__dirname)
const game=path.resolve('../../../WonderValley')
const js=require(game+'/node_modules/esbuild').buildSync({stdin:{contents:"export {runner} from './run';export {traveller,jogRate} from '../../../WonderValley/travellers'",resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,nodePaths:[game+'/node_modules']}).outputFiles[0].text
const m={exports:{}}
new Function('module','exports','require',js)(m,m.exports,require)
const {traveller,runner,jogRate}=m.exports
for(const sex of ['girl','boy']){
 const ref=runner(sex),a=traveller(sex),b=traveller(sex)
 const pairs=[]
 a.root.traverse(o=>{if(o.isGroup&&o!==a.root&&!o.name.startsWith('eye'))pairs.push([o,ref.root.getObjectByName(o.name),b.root.getObjectByName(o.name)])})
 let maxAngle=0,maxDist=0
 for(let i=0;i<=384;i++){
  const t=i/(384*jogRate)
  ref.pose(0,t)
  a.update(t,1,0,false,1,(t*jogRate+.604)*2*Math.PI)
  for(const [o,r] of pairs){
   maxAngle=Math.max(maxAngle,o.quaternion.angleTo(r.quaternion))
   maxDist=Math.max(maxDist,o.position.distanceTo(r.position))
  }
 }
 assert(maxDist<.002&&maxAngle<.005)
 for(const args of [[0,0,false],[1,.45,false],[1,0,true],[1,0,false]]){
  a.update(.1,1,0,false,1)
  a.update(.24,...args,args[1]===.45?1:0)
  b.update(.24,...args)
  for(const [o,,r] of pairs){
   assert(o.position.distanceTo(r.position)<1e-6)
   assert(o.quaternion.angleTo(r.quaternion)<1e-6)
  }
 }
 console.log(sex,'385 samples, max deviation',maxDist,'m',maxAngle,'rad. Idle, airborne, wave, walk OK')
}
