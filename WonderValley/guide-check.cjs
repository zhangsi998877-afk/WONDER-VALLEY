const assert=require('node:assert/strict')
module.exports=async p=>{
 const key=k=>p.keyboard.press(k)
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:6000})
 const say=async msg=>{await p.fill('#words',msg);await key('Enter')}
 const logs=()=>p.evaluate(()=>window.turns.splice(0))
 const clips=require('./guide-lines.json')
 const count=await p.evaluate(async clips=>{
  let count=0
  const ctx=new OfflineAudioContext(1,24000,24000)
  for(const lines of Object.values(clips))for(const [text,src] of Object.entries(lines)){
   const decoded=await ctx.decodeAudioData(Uint8Array.from(atob(src),c=>c.charCodeAt(0)).buffer)
   if(decoded.duration<.25||!decoded.getChannelData(0).some(v=>Math.abs(v)>.08))throw Error(text)
   count++
  }
  return count
 },clips)
 const takes={}
 for(const file of ['guide-lines','npc-lines','vocals'])for(const [role,lines] of Object.entries(require('./'+file+'.json'))){
  for(const [name,src] of Object.entries(lines))takes[src.slice(1152,1280)+src.length]=[role,name]
 }
 await p.evaluate(takes=>{
  window.turns=[]
  Audio.prototype.play=function(){
   const src=this.src.split(',')[1],take=takes[src.slice(1152,1280)+src.length]
   if(take)window.turns.push([...take,this.playbackRate])
   queueMicrotask(()=>this.onended?.())
   return Promise.resolve()
  }
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  const voices=['David','Huihui','Kangkang','Yaoyao'].map((name,i)=>({name,localService:true,lang:i?'zh-CN':'en-US'}))
  speechSynthesis.getVoices=()=>[{name:'Yaoyao online',localService:false,lang:'zh-CN'},...voices]
  speechSynthesis.speak=u=>{window.turns.push([u.voice.name,u.text,u.rate,u.pitch]);queueMicrotask(()=>u.onend?.())}
 },takes)
 await key('m');await click('go3');await key('v')
 await say('carrots');await logs()
 await say('yes')
 let sent=await logs()
 assert(sent.some(row=>row[0]==='pippa'&&row[1].includes('胡萝卜')),JSON.stringify(sent))
 assert(sent.some(row=>row[0]==='Yaoyao'&&row[1].startsWith('接到「菜园护栏')),JSON.stringify(sent))
 await click('repeat');assert.equal((await logs()).at(-1)[0],'Yaoyao')
 await click('close');await key('m');await click('go0')
 await key('Escape');await click('course');await p.selectOption('#unit','Unit 2');await click('saveCourse')
 await key('v');await logs();await click('lesson')
 sent=await logs()
 assert.equal(sent[0][0],'benny',JSON.stringify(sent))
 assert(sent[0][1].includes('paint the door'))
 assert.equal(sent[1][0],'benny')
 assert.equal(sent[2][0],'Yaoyao')
 await click('repeat')
 assert.deepEqual(await logs(),sent)
 await say('wrong')
 sent=await logs()
 assert.equal(sent.at(-1)[0],'Yaoyao',JSON.stringify(sent))
 await click('hint');const hint=await logs()
 assert(['Yaoyao','fairy'].includes(hint.at(-1)[0]),JSON.stringify(hint))
 await click('close');await key('Escape');await click('slow');await click('close')
 await key('v');await logs();await click('lesson')
 sent=await logs()
 assert.equal(sent[0][0],'benny')
 assert.equal(sent[0][2],.78)
 assert.equal(sent.at(-1)[0],'Yaoyao')
 assert(sent.at(-1)[2]<.96)
 await click('close');await key('Escape');await click('sound');await click('close')
 await key('v');await click('lesson');await click('repeat')
 assert.deepEqual(await logs(),[])
 console.log('PASS',count,'new recordings, actor to guide, commission, textbook, hints, retry, replay, slow, mute')
}
