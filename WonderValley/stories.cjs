const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:5000})
 const key=k=>p.keyboard.press(k),go=async n=>{await key('m');await click('go'+n)}
 const say=async text=>{await p.fill('#words',text);await key('Enter')}
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wonder-valley-1-0')))
 const expect=async id=>assert.equal(await p.locator('.exchange').getAttribute('data-person',{timeout:3000}),id)
 const cases=[[0,'benny','star','叶子'],[3,'pippa','blue','粉色'],[5,'otto','yellow','红色'],[6,'finn','rainbow','火焰'],[4,'fairy','sun','月亮']]
 const results={}
 try{
  await click('storyHint');await expect('benny');await click('normalTalk');await click('close')
  for(const [i,id,keyWord,other] of cases){
   if(i)await go(i)
   if(i===3||i===5)await snap('story-work-'+id)
   await key('v');await expect(id);await click('taleOpen')
   await expect(id)
   if(i===0||i===3)await snap('story-open-'+id)
   await click('taleTurn');await click('taleAsk')
   assert((await p.locator('.tale-pick').allInnerTexts()).join('').includes(other))
   if(i===0){
    await say('star or leaf?')
    assert.equal(await p.locator('.feedback').count(),1)
    assert.equal((await save()).stories,undefined)
    await click('hint')
   }
   if(i===3){
    await snap('story-answer')
    for(const [width,height] of [[390,844],[844,390],[1280,720]]){
     await p.setViewportSize({width,height})
     assert(await p.locator('.exchange').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    }
   }
   if(i===5)await click('talePick1')
   else await say('I like the '+keyWord+'!')
   results[id]=keyWord
   assert.deepEqual((await save()).stories,results)
   await expect(id)
   await snap('story-end-'+id)
   await click('normalTalk');await expect(id);await click('close')
  }
  assert.equal((await save()).log.length,4)
  await click('journal')
  await p.locator('.tale-book summary').click()
  assert.match(await p.locator('.tale-book summary').innerText(),/5 \/ 5/)
  await p.locator('.tale-entry').last().scrollIntoViewIfNeeded()
  await snap('story-journal');await click('close')
  await p.reload();await p.click('#play');await p.waitForSelector('#hud')
  assert.deepEqual((await save()).stories,results)
  await go(0);await key('v');await click('taleOpen');await click('taleTurn');await click('taleAsk')
  await click('talePick0');assert.equal((await save()).stories.benny,'leaf')
  await click('taleOpen')
  await p.keyboard.down('s');await p.waitForTimeout(1100);await p.keyboard.up('s')
  await key('v');assert.equal(await p.locator('.exchange').count(),0)
  await click('profile');await click('slot1')
  await click('journal')
  assert.match(await p.locator('.tale-book summary').innerText(),/0 \/ 5/)
  console.log('PASS: five stories, slots, bubble, three screen sizes, typing, choices, invalid answer, journal, reload, alternate ending, leaving range')
 }catch(e){console.log((await p.locator('body').innerText()).slice(0,560));await snap('story-failure');throw e}
}
