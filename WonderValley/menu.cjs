const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
  p.setDefaultTimeout(6500)
  await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href)
  const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click(),esc=()=>p.keyboard.press('Escape')
  const snap=async id=>{await p.waitForTimeout(220);await p.screenshot({path:'../tmp/title-'+id+'.jpg',quality:95})}
  const slot=i=>p.evaluate(i=>JSON.parse(localStorage.getItem('wonder-valley-1-'+i)),i)
  const title=async start=>{
   await p.waitForSelector('#welcome:not([inert]) #play')
   assert.equal(await p.locator('#play').innerText(),start?'开始旅程':'继续旅程')
   assert(!(await p.locator('#hud').isVisible()))
  }
  await title(true)
  for(const [width,height] of [[1280,720],[390,844],[844,390],[1024,600],[320,568],[1920,1080]]){
   await p.setViewportSize({width,height});await snap(width)
   assert(await p.locator('#welcome button').evaluateAll(els=>els.every(el=>{
    const rect=el.getBoundingClientRect()
    return rect.x>=0&&rect.y>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight
   })))
  }
  await p.setViewportSize({width:1280,height:720})
  for(const k of ['m','e','w','b','Escape'])await p.keyboard.press(k)
  for(const a of ['journal','settings','parent','profile']){await click(a);await snap(a);await esc();await title(true)}
  assert.equal(await slot(0),null)
  await click('profile');await click('slot1');await title(true)
  await click('settings');await click('slow');await esc();await title(true)
  await p.locator('#play').tap();await p.waitForSelector('#hud')
  assert.equal((await slot(1)).opens,1)
  assert.equal((await slot(1)).slow,true)
  await p.keyboard.press('m');await click('home');await esc();await click('title')
  await title(false);await snap('continue')
  assert.match(await p.locator('#save-place').innerText(),/木屋一楼/)
  await p.reload();await title(false);assert.equal((await slot(1)).opens,1)
  await p.keyboard.press('Enter');await p.waitForSelector('#hud')
  assert.equal((await slot(1)).f,1);assert.equal((await slot(1)).opens,2)
  await click('profile');await click('title');await click('profile');await click('slot0');await title(true)
  await click('play');await p.waitForSelector('#hud');assert.equal((await slot(0)).f,0)
  assert.deepEqual(errors,[])
  console.log('PASS: title, keyboard and touch, settings, family panel, profile choice, return and reload')
 }finally{await b.close()}
})()
