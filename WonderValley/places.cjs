const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
 const key=k=>p.keyboard.press(k),go=async n=>{await key('m');await click('go'+n)}
 const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wonder-valley-1-0')))
 await click('journal');await snap('new_journal');await key('Escape')
 for(const [i,item] of [[6,'钟楼章'],[3,'小南瓜'],[1,'红苹果']]){
  await go(i);await snap('dest'+i)
  assert(!(await get()).stars.includes(item))
  await key('e');await key('e')
  assert.equal((await get()).stars.filter(s=>s===item).length,1)
 }
 await go(5);await snap('new_station');await key('e');await click('home')
 for(const [goal,reply] of [['garden','a flower garden'],['read','a reading room']]){
  await go(0);await key('v');await p.locator('.topics summary').click();await click('goal')
  await p.fill('#words',reply);await key('Enter');await click('upstairs')
  assert.equal((await get()).goal,goal)
  await p.reload();await p.click('#play');await p.waitForSelector('#hud')
  assert.equal((await get()).goal,goal);await snap('upstairs_'+goal)
 }
 await go(0)
 await p.mouse.move(639,355);await p.mouse.down()
 for(let n=0;n<4;n++){await p.mouse.move(639-120*(n+1),355,{steps:6});await snap('pan'+n)}
 await p.mouse.up()
 await go(4);await key('e');await snap('new_lights')
 console.log('PASS: pickups, station, both upstairs themes, reload and camera orbit')
}
