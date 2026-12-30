const assert=require('node:assert/strict')
const audio=require('./outing-vocals.json').fairy
const bell=require('node:fs').readFileSync('village-bell.mp3').toString('base64')
module.exports=async(p,snap)=>{
 const key=k=>p.keyboard.press(k),click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
 const say=async text=>{await p.fill('#words',text);await key('Enter')}
 const go=async n=>{await key('m');await click('go'+n)}
 await p.evaluate(async clips=>{
  const ctx=new OfflineAudioContext(1,24000,24000),ids={}
  for(const [name,b64] of Object.entries(clips)){
   const decoded=await ctx.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer)
   if(decoded.duration<.35||!decoded.getChannelData(0).some(v=>Math.abs(v)>.03))throw Error(name)
   ids[b64.slice(1152,1280)+b64.length]=name
  }
  window.plays=[]
  Audio.prototype.play=function(){
   const src=this.src.split(',')[1]
   const name=src&&ids[src.slice(1152,1280)+src.length]
   if(name)window.plays.push(name)
   queueMicrotask(()=>this.onended?.());return Promise.resolve()
  }
  speechSynthesis.getVoices=()=>[]
  speechSynthesis.addEventListener=(id,fn)=>queueMicrotask(fn)
 },{...audio,chime:bell})
 await go(6);await key('e');await p.locator('#fieldCue').click()
 for(const [i,a] of ['clock','ding','three','breakfast','tower','three'].entries()){
  if(i>0&&i%2===0)await click('moreNature')
  await say(a)
 }
 const log=await p.evaluate(()=>window.plays)
 assert.equal(log.filter(k=>k==='chime').length,5)
 assert.equal(log.filter(k=>k==='listen to the bell').length,3)
 await click('close');await key('Escape');await click('sound');await click('close')
 await go(8);await key('e');await click('repeat');await click('hint')
 assert.equal((await p.evaluate(()=>window.plays)).length,log.length)
 for(const [width,height] of [[390,844],[844,390],[1280,720]]){
  await p.setViewportSize({width,height})
  assert(await p.locator('.exchange').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 await click('close')
 await key('f');await go(9);await key('e')
 await p.keyboard.down('Shift');await p.keyboard.down('w')
 try{await p.locator('.exchange').waitFor({timeout:7000})}finally{await p.keyboard.up('w');await p.keyboard.up('Shift')}
 await snap('outing-eye');assert.match(await p.locator('.line').innerText(),/wings/)
 await click('close');await click('profile');await click('slot1');await click('journal')
 assert.match(await p.locator('.field-book summary').innerText(),/0 \/ 39/)
 console.log('PASS 37 English clips, chime count, mute, 3 screen sizes, first-person sprint, slots')
}
