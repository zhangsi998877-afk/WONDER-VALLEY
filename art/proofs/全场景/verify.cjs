const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const path=require('path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-gpu-sandbox']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.setDefaultTimeout(12000)
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,800));process.exitCode=1}})
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 const key=k=>p.keyboard.press(k),click=a=>p.locator('[data-a="'+a+'"]:visible').first().click(),say=async s=>{await p.locator('#words').fill(s);await key('Enter')},close=()=>key('Escape')
 const snap=async n=>{await p.waitForTimeout(360);await p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:94});console.log(n,await p.locator('.card:visible,.tool:visible').evaluateAll(nodes=>nodes.filter(o=>o.scrollWidth>o.clientWidth+2||o.getBoundingClientRect().right>innerWidth+1||o.getBoundingClientRect().left< -1).map(o=>o.className)))}
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'../../../WonderValley/index.html')).href)
 await snap('00-主界面');await p.click('#play');await p.waitForSelector('#hud')
 const go=async i=>{await key('m');await click(i==='home'?'home':'go'+i)}
 await snap('01-庭院')
 if(process.argv[2]!=='mobile'){
 if(process.argv[2]!=='world'){
 for(let [id,n] of Object.entries({profile:'02-旅行档案',settings:'03-设置',journal:'04-成长手账',shot:'05-明信片',inventory:'06-背包',map:'07-溪湾地图',helpTalk:'08-小乐帮助',talk:'09-木匠对话'})){
 await click(id);await snap(n);if(id==='settings'){await click('parent');await snap('10-家长管理');await click('reset');await snap('11-二次确认')}await close()
 }
 await key('v');await p.locator('.topics summary').click();await snap('31-话题');await p.locator('.topics summary').click();await say('by the tree');await snap('12-安放');await click('confirmBird');await snap('13-回访');await click('invite');await snap('14-邀请');await say('come to my house');await click('visitHome');await snap('15-做客');await close()
 }
 for(let i of [1,2,3,5,6,4]){await go(i);await snap(['','16-苹果树','17-小屋','18-农场','19-林边灯谷','20-晨光车站','21-小镇广场'][i])}
 await key('e');await snap('22-林边寻光');await say('gold');await snap('23-获得星灯');await click('lightHome');await snap('24-二楼布置');await click('place');await close();await p.waitForSelector('#toast',{state:'hidden'});await snap('25-二楼')
 await go('home');await snap('26-一楼');await key('b');await click('pick1');await snap('27-室内建造');await click('extend');await snap('28-扩建');await click('goal');await say('a garden');await close();await go('home');await key('b');await click('extend');await click('extendOK');await p.waitForSelector('#toast',{state:'hidden'});await snap('29-侧厅');await close()
 await go(0);await key('b');await click('pick13');await snap('30-庭院建造');await click('close')
 if(process.argv[2]==='world')return
 }
 for(const [w,h,tag] of [[844,390,'横屏'],[390,844,'竖屏'],[1024,600,'笔记本']]){
 await p.setViewportSize({width:w,height:h});await snap(tag+'庭院')
 for(let [id,n] of Object.entries({profile:'档案',inventory:'背包',map:'地图',talk:'邀请',build:'建造',settings:'设置'})){await click(id);await snap(tag+n);await close()}
 if(!process.argv[2]){
  await go(3);await snap(tag+'农场');await go(4);await snap(tag+'灯谷');await key('e');await snap(tag+'星灯');await close()
  await go('home');await key('b');await click('pick1');await snap(tag+'室内建造');await click('close');await go(0)
 }
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


