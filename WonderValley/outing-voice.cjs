const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:6000})
 const key=k=>p.keyboard.press(k)
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wonder-valley-1-0')))
 await key('m');await click('go7')
 await p.evaluate(()=>{
  window.microphones=0
  const native=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
  navigator.mediaDevices.getUserMedia=async options=>{
   window.microphones++
   const result=await native(options)
   window.tracks=result.getAudioTracks()
   return result
  }
 })
 await key('e')
 await click('mic')
 assert.equal(await p.evaluate(()=>window.microphones),0)
 await click('micAllow')
 assert.equal(await p.evaluate(()=>window.microphones),0)
 assert.match(await p.locator('.line').innerText(),/Which flower/)
 await click('mic');await p.getByText(/正在听英语/).waitFor()
 await p.waitForTimeout(2200);await click('mic')
 await p.locator('[data-a="sendVoice"]').waitFor({timeout:20000})
 const words=await p.locator('.heard').innerText()
 console.log(words)
 assert.match(words,/red/)
 assert.equal((await save()).log.length,0)
 assert(await p.evaluate(()=>window.tracks.every(t=>t.readyState==='ended')))
 await click('sendVoice')
 assert((await save()).log[0].voice)
 assert.match(await p.locator('.line').innerText(),/Who is it for/)
 await snap('outing-confirmed')
 await click('mic');await p.getByText(/正在听英语/).waitFor()
 await p.keyboard.down('s')
 await p.locator('.exchange').waitFor({state:'detached',timeout:5000})
 await p.keyboard.up('s')
 assert(await p.evaluate(()=>window.tracks.every(t=>t.readyState==='ended')))
 assert.equal((await save()).log.length,1)
 console.log('PASS: adult gate, offline recognition, confirmation, interrupted recording')
}
