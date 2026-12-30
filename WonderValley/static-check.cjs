const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}})
  const errs=[],requests=[]
  p.on('pageerror',e=>errs.push(e.message))
  const url='https://game.test/demo/'
  await p.route('**/*',r=>{
   if(r.request().url()===url)return r.fulfill({path:'index.html',contentType:'text/html; charset=utf-8'})
   if(r.request().url().endsWith('/favicon.ico'))return r.fulfill({status:204})
   requests.push(r.request().url().slice(0,60));return r.abort()
  })
  await p.goto(url)
  await p.click('#play');await p.waitForSelector('#hud')
  await p.click('[data-a=skipTutorial]')
  await p.keyboard.press('e')
  await p.fill('#words','By the tree.')
  assert.match(await p.innerText('[data-a=mic]'),/语音说明/)
  await p.click('[data-a=mic]');assert.equal(await p.inputValue('#words'),'By the tree.')
  await p.keyboard.press('Enter');await p.click('[data-a=confirmBird]')
  await p.reload();await p.click('#play');await p.waitForSelector('#hud')
  assert(await p.evaluate(()=>JSON.parse(localStorage['wonder-valley-1-0']).q.done))
  assert.deepEqual(errs,[]);assert.deepEqual(requests,[])
  console.log('PASS simulated HTTPS subpath, keyboard, no voice upload, saved progress and reload')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
