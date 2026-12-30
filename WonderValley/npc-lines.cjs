const assert=require('node:assert/strict')
const lines=require('./npc-lines.json')
module.exports=async p=>{
 const key=k=>p.keyboard.press(k),click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
 const log=()=>p.evaluate(()=>window.logs.splice(0))
 const lookup={}
 for(const [id,clips] of Object.entries(lines))for(const [text,src] of Object.entries(clips))lookup[src.slice(1000,1096)+src.length]=[id,text]
 await p.evaluate(lookup=>{
  window.logs=[]
  Audio.prototype.play=function(){
   const src=this.src.split(',')[1]
   window.logs.push(lookup[src.slice(1000,1096)+src.length]||['en'])
   queueMicrotask(()=>this.onended?.())
   return Promise.resolve()
  }
  speechSynthesis.getVoices=()=>['en-US','zh-CN'].map((lang,i)=>({localService:true,name:i?'Microsoft Huihui':'Microsoft David',lang}))
  speechSynthesis.speak=u=>{window.logs.push([u.voice.name,u.text]);queueMicrotask(()=>u.onend?.())}
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
 },lookup)
 for(const [place,id] of [[0,'benny'],[3,'pippa'],[5,'otto'],[6,'finn'],[4,'fairy']]){
  await key('m');await click('go'+place);await key('v')
  const sub=await p.locator('.npc-text .muted').innerText()
  assert.deepEqual(await log(),[['en'],[id,sub]])
  await click('repeat');assert.deepEqual(await log(),[['en'],[id,sub]])
  await click('taleOpen')
  let pair=await log()
  assert(pair.length===2&&pair[0][0]===pair[1][0],JSON.stringify(pair))
  await click('close');await key('Escape');await click('subtitle');await click('close')
  await key('v');assert.deepEqual(await log(),[['en']]);await click('close')
  await key('Escape');await click('subtitle');await click('close')
  console.log('PASS',id,'opener, replay, story voice continuity, subtitles off')
 }
 await key('m');await click('go6');await key('e')
 if(await p.locator('#fieldCue').isVisible())await key('e')
 const subtitle=await p.locator('.npc-text .muted').innerText()
 assert.deepEqual((await log()).slice(-2),[['en'],['fairy',subtitle]])
 console.log('PASS fairy outing prompt')
}
