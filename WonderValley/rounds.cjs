// Exercise the same actors and colliders as the actual town, at deterministic time steps.
const assert=require('node:assert/strict')
module.exports=async page=>{
 const script=require('esbuild').buildSync({
  stdin:{contents:`
   import * as T from 'three'
   import {village} from './village'
   import {makeNeighbors,neighbors} from './neighbors'
   import {actor,fairy,group} from './art'
   import {valley,blocks,places} from './world'
   const outside=group(),ben=actor(outside,true),spark=fairy(outside)
   valley(outside);makeNeighbors(outside)
   const people={...neighbors,benny:ben,fairy:{root:spark.f}}
   const daily=village(outside,people,ben,spark,group(ben.body))
   window.measure=(id,obstacle)=>{
    const [,x,z]=places[id==='fairy'?4:id==='benny'?0:people[id].place]
    const data={x,z},p=people[id].root.position
    const solids=obstacle?[...blocks,[x+.23,z-1.81,.78,.6]]:blocks
    daily.refresh(data,solids,true)
    const start=p.clone()
    let path=0,still=0,returnPath=0,min=10,max=0,hits=0,stops=[]
    let stationary=false
    for(let i=0;i<1200;i++){
     const talk=i>=80&&i<200,prev=p.clone()
     daily.tick(1/30,data,talk?id:'',i/30)
     if(id==='fairy')daily.fairySpot(x,z,0)
     const step=p.distanceTo(prev)
     if(talk)still+=step
     else{
      path+=step
      if(i>=200)returnPath+=step
      if(step<.00001&&!stationary)stops.push([+(p.x-x).toFixed(2),+(p.z-z).toFixed(2)])
      stationary=step<.00001
     }
     if(solids.some(([a,b,w,d])=>Math.abs(a-p.x)<w/2+.359&&Math.abs(b-p.z)<d/2+.359))hits++
     const distance=Math.hypot(x-p.x,z-p.z)
     max=Math.max(distance,max);min=Math.min(distance,min)
    }
    return {path,still,returnPath,min,max,hits,stops}
   }
  `,resolveDir:process.cwd()},bundle:true,minify:true,write:false,loader:{'.jpg':'dataurl','.webp':'dataurl'}})
 await page.goto('about:blank')
 await page.addScriptTag({content:script.outputFiles[0].text})
 for(const id of ['benny','otto','pippa','finn','fairy','detour']){
  const res=await page.evaluate(id=>measure(id==='detour'?'benny':id,id==='detour'),id)
  console.log(id,JSON.stringify(res))
  assert.equal(res.still,0)
  assert(res.min>.81&&res.max<2.8)
  assert.equal(res.hits,0)
  assert(res.path>8&&res.returnPath>6)
  if(id!=='fairy'&&id!=='detour')assert(new Set(res.stops.map(a=>a.join())).size>=4)
 }
 console.log('PASS: 40s at each site, pause, resume, detour and collision bounds')
}
