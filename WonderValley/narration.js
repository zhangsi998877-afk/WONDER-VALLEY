import bellSound from './village-bell.mp3'
import trailClips from './trails-vocals.json'
import outingClips from './outing-vocals.json'
import vocals from './vocals.json'
import fairyChinese from './fairy-zh.json'
import npcLines from './npc-lines.json'
import guides from './guide-lines.json'

// Each speaker keeps their own cast even when two characters share a line.
const profiles={
 pippa:{zh:/Huihui|慧慧/i,en:/Hazel|Jenny/i,pitch:1.04,rate:.94},
 otto:{zh:/Kangkang|康康/i,en:/David|Mark/i,pitch:.97,rate:.86},
 finn:{zh:/Kangkang|康康/i,en:/George|Daniel/i,pitch:1.22,rate:1.04},
 benny:{zh:/Kangkang|Yunxi|Yunjian|康康/i,en:/David|Mark|George|Daniel/i,pitch:.83,rate:.95},
 fairy:{zh:/Yaoyao|Xiaoxiao|瑶瑶/i,en:/Zira|Samantha|Hazel/i,pitch:1.24,rate:.96},
 boy:{zh:/Kangkang|Yunxi|康康/i,en:/Mark|David|Alex/i,pitch:1.16,rate:1},
 girl:{zh:/Huihui|Xiaoyi|慧慧/i,en:/Jenny|Hazel|Zira|Samantha/i,pitch:1.08,rate:.94}
}
const synth=window.speechSynthesis
const localVoices=()=>synth?.getVoices().filter(v=>v.localService)||[]
localVoices() // start loading the browser's offline voice list
let current=0,dispose
export function silence(){
 current++
 dispose?.()
}
function waitForVoices(){
 if(!synth||localVoices().length)return Promise.resolve()
 return new Promise(resolve=>{
  function finish(){
   clearTimeout(timer)
   synth.removeEventListener('voiceschanged',finish)
   dispose=null
   resolve()
  }
  const timer=setTimeout(finish,1400)
  dispose=finish
  synth.addEventListener('voiceschanged',finish)
 })
}
function clip(base64,slow){
 return new Promise(resolve=>{
  const player=new Audio('data:audio/mpeg;base64,'+base64)
  player.preservesPitch=true
  player.playbackRate=slow?.78:1
  let active=true
  function finish(ok){
   if(!active)return
   active=false
   clearTimeout(timer)
   player.onended=player.onerror=dispose=null
   if(!ok)player.pause()
   resolve(ok)
  }
  const timer=setTimeout(()=>finish(false),12000)
  player.onended=()=>finish(true)
  player.onerror=dispose=()=>finish(false)
  player.play().catch(()=>finish(false))
 })
}
const chinese=/[\u3400-\u9fff]/
// Select by actor, even for a single word, a feedback-only turn or a replay.
// Prefer a local Mandarin/English speaker. A monolingual voice must actually
// support the requested language; never route speech to a network service.
function bilingualVoice(role,voices=localVoices()){
 const profile=profiles[role]
 const candidates=voices.filter(v=>/multilingual/i.test(v.name)||
  (/^zh/i.test(v.lang)&&/huihui|kangkang|yaoyao|慧慧|康康|瑶瑶/i.test(v.name)))
 return candidates.find(v=>profile.zh.test(v.name))||
        candidates.find(v=>profile.en.test(v.name))||candidates[0]
}
function localVoice(role,lang){
 const profile=profiles[role],voices=localVoices()
 const candidates=voices.filter(v=>v.lang.toLowerCase().startsWith(lang))
 return bilingualVoice(role,voices)||candidates.find(v=>profile[lang].test(v.name))||candidates[0]
}
function systemVoice(role,text,slow,preferred){
 const profile=profiles[role],lang=chinese.test(text)?'zh':'en'
 const voice=preferred||localVoice(role,lang)
 if(!voice)return Promise.resolve(false)
 return new Promise(resolve=>{
  const u=new SpeechSynthesisUtterance(text)
  u.voice=voice
  u.lang=voice.lang
  u.rate=profile.rate*(slow?.76:1)
  u.pitch=profile.pitch
  function finish(ok){
   clearTimeout(timer)
   u.onend=u.onerror=dispose=null
   if(!ok)synth.cancel()
   resolve(ok)
  }
  const timer=setTimeout(()=>finish(false),5000+text.length*550)
  u.onend=()=>finish(true)
  u.onerror=dispose=()=>finish(false)
  synth.speak(u)
 })
}

