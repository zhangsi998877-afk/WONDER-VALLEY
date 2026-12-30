const path=require('path'),fs=require('fs')
process.chdir(__dirname)
const bundle=require('../../../WonderValley/node_modules/esbuild').buildSync({entryPoints:['run.js'],bundle:true,platform:'node',write:false,nodePaths:[path.resolve('../../../WonderValley/node_modules')]}).outputFiles[0].text
const m={exports:{}}
new Function('module','exports','require',bundle)(m,m.exports,require)
const {styles,runner}=m.exports
for(let sex of ['girl','boy']){
 const a=runner(sex),j=a.root.getObjectByName('body'),shoe=a.root.getObjectByName('shoeL')
 for(let i=0;i<4;i++){
 let ys=[],speeds=[],maxstep=0,prev
 for(let f=0;f<=240;f++){
  const phase=f/240,t=(phase+1-.354)/styles[i].rate
  a.pose(i,t)
  if(f%5===0&&f<120)ys.push(Math.round(1000*j.position.y))
  if(prev!==undefined)maxstep=Math.max(maxstep,Math.abs(j.position.y-prev));prev=j.position.y
  if(f%10===0&&f<90)speeds.push(Math.round(1000*shoe.matrixWorld.elements[14]))
 }
 console.log(sex,i,ys.join(' '),'step',maxstep.toFixed(4),'Z',speeds.join(' '))
 }
}
