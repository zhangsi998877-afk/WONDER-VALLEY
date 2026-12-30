const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const key=k=>p.keyboard.press(k),button=id=>p.locator('[data-a="'+id+'"]:visible').first(),click=id=>button(id).click({timeout:5000})
 const slot=()=>p.evaluate(()=>JSON.parse(localStorage['wonder-valley-1-0']))
 const say=async text=>{await p.fill('#words',text);await key('Enter')}
 const map=async place=>{await key('m');await click(place)}
 const noBenny=async()=>{await p.waitForTimeout(180);assert(!await p.locator('#talkBtn').isVisible());await key('v');assert.equal(await p.locator('.exchange').count(),0)}
 const reload=async obj=>{
  await key('Escape');await click('title')
  await p.evaluate(o=>{let k='wonder-valley-1-0';localStorage[k]=JSON.stringify({...JSON.parse(localStorage[k]),...o})},obj)
  await click('play');await p.waitForSelector('#hud')
 }
 const invite=async()=>{await key('v');await say('Come to my house!');await click('visitHome');await click('close')}
 const skip=async ms=>p.evaluate(offset=>{const start=Date.now.bind(Date);Date.now=()=>start()+offset},ms)
 const prefix=process.env.GUEST_PREFIX||'guest'
 try{
  await key('v');await say('Come to my house!');await click('close');await map('home');await noBenny()
  await map('go0');await invite()
  assert.equal((await slot()).f,1);assert((await slot()).visitUntil>0)
  await key('3');await click('place');await click('close')
  await key('v');await say('Sit on the chair.');await click('close')
  const d=await slot();assert(d.seat)
  await p.waitForTimeout(1200);await snap(prefix+'-seated')
  await key('m');assert(!(await button('go0').innerText()).includes('Benny'));assert((await button('home').innerText()).includes('Benny'))
  await click('go0');await noBenny();await snap(prefix+'-empty-yard')
  await reload({f:2,x:0,z:2.55})
  await noBenny();await snap(prefix+'-empty-upstairs');assert.equal((await slot()).seat,d.seat)
  await map('home');assert.equal((await slot()).seat,d.seat)
  await p.reload();await click('play');await p.waitForSelector('#hud');assert.equal((await slot()).seat,d.seat)
  await key('Tab');await click('edit:'+d.seat);await click('floor');await click('place');await click('close')
  assert.equal((await slot()).f,2);assert(!(await slot()).seat);await noBenny()
  await key('Control+z');assert.equal((await slot()).seat,d.seat);await noBenny()
  await map('home');await map('farewell');await noBenny()
  assert(!(await slot()).seat&&!(await slot()).visitUntil)
  await map('go0');await key('v');assert.equal(await p.locator('.exchange').getAttribute('data-person'),'benny');await click('close')
  await invite();assert(!(await slot()).seat)
  await key('v');await say('Sit on the chair.');assert((await slot()).seat)
  await skip(61000)
  await p.waitForFunction(()=>!JSON.parse(localStorage['wonder-valley-1-0']).visitUntil)
  await noBenny();await snap(prefix+'-departed')
  await map('go0');await invite();await map('go0');await noBenny()
  await skip(181000);await button('talk').waitFor({state:'visible'})
  assert(!(await slot()).visitUntil);await snap(prefix+'-returned')
  await reload({f:2,x:0,z:2.55,visit:true,visitUntil:null,seat:d.seat})
  await noBenny();assert((await slot()).visited);assert.equal((await slot()).seat,d.seat)
  await map('home');await map('farewell');await noBenny()
  await reload({f:1,x:0,z:2.55,visitUntil:1,seat:d.seat})
  await noBenny();assert(!(await slot()).seat)
  console.log('PASS: cancel, exclusive location, seat persistence, manual departure, repeat visit, 1/3 minute expiry, legacy and expired saves')
 }catch(e){console.log(await slot(),(await p.locator('body').innerText()).slice(0,420));await snap(prefix+'-error');throw e}
}
