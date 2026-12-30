const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const key=k=>p.keyboard.press(k),click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:6500})
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['wonder-valley-1-0']))
 const say=async text=>{await p.fill('#words',text);await key('Enter')}
 const line=()=>p.locator('.exchange .line').innerText({timeout:5000})
 const cue=txt=>p.locator('#fieldCue:visible').filter({hasText:txt}).waitFor({timeout:12500})
 const go=async id=>{await key('m');await click('trailMap');await click('trail-'+id)}
 const clips=require('./trails-vocals.json').fairy
 const cases={
  fish:['a fish','golden','river','slowly','fins','river'],
  rabbit:['lettuce','two','long','hop','snowball','basket'],
  sprout:['pears','two','seed','water','green','apple'],
  kite:['diamond','blue','wind','higher','left','bird'],
  goal:['soccer ball','right',null,'right','goalkeeper','great job']
 }
 try{
 await p.evaluate(async clips=>{
  const ctx=new OfflineAudioContext(1,24000,24000),ids={}
  for(const [name,b64] of Object.entries(clips)){
   const decoded=await ctx.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer)
   if(decoded.duration<.32||!decoded.getChannelData(0).some(v=>Math.abs(v)>.03))throw Error(name)
   ids[b64.slice(1152,1280)+b64.length]=name
  }
  window.trailClips=[]
  // Keep the actual English MP3 playback, finish OS readback immediately.
  speechSynthesis.getVoices=()=>[]
  speechSynthesis.addEventListener=(id,fn)=>queueMicrotask(fn)
  const play=Audio.prototype.play
  Audio.prototype.play=function(){
   const src=this.src.split(',')[1],name=src&&ids[src.slice(1152,1280)+src.length]
   if(name)window.trailClips.push(name)
   if(!name){queueMicrotask(()=>this.onended?.());return Promise.resolve()}
   return play.call(this)
  }
 },clips)
 await key('m');await click('trailMap');await snap('trails-map')
 assert.equal(await p.locator('[data-a^="trail-"]').count(),13)
 await key('m')
 for(const [id,list] of Object.entries(cases)){
  await go(id)
  await snap('trails-site-'+id)
  for(let r=0;r<3;r++){
   if(!r)await key('e');else await click('moreNature')
   if(id==='fish'){
    if(!r){await key('e');await cue('别急')}
    await cue('浮漂下沉了');await key('e')
   }
   if(id==='sprout'){await cue('浇水');await click('explore')}
   if(id==='kite'){
    await cue('Run with the kite')
    await p.keyboard.down('w')
    try{await p.locator('.exchange').waitFor({timeout:13000})}finally{await p.keyboard.up('w')}
   }
   if(id==='goal'){
    if(!r){
     await cue('门外');await key('e');await cue('偏出')
    }
    await cue('中间');await key('e')
    const where=await p.locator('#fieldCue').innerText()
    list[2]=where.includes('左边')?'left':where.includes('右边')?'right':'center'
   }
   await p.locator('.exchange').waitFor({timeout:12000})
   if(!r)await snap('trails-ask-'+id)
   for(let i=0;i<2;i++){
    const q=await line()
    assert(clips[q.toLowerCase().replace(/[^a-z ]/g,'')],q)
    await p.waitForFunction(q=>window.trailClips.includes(q),q.toLowerCase().replace(/[^a-z ]/g,''))
    if(id==='goal'&&r===1&&!i){
     await say(list[2]==='left'?'right':'left')
     assert.equal(await line(),q)
    }
    await say(list[2*r+i])
   }
   assert.equal((await state()).outings[id].count,r+1)
   await p.waitForFunction(q=>window.trailClips.includes(q),(await line()).toLowerCase().replace(/[^a-z ]/g,''))
   if(!r){await p.waitForTimeout(670);await snap('trails-result-'+id)}
   console.log('PASS',id,r+1)
  }
  await click('close')
 }
 const d=await state()
 assert.equal(d.outings.rabbit.friends,2);assert.equal(d.outings.kite.turn,'left')
 assert.equal(d.outings.sprout.size,2);assert.equal(d.log.length,30)
 const played=await p.evaluate(()=>[...new Set(window.trailClips)])
 assert.deepEqual(Object.keys(clips).filter(k=>!played.includes(k)),[])
 await p.reload();await click('play');await p.waitForSelector('#hud')
 assert.deepEqual((await state()).outings,d.outings)
 await click('journal');await p.locator('.field-book summary').click()
 assert.match(await p.locator('.field-book summary').innerText(),/15 \/ 39/)
 await snap('trails-journal')
 console.log('PASS 30 prompts, 40 English clips, saved choices, journal and reload')
 }catch(err){console.log((await p.locator('body').innerText()).slice(0,460));await snap('trails-error');throw err}
}
