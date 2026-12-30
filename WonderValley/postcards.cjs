const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
// Capture the same playable WebGL views as the map, without the HUD.
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:512,height:280},reducedMotion:'reduce'})
  await page.goto(pathToFileURL(resolve('index.html')).href)
  const click=a=>page.locator('[data-a="'+a+'"]:visible').first().click()
  await click('play')
  fs.mkdirSync('postcards',{recursive:true})
  for(const [i,name] of ['garden','apple','door','farm','forest','station','plaza','home'].entries()){
   if(process.argv[2]&&name!==process.argv[2])continue
   await page.keyboard.press('m')
   await click(name==='home'?name:'go'+i)
   await page.waitForSelector('#hud')
   const jpeg=await page.locator('#world').evaluate(async canvas=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    return canvas.toDataURL('image/jpeg',.88).split(',')[1]
   })
   fs.writeFileSync('postcards/'+name+'.jpg',Buffer.from(jpeg,'base64'))
   console.log(name,await page.locator('#where').innerText(),await page.evaluate(()=>{const {x,z,f}=JSON.parse(localStorage['wonder-valley-1-0']);return [x,z,f]}))
  }
 }finally{await browser.close()}
})()
