let chromium
try{chromium=require('playwright').chromium}catch{chromium=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright').chromium}
require('fs').mkdirSync('../tmp',{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:[...(process.env.WAV?['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+process.env.WAV]:[]),'--enable-unsafe-swiftshader','--disable-gpu-sandbox','--no-default-browser-check']})
 try{
 let page=await browser.newPage({viewport:{width:1280,height:720}})
 page.setDefaultTimeout(12000)
 page.on('console',m=>console.log(m.type(),m.text().slice(0,325)))
 page.on('pageerror',e=>{console.log('ERROR',e);process.exitCode=1})
 await page.goto(process.env.URL||require('url').pathToFileURL(process.cwd()+'/index.html').href)
 const snap=async n=>{await page.waitForTimeout(450);await page.screenshot({path:'../tmp/'+n+'.jpg',quality:87,timeout:20000})}
 await page.click('#play');await page.waitForSelector('#hud',{timeout:25000});await snap('field')
 if(process.argv[2])await require('./'+process.argv[2])(page,snap)
 }finally{await browser.close()}
})()