function recording(role,text){
 // Chinese and bilingual story lines use the full subtitle, including punctuation.
 if(Object.hasOwn(guides[role]||{},text))return guides[role][text]
 if(role==='fairy'&&Object.hasOwn(fairyChinese,text))return fairyChinese[text]
 const lines=npcLines[role]
 if(lines&&Object.hasOwn(lines,text))return lines[text]
 if(!/^[a-zA-Z\s’'.,!?/]+$/.test(text))return
 const key=text.toLowerCase().replaceAll('’',"'").replace(/[^a-z0-9']+/g,' ').trim()
 if(role==='fairy'&&Object.hasOwn(trailClips.fairy,key))return trailClips.fairy[key]
 if(role==='fairy'&&Object.hasOwn(outingClips.fairy,key))return outingClips.fairy[key]
 if(Object.hasOwn(vocals[role]||{},key))return vocals[role][key]
}

// The exploration speaker button and ordinary replay must pick the same voice.
export function manualSubtitle(role,line,subtitle){
 return role==='fairy'&&!!subtitle&&!Object.hasOwn(guides.fairy||{},line)&&
  !!recording(role,line)&&!Object.hasOwn(npcLines.fairy,subtitle)
}

function parts(role,text,card){
 // General announcements may be appended to a partner's own reply.
 const notice=text.indexOf(' 接到「')
 if(notice>0)return [[role,text.slice(0,notice)],['fairy',text.slice(notice+1)]]
 const guide=text.indexOf('打开地图可以结束做客。')
 if(guide>0)return [[role,text.slice(0,guide)],['fairy',text.slice(guide)]]
 const build=text.indexOf('按 B 摆放')
 if(build>0)return [[role,text.slice(0,build)],['fairy',text.slice(build)]]
 const desk=role==='benny'&&text.match(/^(把(?:已有的|一张新)书桌搬到)([一二]楼[左右]窗，)(其他家具保持原样。)$/)
 if(desk&&desk.slice(1).every(s=>recording(role,s)))return desk.slice(1).map(s=>[role,s])
 // A textbook prompt has a fixed character line followed by a changing glossary clue.
 if(card?.lesson&&text===card.zh&&role===card.role){
  const match=text.match(/^(.+?。) (提示词是「.+」。)$/)
  if(match)return [[role,match[1]],['fairy',match[2]]]
  const color='用这个颜色回答：'
  if(text.startsWith(color))return [[role,'用这个颜色回答。'],['fairy',text.slice(color.length)]]
  // Other generated vocabulary clues are coaching instructions, not quotes.
  return [['fairy',text]]
 }
 return [[role,text]]
}

// Where a dialogue card is only half recorded, keep the two halves on
// a single local actor. Independent guide notes never replace an NPC's line.
function pairVoice(card){
 const complete=text=>{
  const lines=parts(card.role,text,card)
  if(card.lesson&&text===card.zh&&lines.length>1)return !!recording(card.role,lines[0][1])
  return lines.every(([role,s])=>role!==card.role||recording(role,s))
 }
 if(complete(card.en)&&complete(card.zh))return null
 return bilingualVoice(card.role)
}
export async function narrate(turn,slow,onMissing,card=null){
 silence()
 const ticket=current
 const isCard=(role,text)=>card&&role===card.role&&(text===card.en||text===card.zh)
 let shared=null
 if(turn.some(([role,text])=>isCard(role,text))){
  shared=pairVoice(card)
  if(shared===undefined&&!localVoices().length){
   await waitForVoices()
   if(ticket!==current)return
   shared=pairVoice(card)
  }
 }
 for(const [speaker,raw] of turn){
  const role=Object.hasOwn(profiles,speaker)||speaker==='chime'?speaker:'fairy'
  const text=raw?.trim()
  if(!text)continue
  if(role==='chime'){
   await clip(bellSound,false)
   if(ticket!==current)return
   continue
  }
  for(const [actor,phrase] of parts(role,text,card)){
   const preferred=shared&&actor===role&&isCard(role,text)?shared:null
   const take=!preferred&&recording(actor,phrase)
   if(take){
    const played=await clip(take,slow)
    if(ticket!==current)return
    if(played)continue
    if(actor==='fairy'){onMissing();continue}
   }
   await waitForVoices()
   if(ticket!==current)return
   const read=await systemVoice(actor,phrase,slow,preferred)
   if(ticket!==current)return
   if(!read)onMissing()
  }
 }
}
