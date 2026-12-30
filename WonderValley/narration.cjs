const assert=require('node:assert/strict')
const vocals=JSON.parse(JSON.stringify(require('./vocals.json')))
const lines=require('./npc-lines.json')
for(const [role,map] of Object.entries(lines))Object.assign(vocals[role],map)

module.exports=async(p,snap)=>{
 const key=k=>p.keyboard.press(k)
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
 const send=async text=>{await p.locator('#words').fill(text);await key('Enter')}
 const log=()=>p.evaluate(()=>window.heard)
 const wait=text=>p.waitForFunction(t=>window.heard.includes(t),text)
 const total=await p.evaluate(async library=>{
  const ctx=new OfflineAudioContext(1,24000,24000)
  let count=0
  for(const [role,clips] of Object.entries(library))for(const [text,src] of Object.entries(clips)){
   const bytes=Uint8Array.from(atob(src),c=>c.charCodeAt(0))
   const decoded=await ctx.decodeAudioData(bytes.buffer)
   if(decoded.duration<.25||!decoded.getChannelData(0).some(v=>Math.abs(v)>.1))throw Error(role+' '+text)
   count++
  }
  return count
 },vocals)
 assert.equal(total,135+Object.values(lines).reduce((n,clips)=>n+Object.keys(clips).length,0))
 console.log('PASS: decoded',total,'non-silent clips')
 const lookup={}
 for(const [role,clips] of Object.entries(vocals)){
  for(const [key,src] of Object.entries(clips)){
   const id=src.slice(3000,3128)+src.length
   assert(!lookup[id])
   lookup[id]=role+' '+key
  }
 }
 await p.evaluate(lookup=>{
  window.heard=[]
  const play=Audio.prototype.play
  Audio.prototype.play=function(){
   const src=this.src.split(',')[1],label=lookup[src.slice(3000,3128)+src.length]
   window.heard.push('play '+this.playbackRate+' '+label)
   for(const event of ['ended','error','pause'])this.addEventListener(event,()=>window.heard.push(event+' '+label))
   return play.call(this)
  }
  const speak=speechSynthesis.speak.bind(speechSynthesis)
  window.voiceChoices=[]
  const cancel=speechSynthesis.cancel.bind(speechSynthesis)
  speechSynthesis.cancel=()=>{window.heard.push('cancel speech');cancel()}
  speechSynthesis.speak=u=>{
   if(!u.voice?.localService)throw Error('Remote voice selected')
   window.voiceChoices.push([u.text,u.voice.voiceURI,u.pitch,u.rate])
   window.heard.push('speech '+u.text)
   for(const event of ['start','error','end'])u.addEventListener(event,e=>window.heard.push((['canceled','interrupted'].includes(e.error)?'interrupted':event)+' '+u.text))
   speak(u)
  }
 },lookup)
 try{
 await key('v')
 await p.locator('.topics summary').click()
 await click('invite')
 await wait('ended benny can i come over')
 await snap('spoken-invite')
 await wait('ended benny 邀请我去你的家吧。')
 await click('hint')
 await wait('play 1 fairy come visit')
 await click('hint')
 await wait('play 1 fairy come to my house')
 await click('repeat')
 await wait('pause fairy come to my house')
 await send('Come to my house!')
 await wait('ended girl come to my house')
 await wait("play 1 benny thanks let's go to your house")
 await click('visitHome')
 await wait('speech Where should I sit?')
 await wait('speech 告诉我坐在哪里。也可以先摆一把椅子。')
 const first=await p.evaluate(()=>window.voiceChoices.slice(-2))
 assert.deepEqual(first[0].slice(1),first[1].slice(1))
 const cancels=(await log()).filter(x=>x==='cancel speech').length
 await click('close')
 assert.equal((await log()).filter(x=>x==='cancel speech').length,cancels+1)
 await key('Escape');await click('slow');await click('close')
 await key('v')
 await p.waitForFunction(()=>window.voiceChoices.filter(v=>v[0]==='Where should I sit?').length===2)
 const slow=await p.evaluate(()=>window.voiceChoices.filter(v=>v[0]==='Where should I sit?').at(-1))
 assert.deepEqual(slow.slice(1,3),first[0].slice(1,3))
 assert(slow[3]<first[0][3])
 await send('I have a secret')
 await wait('speech I have a secret')
 await wait('end 这里还没有椅子。按 B 摆一把，再叫我坐下吧。')
 await click('close')
 await key('Escape');await click('sound');await click('close')
 const count=(await log()).length
 await key('v');await click('repeat');await click('hint')
 assert(!(await log()).slice(count).some(s=>/^(play|speech)/.test(s)))
 await click('close')
 await key('Escape');await click('sound');await click('slow');await click('close')
 await key('m');await click('farewell')
 await key('m');await click('go4');await key('e')
 await wait('play 1 fairy which light do you like')
 await send('Blue')
 await wait('play 1 girl blue')
 await wait("play 1 fairy let's light up your room")
 await click('repeat')
 await click('close')
 await click('profile');await click('heroes');await click('choose-boy');await click('heroApply')
 if(await p.locator('#panel').isVisible())await click('close')
 await key('m');await click('go0');await key('v');await send('By the tree.')
 await wait('play 1 boy by the tree')
 await wait('play 1 benny here how about this')
 await click('confirmBird');await wait('play 1 benny a little bird is home')
 await snap('spoken-done')
 await click('repeat')
 await wait('ended benny a little bird is home')
 await wait('ended benny 鸟屋在苹果树旁。小鸟住进来啦！专料余额 0。')
 await click('close')
 for(const [place,cue,example] of [[3,'pippa what shall we plant today','carrots please'],[5,'otto where would you like to go','to the farm please'],[6,'finn what should i paint','a flower please']]){
  await key('m');await click('go'+place);await key('v')
  await wait('play 1 '+cue)
  await wait('play 1 '+cue.split(' ')[0]+' '+await p.locator('.npc-text .muted').innerText())
  await click('hint');await click('hint')
  await wait('play 1 fairy '+example)
  await send(example);await wait('play 1 boy '+example)
  await click('close')
 }
 const history=await log()
 assert(!history.some(s=>s.startsWith('error ')||s.includes('undefined')))
 assert.equal(history.filter(s=>s==='play 1 benny a little bird is home').length,2)
 console.log('PASS: seven roles, subtitles, system speech, follow-up, repeat, interruption, mute and slow playback')
 }catch(e){console.log(await log());console.log(await p.locator('#panel').innerText());throw e}
}
