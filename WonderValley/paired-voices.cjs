const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const vm=require('node:vm')
const bundle=buildSync({stdin:{contents:"export {outings} from './outings';export {narrate} from './narration'",resolveDir:__dirname},bundle:true,format:'iife',globalName:'game',write:false,loader:{'.mp3':'base64'}})
const voices=['Huihui','Kangkang','Yaoyao'].map(name=>({name:'Microsoft '+name,lang:'zh-CN',localService:true}))
const spoken=[]
class Audio{
 constructor(src){this.src=src}
 play(){spoken.push(this.src.split(',')[1]);queueMicrotask(()=>this.onended());return Promise.resolve()}
}
const env={Audio,queueMicrotask,setTimeout,clearTimeout,SpeechSynthesisUtterance:class{constructor(text){this.text=text}},window:{speechSynthesis:{
 getVoices:()=>voices,speak(u){spoken.push([u.voice.name,u.pitch,u.rate]);queueMicrotask(()=>u.onend())}
}}}
vm.runInNewContext(bundle.outputFiles[0].text,env)
const {outings,narrate}=env.game
const fairyZh=require('./fairy-zh.json')
const npc=require('./npc-lines.json').fairy
const failure=()=>assert.fail('voice missing')
;(async()=>{
 let recorded=0,local=0
 for(const group of Object.values(outings)){
  for(const [en,zh] of [...group.questions,[group.finish,group.thanks]]){
   const card={role:'fairy',en,zh}
   spoken.length=0
   await narrate([['fairy',en]],false,failure,card)
   await narrate([['fairy',zh]],false,failure,card)
   const [first,second]=spoken
   assert.equal(spoken.length,2,en)
   if(npc[zh]||fairyZh[zh]){
    assert.equal(typeof first,'string',en)
    assert.ok(second===(npc[zh]||fairyZh[zh]),zh)
    recorded++
   }else{
    assert.deepEqual(first,['Microsoft Yaoyao',1.24,.96],en)
    assert.deepEqual(second,first,zh)
    local++
   }
  }
 }
 for(const [role,voice] of Object.entries({fairy:'Yaoyao',pippa:'Huihui',benny:'Kangkang',finn:'Kangkang',otto:'Kangkang'})){
  const card={role,en:'A new question?',zh:'新问题？'}
  spoken.length=0
  await narrate([[role,card.en],[role,card.zh]],true,failure,card)
  assert.equal(spoken[0][0],'Microsoft '+voice)
  assert.deepEqual(spoken[0],spoken[1])
 }
 assert(fairyZh['什么使风筝飞起来？'])
 console.log('PASS:',recorded,'recorded pairs,',local,'bilingual TTS pairs, five character profiles')
})().catch(e=>{console.error(e);process.exitCode=1})
