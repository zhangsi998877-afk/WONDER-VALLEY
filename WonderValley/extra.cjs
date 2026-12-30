const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const key=k=>p.keyboard.press(k), click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:6000}), say=async s=>{await p.locator('#words').fill(s);await key('Enter')}, state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wonder-valley-1-0')))
 try{
 await key('v');await say('come to my house');await click('visitHome');await click('close');await key('b');await click('extend');await click('goal');await say('a garden')
 await click('upstairs');assert.equal((await state()).f,2)
 await key('m');await click('home');await key('b');await click('extend');await click('extendOK');await snap('extended');assert((await state()).expanded)
 await click('pick7');await click('place');await click('undo');assert.equal((await state()).items.length,0);await click('close')
 await key('6');await say('tree');await click('changeBird');await key('Escape');await key('6')
 await click('restoreBird');await click('confirmBird');await click('close');await key('Control+z')
 assert(!(await state()).q.done);await click('close');await key('m');await click('home')
 await key('v');await say('reading');await say('right');await click('moveDesk');await click('close');await snap('transport')
 await p.waitForTimeout(3200);await snap('delivered')
 assert.equal((await state()).items[0].x,3.75)
 let download=false;p.on('download',()=>download=true)
 await click('shot');await click('close');assert(!download);await click('shot')
 const pending=p.waitForEvent('download',{timeout:5000});await click('download');const file=await pending
 assert(file.suggestedFilename().endsWith('jpg'))
 await key('Escape');await click('parent');await click('clearLog');await click('yesclearLog');assert.equal((await state()).log.length,0)
 assert((await state()).items.length>0);await p.reload();await p.click('#play');await p.waitForSelector('#hud');assert((await state()).expanded)
 console.log('PASS: expansion, item undo, interrupted bird preview, Ctrl+Z, right-hand window, photo and journal clearing')
 }catch(e){await snap('failed2');console.log(await state());throw e}
}
