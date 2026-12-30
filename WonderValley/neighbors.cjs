const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:5000})
 const key=k=>p.keyboard.press(k),go=async n=>{await key('m');await click('go'+n)}
 const say=async text=>{await p.fill('#words',text);await key('Enter')}
 const talking=async name=>{
  const box=p.locator('.exchange')
  assert.equal(await box.getAttribute('data-person',{timeout:3000}),name)
  assert.equal(await box.locator('.badge img').count(),2)
  assert.equal(await p.locator('#panel').getAttribute('class'),'conversation')
 }
 const silent=async()=>{assert.equal(await p.locator('.exchange').count(),0)}
 try{
 await key('v');await talking('benny');await snap('friend-benny')
 await p.locator('.topics summary').click();await click('invite');await snap('friend-invite')
 await p.keyboard.down('s');await p.waitForTimeout(900);await p.keyboard.up('s');await silent()
 await key('v');await silent();await key('6');await silent()
 await key('m');await snap('friend-map');await click('go3')
 for(const [i,name,first,second,reply] of [[3,'pippa','carrots','yes','grow'],[5,'otto','forest','two','two tickets'],[6,'finn','flower','red','Red'],[3,'pippa','pumpkins','no','for you'],[5,'otto','farm','one','your ticket'],[6,'finn','bird','blue','blue']]){
  if(first!=='carrots')await go(i)
  await key('v');await talking(name);await snap('friend-'+name)
  await say('come to my house');await talking(name)
  await click('hint');await click('hint');await say(first)
  await talking(name);await say(second);await talking(name)
  assert((await p.locator('.line').innerText()).includes(reply))
  assert.equal(await p.locator('.last-answer').innerText(),second)
  await snap('friend-result-'+name)
  if(name==='otto'){
   await click('go'+(first==='forest'?4:3))
   await silent()
   continue
  }
  await click('close')
 }
 await go(4);await key('v');await talking('fairy');await say('blue');await talking('fairy');await click('close')
 await go(1);await key('v');await silent();await key('6');await silent()
 await key('m');await click('home');await key('v');await silent()
 await go(0);await key('v');await say('come to my house');await talking('benny')
 await click('visitHome');await talking('benny');await snap('friend-home')
 await key('Escape');await go(3);await key('v')
 for(const [width,height] of [[390,844],[844,390],[960,600]]){
  await p.setViewportSize({width,height});await snap('friend-'+width)
  assert(await p.locator('.exchange').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 console.log('PASS: 5 nearby partners, 6 branches, walked away, remote keys, home, live views and 3 sizes')
 }catch(e){console.log((await p.locator('body').innerText()).slice(0,340));await snap('friend-failed');throw e}
}
