const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:5400})
 const key=k=>p.keyboard.press(k)
 const go=async n=>{await key('m');await click('go'+n)}
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wonder-valley-1-0')))
 const say=async text=>{await p.fill('#words',text);await key('Enter')}
 const line=()=>p.locator('.exchange .line').innerText({timeout:3500})
 const sounds=require('./outing-vocals.json').fairy
 await p.evaluate(book=>{
  window.outingAudio=[]
  // A missing Chinese clip selects the same local bilingual actor for both
  // lines. Check the actual utterance as well as the prerecorded fallback.
  const speak=speechSynthesis.speak.bind(speechSynthesis)
  speechSynthesis.speak=function(u){
   if(u.voice?.localService&&u.text==='Which flower would you like?')window.outingAudio.push('which flower would you like')
   return speak(u)
  }
  const play=Audio.prototype.play
  Audio.prototype.play=function(){
   const src=this.src.split(',')[1],id=src&&book[src.slice(1152,1280)+src.length]
   if(id)window.outingAudio.push(id)
   return play.call(this)
  }
 },Object.fromEntries(Object.entries(sounds).map(([k,v])=>[v.slice(1152,1280)+v.length,k])))
 const cases=[
  [7,'flower',['pink','My mom','three','blue','daisy','water']],
  [9,'butterfly',['blue','fly','two','flower','small','slowly']],
  [1,'apple',['red','sweet','pie','friends','tree','wash']],
  [3,'pumpkin',['orange','heavy','soup','spoon','fall','carrots']],
  [6,'bell',['clock','ding dong','three','breakfast','tower','twice']]
 ]
 try{
 await key('m');await snap('outing-map');await click('go7')
 for(const [place,id,answers] of cases){
  if(place!==7)await go(place)
  await snap('outing-site-'+id)
  await key('e')
  if(place===9){
   await snap('outing-follow')
   assert.equal(await p.locator('.exchange').count(),0)
   await p.keyboard.down('w')
   try{await p.locator('.exchange').waitFor({timeout:10000})}finally{await p.keyboard.up('w')}
   assert.match(await line(),/wings/)
  }
  if(place<7){
   await p.locator('#fieldCue').waitFor()
   await key('e')
  }
  for(const [i,answer] of answers.entries()){
   if(i&&!(i%2))await click('moreNature')
   const q=await line()
   assert(sounds[q.replace(/[^a-zA-Z ]/g,'').toLowerCase()],q)
   if(!i)await snap('outing-question-'+id)
   if(id==='flower'&&!i){
    await say('pink or red');assert.equal(await line(),q)
    await click('hint');await click('hint');await click('repeat')
   }
   if(id==='pumpkin'&&i===3){await say('fork');assert.equal(await line(),q)}
   await say(answer)
   if(i===1){await p.waitForTimeout(740);await snap('outing-result-'+id)}
   if(i%2)assert.equal((await save()).outings[id].count,(i+1)/2)
  }
  await click('close')
 }
 const d=await save()
 assert.equal(d.log.length,30)
 assert.equal(d.stars.length,3)
 console.log('PASS: all 30 prompts, alternative answers, 15 pairs, five stamps',d.outings)
 await click('journal');await p.locator('.field-book summary').click()
 assert.match(await p.locator('.field-book summary').innerText(),/15 \/ 39/)
 await snap('outing-journal');await click('close')
 await go(7);await key('e')
 await p.keyboard.down('s');await p.locator('.exchange').waitFor({state:'detached',timeout:3500});await p.keyboard.up('s')
 await key('e');assert.equal(await p.locator('.exchange').count(),0)
 const clips=await p.evaluate(()=>[...new Set(window.outingAudio)])
 console.log('Playback observed:',clips)
 assert(clips.includes('follow the butterfly')&&clips.includes('which flower would you like'))
 console.log('English clips started:',clips.length)
 await p.reload();await click('play');await p.waitForSelector('#hud')
 assert.deepEqual((await save()).outings,d.outings)
 console.log('PASS: leaving range and reload')
 }catch(e){console.log((await p.locator('body').innerText()).slice(0,350));await snap('outing-error');throw e}
}
