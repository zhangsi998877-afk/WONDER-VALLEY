const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const path=require('path'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-gpu-sandbox']})
 try {
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,600))})
 await p.addInitScript(()=>{
  let calls=0,tris=0
  for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   const gl=WebGL2RenderingContext.prototype,draw=gl[name]
   gl[name]=function(...args){
    calls++
    if(args[0]===4)tris+=args[name.includes('Arrays')?2:1]*(name.endsWith('Instanced')?args.at(-1):1)/3
    return draw.apply(this,args)
   }
  }
  window.read=()=>{let result={calls,tris};calls=tris=0;return result}
 })
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||__dirname+'/index.html')).href)
 await p.click('#play');await p.waitForSelector('#hud')
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
 const measure=async name=>{
  const values=await p.evaluate(async ()=>{
   let times=[],last
   for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)
   for(let j=0;j<3;j++){
    read()
    let start=performance.now()
    for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)
    times.push(Math.round((performance.now()-start)/12*10)/10)
    last=read()
   }
   return [last.calls/12,Math.round(last.tris/12),times]
  })
  console.log(name,JSON.stringify(values))
 }
 await measure('yard')
 await click('talk');await measure('dialog');await click('close')
 await click('map');await click('go4');await measure('grove')
 await click('map');await click('home');await measure('room')
 }finally{await b.close()}
})()
