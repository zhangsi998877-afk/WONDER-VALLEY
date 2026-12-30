const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(12000)
  const url=require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href
  await p.goto(url)
  const button=a=>p.locator('[data-a="'+a+'"]:visible').first()
  const click=a=>button(a).click(),esc=()=>p.keyboard.press('Escape')
  const slot=(i=0)=>p.evaluate(i=>JSON.parse(localStorage.getItem('wonder-valley-1-'+i)),i)
  const pos=async()=>{const {f,x,z}=await slot();return [f,x,z]}
  const leave=async()=>{await esc();await click('title');await p.waitForSelector('#play')}
  const go=async n=>{await p.keyboard.press('m');await click('go'+n)}
  const view=async(width,height,name)=>{
   await p.setViewportSize({width,height});await p.waitForTimeout(270)
   await p.screenshot({path:'../tmp/starts-'+name+'.jpg',quality:95})
   const overflow=await p.locator('.starts .card').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
   assert(overflow.every(v=>v<=1),name+' overflow '+overflow)
  }
  await click('starts')
  assert.equal(await p.locator('.postcard').count(),8)
  await p.locator('.view').evaluateAll(views=>Promise.all(views.map(el=>{
   const img=new Image()
   img.src=getComputedStyle(el).backgroundImage.slice(5,-2)
   return img.decode()
  })))
  for(const [w,h] of [[1280,720],[1024,600],[390,844],[320,568],[844,390],[1920,1080]])await view(w,h,w)
  await click('start-farm');await p.check('#pin-start');await esc()
  assert.equal(await slot(),null)
  await p.setViewportSize({width:1280,height:720})
  const targets={
   garden:[0,0,7],station:[0,34,92],farm:[0,87,-33.1],forest:[0,-94,-37],
   apple:[0,-30,2],plaza:[0,-12,-95],door:[0,8,-26.4],home:[1,0,2.55]
  }
  for(const [id,coords] of Object.entries(targets)){
   await button('starts').tap();await button('start-'+id).tap()
   assert.equal(await p.locator('#pin-start').isChecked(),false)
   await button('depart').tap();await p.waitForSelector('#hud')
   assert.deepEqual(await pos(),coords,id)
   if(id==='farm'){await p.keyboard.press('e');assert.deepEqual((await slot()).stars,['小南瓜'])}
   await leave()
  }
  assert.equal((await slot()).opens,8)
  await click('starts');await click('start-forest');await p.check('#pin-start')
  await view(1280,720,'choose');await view(390,844,'portrait');await view(320,568,'small');await view(844,390,'landscape')
  await button('depart').tap()
  assert.deepEqual(await pos(),targets.forest)
  await go(3);await leave()
  assert.equal((await slot()).fixedStart,'forest')
  await p.reload()
  assert.match(await p.locator('#save-place').innerText(),/林边灯谷/)
  for(const [width,height] of [[320,568],[390,844],[844,390],[1024,600],[1280,720]]){
   await p.setViewportSize({width,height})
   assert(await p.locator('#start-place').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Fixed label overflow at '+width)
  }
  await click('profile');await click('slot1');await click('play')
  assert.equal((await slot(1)).z,7)
  await leave();await click('profile');await click('slot0')
  await click('play');assert.deepEqual(await pos(),targets.forest)
  await go(6);await leave();await click('starts')
  assert(await p.isChecked('#pin-start'))
  await click('resume');assert.deepEqual(await pos(),targets.plaza)
  assert.equal((await slot()).fixedStart,undefined)
  assert.deepEqual((await slot()).stars,['小南瓜'])
  await go(5);await leave();await click('play');assert.deepEqual(await pos(),targets.station)
  await leave()
  // Simulate a previously furnished room with a chair on the arrival spot.
  await p.evaluate(()=>{
   const key='wonder-valley-1-0',data=JSON.parse(localStorage[key])
   data.items.push({key:'chair1',id:0,x:0,z:2.55,r:0,f:1})
   data.fixedStart='home'
   localStorage[key]=JSON.stringify(data)
  })
  await p.reload();await click('play')
  const rec=await slot()
  assert.equal(rec.f,1);assert.equal(rec.items.length,1)
  assert(Math.hypot(rec.x,rec.z-2.55)>.5&&Math.hypot(rec.x,rec.z-2.55)<2)
  assert.deepEqual(errors,[])
  console.log('PASS: eight starts, thumbnails, six viewports, touch, cancel, persistence, resume, slots, collectibles and collision fallback')
 }finally{await browser.close()}
})()
