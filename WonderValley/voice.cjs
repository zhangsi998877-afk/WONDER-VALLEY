const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:5000})
 const status=()=>p.locator('#panel').innerText()
 await p.evaluate(()=>{
  window.voicesPlayed=[]
  const getMedia=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
  navigator.mediaDevices.getUserMedia=async opts=>{
   const stream=await getMedia(opts)
   window.micTracks=stream.getAudioTracks()
   return stream
  }
  const original=Audio.prototype.play
  Audio.prototype.play=function(){
   window.voicesPlayed.push(this)
   return original.call(this)
  }
 })
 await p.keyboard.press('v');await click('mic');await click('micAllow');await click('mic')
 await p.getByText(/正在听英语/).waitFor({timeout:5000})
 assert(await p.evaluate(()=>voicesPlayed.length>=2&&voicesPlayed.every(a=>a.paused&&!a.error)))
 await p.waitForTimeout(2400);await click('mic')
 await p.locator('[data-a="sendVoice"]').waitFor({timeout:14000}).catch(async e=>{console.log(await status());throw e})
 console.log(await status());await snap('mic')
 await p.waitForFunction(()=>voicesPlayed.at(-1).readyState>=2&&!voicesPlayed.at(-1).paused)
 const count=await p.evaluate(()=>voicesPlayed.length)
 await click('sendVoice')
 assert(await p.evaluate(count=>voicesPlayed.length===count+1&&voicesPlayed[count-1].paused,count))
 assert((await status()).includes('苹果树旁'));await click('confirmBird');await click('close')
 await p.keyboard.press('v');await click('mic')
 await p.getByText(/正在听英语/).waitFor()
 await p.keyboard.down('s')
 try{await p.waitForFunction(()=>!document.querySelector('.exchange')&&window.micTracks.every(t=>t.readyState==='ended'))}finally{await p.keyboard.up('s')}
 await p.keyboard.press('v');assert.equal(await p.locator('.exchange').count(),0)
 assert(await p.evaluate(()=>voicesPlayed.every(a=>a.paused)))
 console.log('PASS: walking out of range cancels the microphone and audio')
 await click('journal');console.log(await status());assert.equal(await p.locator('.counts > div').filter({hasText:'独立'}).locator('strong').innerText(),'1')
 await click('parent');await click('micAllow');assert((await status()).includes('尚未授权'))
 console.log('PASS: audio capture, local ASR, confirmation, journal and revocation')
}
