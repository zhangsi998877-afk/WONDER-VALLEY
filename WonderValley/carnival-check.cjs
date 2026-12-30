const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const key=k=>p.keyboard.press(k),click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:6500})
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['wonder-valley-1-0']))
 const say=async text=>{await p.fill('#words',text);await key('Enter')}
 const line=()=>p.locator('.exchange .line').innerText({timeout:6000})
 const cases={
  sundae:["I'd like chocolate ice cream.","Three scoops please.","a cup","a cherry","May I please have vanilla ice cream?","thanks"],
  robot:['jump','twice','right','take a bow','blue','faster'],
  cache:['left','red',null,'open it please','diamonds','three']
 }
 try{
 for(const [id,list] of Object.entries(cases)){
  await key('m');await click('trailMap')
  if(id==='sundae'){
   await snap('fair-map')
   assert.equal(await p.locator('[data-a^="trail-"]').count(),13)
  }
  await click('trail-'+id)
  await snap('fair-'+id)
  for(let r=0;r<3;r++){
   if(!r)await key('e');else await click('moreNature')
   await p.locator('.exchange').waitFor({timeout:13000})
   if(id==='cache'&&r===1){
    await snap('fair-star')
    await click('hint');await click('hint')
    const guide=await p.locator('.guide span').innerText()
    list[2]=guide.includes('left')?'left':guide.includes('middle')?'center':'right'
   }
   for(let i=0;i<2;i++){
    const q=await line()
    if(!r&&i===1||id==='sundae'&&r===2&&!i){
     await say(id==='sundae'?(r?'ice cream':'four'):id==='robot'?'one or two':'blue')
     assert.equal(await line(),q)
     assert.equal((await state()).outings?.[id]?.count||0,r)
    }
    if(i&&!r)await snap('fair-first-'+id)
    await say(list[r*2+i])
    assert.notEqual(await line(),q)
   }
   assert.equal((await state()).outings[id].count,r+1)
   await snap('fair-'+id+'-'+r)
   console.log('PASS',id,r+1)
  }
  await click('close')
 }
 const d=await state()
 assert.equal(d.outings.sundae.flavor,'vanilla')
 assert.equal(d.outings.sundae.holder,'cup')
 assert.equal(d.outings.sundae.scoops,3)
 assert.equal(d.outings.robot.times,2)
 assert.equal(d.outings.robot.finale,'bow')
 assert.equal(d.outings.robot.speed,'fast')
 assert.equal(d.outings.cache.prize,'gem')
 assert.equal(d.outings.cache.amount,3)
 assert.equal(d.log.length,18)
 await p.reload();await click('play');await p.waitForSelector('#hud')
 assert.deepEqual((await state()).outings,d.outings)
 await click('journal');await p.locator('.field-book summary').click()
 assert.match(await p.locator('.field-book summary').innerText(),/9 \/ 39/)
 console.log('PASS 18 questions, saves, journal, retry')
 }catch(e){console.log((await p.locator('body').innerText()).slice(-500));await snap('fair-error');throw e}
}
