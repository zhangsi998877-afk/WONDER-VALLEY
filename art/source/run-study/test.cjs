const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'../../proofs/奔跑试选'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:840}})
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 const url=pathToFileURL(path.resolve('四套跑姿.html')).href
 await p.goto(url)
 const click=label=>p.getByRole('button',{name:label,exact:true}).click({timeout:3000})
 const frame=()=>p.locator('#board').evaluate(el=>el.toDataURL('image/jpeg',.5))
 await click('暂停');const a=await frame();await p.waitForTimeout(180);assert.equal(await frame()===a,true)
 await click('下一帧');assert.notEqual((await frame())===a,true)
 await p.screenshot({path:'../../../tmp/run-desktop.jpg'})
 await click('正面');await click('男孩')
 await click('B');await click('原动作');await click('女孩');await click('背面');await click('全部')
 await click('0.25×');await click('0.5×')
 const b=await frame()
 await p.mouse.move(680,300);await p.mouse.down();await p.mouse.move(390,300);await p.mouse.up();assert.notEqual(await frame()===b,true)
 await click('播放');await p.waitForTimeout(300);await p.keyboard.press('Space')
 for(const [width,height] of [[390,844],[844,390],[320,568],[1280,720]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(300)
  await click('斜前')
  const dims=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.documentElement.scrollHeight])
  console.log(dims);assert(dims[0]<=dims[1]+1)
  if(width===390)await p.screenshot({path:'../../../tmp/run-mobile.jpg',fullPage:true})
 }
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
