const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const path=require('path'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 p.setDefaultTimeout(7500)
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 const tap=a=>p.locator('[data-a="'+a+'"]:visible').first().tap()
 const snap=async n=>{await p.waitForTimeout(360);await p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:94})}
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'../../../WonderValley/index.html')).href)
 await snap('竖屏主界面');await p.tap('#play');await p.waitForSelector('#hud')
 await tap('talk');await snap('竖屏初见');await tap('hint');await snap('竖屏小乐提示');await tap('close')
 await tap('map');await tap('home');await tap('build');await tap('pick9');await snap('竖屏选座钟')
 await tap('rotate');await tap('place')
 const items=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wonder-valley-1-0')).items)
 assert.equal((await items())[0].id,9);assert.equal((await items())[0].r,1)
 await tap('undo');assert.equal((await items()).length,0)
 await tap('close');console.log('PASS: touch dialogue, help, map, build, select clock, rotate, place and undo')
}finally{await b.close()}
})()
