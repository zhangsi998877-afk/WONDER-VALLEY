const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const {pathToFileURL} = require('node:url')
const {chromium} = require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const game = path.resolve(process.argv[2] || __dirname)
const url = f => pathToFileURL(path.join(game, f)).href
;(async()=>{
 const browser = await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-gpu-sandbox']})
 try{
  const page = await browser.newPage({viewport:{width:1280,height:720}})
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.on('requestfailed',req=>errors.push(req.url().slice(0,100)))
  await page.goto(url('实机截图/布局对比/index.html'))
  const layouts=await page.locator('nav button').all()
  assert.equal(layouts.length,7)
  for(const scene of layouts){
   await scene.click()
   await page.locator('figure img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())))
  }
  console.log('PASS: seven map layout comparisons')
  await page.goto(url('实机截图/精修对比/index.html'))
  const pairs=await page.locator('nav button').all()
  assert.equal(pairs.length,19)
  for(const pair of pairs){
    await pair.click()
    await page.locator('figure img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())))
  }
  await page.locator('#newer').click()
  assert.equal(await page.locator('input').inputValue(),'0')
  await page.locator('#older').click()
  assert.equal(await page.locator('input').inputValue(),'100')
  console.log('PASS: 19 comparison views and slider endpoints')
  await page.locator('footer a').click()
  await page.waitForURL(url('实机截图/index.html'))
  const files = new Set()
  for(const group of await page.locator('nav button').all()){
    await group.click()
    const names = await page.locator('main img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{
      img.loading='eager'
      await img.decode()
      return img.src
    })))
    names.forEach(name=>files.add(name))
    await page.locator('main button').first().click()
    await page.locator('dialog img').evaluate(img=>img.decode())
    assert.equal(await page.locator('dialog img').getAttribute('src'),await page.locator('main img').first().getAttribute('src'))
    await page.keyboard.press('Escape')
  }
  assert.equal(files.size,84)
  await page.locator('header a').click()
  await page.waitForURL(url('index.html'))
  await page.click('#play');await page.waitForSelector('#hud')
  const click=id=>page.locator('[data-a="'+id+'"]:visible').first().click()
  const say=async words=>{await page.fill('#words',words);await page.keyboard.press('Enter')}
  async function check(scene, pseudo=null){
   const expected=fs.readFileSync(path.join(__dirname,'illustrations',scene+'.jpg')).toString('base64')
   const matched=await page.locator('#panel').evaluate(async (el,{pseudo,expected})=>{
     const css=getComputedStyle(el,pseudo).backgroundImage
     const img=new Image()
     img.src='data:image/jpeg;base64,'+expected
     await img.decode()
     return css.includes(img.src)&&el.getBoundingClientRect().width>0
   },{pseudo,expected})
   assert(matched,'Incorrect illustration: '+scene)
   console.log('Verified scene',scene)
  }
  await click('profile');await check('welcome');await click('close')
  async function live(id){
   assert.equal(await page.locator('.exchange').getAttribute('data-person'),id)
   assert.equal(await page.locator('.exchange .badge img').count(),2)
   assert.equal(await page.locator('#panel').evaluate(el=>getComputedStyle(el).backgroundImage),'none')
  }
  await page.keyboard.press('e');await live('benny');await say('by the tree')
  await click('confirmBird');await click('invite');await live('benny')
  await say('come to my house');await click('visitHome');await live('benny');await click('close')
  for(const [i,id] of [[3,'pippa'],[5,'otto'],[6,'finn']]){
   await click('map');await click('go'+i);await page.keyboard.press('v');await live(id);await click('close')
  }
  await click('map');await click('go4');await page.keyboard.press('e')
  await live('fairy');await say('gold');await click('lightHome');await click('place')
  await click('close')
  assert.deepEqual(errors,[])
  console.log('PASS: 84 images, gallery launch, five live conversations, 3D placement, visit and star lamp')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
