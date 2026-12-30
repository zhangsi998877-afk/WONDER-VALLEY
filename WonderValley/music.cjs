const assert=require('node:assert/strict')
const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 await p.addInitScript(()=>{
  window.songs=[]
  const start=AudioBufferSourceNode.prototype.start
  const connect=AudioBufferSourceNode.prototype.connect
  AudioBufferSourceNode.prototype.connect=function(node,...args){
   this.output=node
   return connect.call(this,node,...args)
  }
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop)window.songs.push(this)
   return start.apply(this,args)
  }
 })
 p.setDefaultTimeout(9000)
 const click=id=>p.locator('[data-a="'+id+'"]:visible').first().click()
 const key=k=>p.keyboard.press(k)
 const volume=level=>p.waitForFunction(target=>{
  const s=songs[0]
  return s&&Math.abs(s.output.gain.value-target)<.006
 },level)
 const snap=async name=>p.screenshot({path:'../tmp/music-'+name+'.jpg',quality:95})
 const url=process.env.URL||require('url').pathToFileURL(process.cwd()+'/index.html').href
 try{
  await p.goto(url)
  assert.equal(await p.evaluate(()=>songs.length),0)
  await click('settings');await volume(.45);await snap('settings')
  assert(await p.evaluate(()=>Math.abs(songs[0].buffer.duration-95.964)<.08&&songs[0].context.state==='running'))
  for(const [width,height] of [[390,844],[844,390],[1280,720]]){
   await p.setViewportSize({width,height});await snap(width)
   assert(await p.locator('.music-bar').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  }
  const slider=p.locator('#music-volume')
  await slider.focus();await key('Home');assert.equal(await slider.inputValue(),'0')
  await p.waitForFunction(()=>songs[0].context.state==='suspended')
  await click('music');await volume(.45)
  await slider.focus();await key('ArrowRight');await volume(.46)
  await click('sound');await volume(.46)
  await click('sound')
  await click('music');await p.waitForFunction(()=>songs[0].context.state==='suspended')
  await p.reload();await click('settings')
  assert.equal(await slider.inputValue(),'46')
  assert.equal(await p.evaluate(()=>songs.length),0)
  await click('music');await volume(.46)
  await click('close');await click('play');await p.waitForSelector('#hud')
  await key('v');await volume(.46*.16)
  if(url.startsWith('http://127.0.0.1:')){
   await click('mic');await click('micAllow');await click('mic')
   await p.waitForSelector('[data-a=cancelMic]')
   await volume(0)
   await click('cancelMic');await volume(.46*.16)
   console.log('PASS: music muted for simulated mic capture')
  }
  await key('Escape');await volume(.46)
  await key('b');await click('close');await key('m');await click('home')
  await key('Escape');await click('title')
  assert.equal(await p.evaluate(()=>songs.length),1)
  await click('profile');await click('slot1');await volume(.45)
  await click('profile');await click('slot0');await volume(.46)
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  await p.waitForFunction(()=>songs[0].context.state==='suspended')
  await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
  await volume(.46)
  assert.deepEqual(errors,[])
  console.log('PASS: soundtrack decoded, gesture, loop, volume, mute, reload, slot change, dialogue ducking, scene changes, page suspend/resume')
 }catch(e){
  await snap('failed')
  console.error(await p.evaluate(()=>[document.body.innerText.slice(0,280),songs.map(s=>[s.context.state,s.output.gain.value,s.buffer.duration])]))
  throw e
 }finally{await browser.close()}
})()
