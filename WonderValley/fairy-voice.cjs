const assert=require('node:assert/strict')
module.exports=async (p,snap)=>{
 const click=id=>p.locator('[data-a="'+id+'"]:visible').first().click({timeout:7000})
 const key=k=>p.keyboard.press(k)
 const logs=()=>p.evaluate(()=>window.voiceAudit.splice(0))
 const book={}
 for(const file of ['trails-vocals','outing-vocals','npc-lines']){
  for(const [k,v] of Object.entries(require('./'+file+'.json').fairy))book[v.slice(1152,1280)+v.length]=k
 }
 for(const [k,v] of Object.entries(require('./fairy-zh.json')))book[v.slice(1152,1280)+v.length]=k
 await p.evaluate(book=>{
  window.voiceAudit=[]
  Audio.prototype.play=function(){
   const src=this.src.split(',')[1],key=src&&book[src.slice(1152,1280)+src.length]
   if(key)window.voiceAudit.push([key,this.playbackRate])
   queueMicrotask(()=>this.onended?.())
   return Promise.resolve()
  }
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  const voices=['Huihui','Kangkang','Yaoyao'].map(name=>({name:'Microsoft '+name,lang:'zh-CN',localService:true}))
  speechSynthesis.getVoices=()=>voices
  speechSynthesis.speak=u=>{window.voiceAudit.push([u.voice.name,u.text,u.pitch,u.rate]);queueMicrotask(()=>u.onend?.())}
 },book)
 const soccer=async()=>{
  await key('m');await click('trailMap');await click('trail-goal')
  await key('e');await p.locator('#fieldCue').filter({hasText:'中间'}).waitFor()
  await key('e');await p.locator('.exchange').waitFor()
 }
 const launchKite=async()=>{
  await key('e')
  await p.keyboard.down('w')
  try{await p.locator('.exchange').waitFor({timeout:12000})}finally{await p.keyboard.up('w')}
 }
 const say=async words=>{await p.fill('#words',words);await key('Enter')}
 await key('m');await click('trailMap');await click('trail-kite')
 await launchKite()
 await say('diamond');await say('red')
 await click('moreNature')
 await p.keyboard.down('w')
 try{await p.locator('.exchange').waitFor({timeout:12000})}finally{await p.keyboard.up('w')}
 const wind='什么使风筝飞起来？'
 assert.deepEqual((await logs()).at(-1),['what makes a kite fly',1])
 assert.equal(await p.locator('.npc-text .muted').innerText(),wind)
 await click('readSubtitle');assert.deepEqual(await logs(),[[wind,1]])
 await click('repeat');assert.deepEqual(await logs(),[['what makes a kite fly',1]])
 await snap('fairy-kite-bilingual')
 await click('close')
 const device=(t,voice='Yaoyao',pitch=1.24,rate=.96)=>['Microsoft '+voice,t,pitch,rate]
 const q='What did you just kick?',zh='刚才你踢的是什么？'
 await soccer()
 await snap('fairy-soccer')
 assert.deepEqual(await logs(),[['watch the arrow and kick',1],device(q)])
 assert.equal(await p.locator('.npc-text .muted').innerText(),zh)
 await click('repeat');assert.deepEqual(await logs(),[device(q)])
 await click('readSubtitle');assert.deepEqual(await logs(),[device(zh)])
 for(const [width,height] of [[390,844],[844,390],[1280,720]]){
  await p.setViewportSize({width,height})
  assert(await p.locator('.exchange').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 await p.fill('#words','ball');await key('Enter')
 assert.deepEqual(await logs(),[device('ball','Huihui',1.08,.94),device('Which foot did you use?')])
 await click('repeat');assert.deepEqual(await logs(),[device('Which foot did you use?')])
 await p.fill('#words','left');await key('Enter')
 assert.deepEqual((await logs()).slice(-1),[device('What a great goal!')])
 await click('readSubtitle');assert.deepEqual(await logs(),[device('好球！这一球进得真漂亮。')])
 await click('close');await key('m');await click('go6');await key('e');await key('e')
 const sub=await p.locator('.npc-text .muted').innerText()
 assert.deepEqual((await logs()).slice(-2),[['what can you see on the tower',1],[sub,1]])
 assert.equal(await p.locator('.subtitle-reader').count(),0)
 await click('close');await key('Escape');await click('slow');await click('subtitle');await click('close')
 await soccer()
 assert.deepEqual(await logs(),[['watch the arrow and kick',.78],['which way did the ball go',.78]])
 assert.equal(await p.locator('.subtitle-reader,.npc-text .muted').count(),0)
 console.log('PASS: recorded kite pair, same bilingual voice for missing pair, soccer card, repeat, optional narration, both questions, result, recorded pair, slow, captions off, three viewport widths')
}

