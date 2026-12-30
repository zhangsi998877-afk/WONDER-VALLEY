// Bake the accepted A cycle in model space, including its measured sole correction.
// Use the shared rig for both avatars, keeping blinking independent from locomotion.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const game=path.resolve('../../../WonderValley')
const bundle=require(game+'/node_modules/esbuild').buildSync({entryPoints:['run.js'],bundle:true,platform:'node',write:false,nodePaths:[game+'/node_modules']}).outputFiles[0].text
const m={exports:{}}
new Function('module','exports','require',bundle)(m,m.exports,require)
const {styles,runner}=m.exports
const rate=styles[0].rate,n=96
const joints=['body','head','tail','bag',...['L','R'].flatMap(side=>['arm','fore','leg','shin','shoe'].map(name=>name+side))]
function bake(sex){
 const a=runner(sex),rig=joints.map(name=>a.root.getObjectByName(name))
 const frames=[]
 for(let i=0;i<n;i++){
  a.pose(0,(1-.354+i/n)/rate)
  const values=[rig[0].position.x,rig[0].position.y,rig[3].position.y,...rig.flatMap(o=>o.quaternion.toArray())]
  assert(values.every(Number.isFinite))
  frames.push(values.map(v=>Math.round(v*100000)))
 }
 return frames
}
const frames=bake('girl')
assert.deepEqual(frames,bake('boy'))
fs.writeFileSync(game+'/jog.json',JSON.stringify({rate,joints,frames},null,0)+'\n')
console.log('Baked',n,'frames at',rate,'cycles/sec for both avatars')
