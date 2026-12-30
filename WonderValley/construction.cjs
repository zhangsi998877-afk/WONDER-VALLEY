const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:4200})
 const key=k=>p.keyboard.press(k)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wonder-valley-1-'+localStorage.getItem('wv-slot'))))
 const go=async n=>{await key('m');await click('go'+n)}
 const say=async text=>{await p.fill('#words',text);await key('Enter')}
 const reload=async()=>{await p.reload();await p.click('#play');await p.waitForSelector('#hud')}
 const drag=async(x,y,u,v,shot)=>{
  await p.mouse.move(x,y);await p.mouse.down()
  await p.mouse.move(u,v,{steps:3})
  if(shot)await snap(shot)
  await p.mouse.up()
 }
 try{
 await key('b');await snap('plans')
 assert.equal(await p.locator('.sealed').count(),3)
 await click('pick20');await snap('plans-finn')
 assert.equal(await p.locator('[data-a=place]').count(),0)
 await click('plansBack');await click('pick16');await snap('plans-house');await click('place');await click('close')
 assert.equal((await state()).items[0].id,16)
 await key('Control+z')
 await go(7);await key('b');await click('tab-parts');await click('pick13')
 await drag(484,220,1030,220,'plans-line')
 let d=await state()
 const rowSize=d.items.length
 await drag(484,220,1030,220)
 assert.equal((await state()).items.length,rowSize)
 await p.mouse.move(455,130);await p.mouse.down();await p.mouse.move(455,570);await key('Escape');await p.mouse.up()
 assert.equal((await state()).items.length,rowSize)
 await drag(559,106,560,565)
 const stopped=(await state()).items.slice(rowSize)
 assert(stopped.length&&stopped.every(o=>o.z<d.items[0].z))
 await click('undo');assert.equal((await state()).items.length,rowSize)
 assert(d.items.length>=5);await click('undo');assert.equal((await state()).items.length,0)
 await click('pick21');await drag(453,137,455,567)
 assert((await state()).items.every(o=>o.r%2===1));assert((await state()).items.length>=3)
 await key('Control+z');await click('close')
 for(const [i,person,first,answer,part,id] of [[7,'finn','bird','red',21,20],[8,'pippa','carrots','yes',13,18],[9,'otto','farm','two',22,19]]){
  await key('b');await click('pick'+id);await click('meet-'+person);await key('v')
  await say(first)
  if(person==='pippa'){
   await say('no');assert(!(await state()).commissions?.pippa);await click('close');await key('v');await say(first)
  }
  await say(answer)
  assert((await state()).commissions[person]);assert(!(await state()).commissions[person].done)
  await snap('plans-quest-'+person)
  await click('pick'+part)
  if(person==='finn')await click('clearing')
  else{await click('close');await go(i);await key('b');await click('tab-parts');await click('pick'+part)}
  if(person==='finn')await drag(319,90,319,594)
  else if(person==='pippa'){
   // The rabbit feeder now occupies the west end of this clearing.
   const count=(await state()).items.length
   await drag(406,197,1100,197)
   assert.equal((await state()).items.length,count)
   assert.match(await p.innerText('#toast'),/活动场地/)
   await drag(505,197,1205,197)
  }
  else await drag(406,197,1100,197)
  d=await state()
  console.log(person, d.items.filter(o=>o.id===part).length, 'pieces')
  assert(d.items.filter(o=>o.id===part).length>=6)
  await click('close')
  if(person==='finn')await reload()
  await key('b');await click('pick'+id);await click('meet-'+person);await key('v')
  if(person==='finn'){
   await p.keyboard.down('s');await p.waitForTimeout(950);await p.keyboard.up('s')
   assert.equal(await p.locator('[data-a=claim]').count(),0)
   assert(!(await state()).commissions.finn.done)
   await go(6);await key('v')
  }
  await click('claim');assert((await state()).commissions[person].done)
  await click('pick'+id);await click('close')
  await go(i);await key('b');await click('pick'+id);await snap('plans-model-'+person)
  await click('place');await snap('plans-built-'+person);await click('close')
  assert((await state()).items.some(o=>o.id===id))
  await p.waitForTimeout(2400);await snap('built-field-'+person)
 }
 await reload();await key('b');assert.equal(await p.locator('.sealed').count(),0)
 await click('close');await click('profile');await click('slot1');await key('b')
 assert.equal(await p.locator('.sealed').count(),3)
 for(const [width,height] of [[390,844],[844,390],[960,600]]){
  await p.setViewportSize({width,height});await snap('plans-'+width)
 }
 console.log('PASS: locked plans, 3 voiced conversations and builds, refusal, row, undo, reload and slot isolation')
 }catch(e){await snap('plans-failure');console.log((await p.locator('body').innerText()).slice(-650));throw e}
}
