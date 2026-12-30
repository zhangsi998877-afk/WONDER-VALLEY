import score from './溪湾晨光.mp3'

export const musicLevel=profile=>Number.isFinite(profile.musicVolume)?Math.min(100,Math.max(0,profile.musicVolume)):45

// One transport spans the title, map, editor and rooms. Decode only after a user gesture.
export function soundtrack(profile,onError){
 let ctx,gain,started=false,failed=false,hidden=document.hidden
 let talking=false,listening=false,reading=0,serial=0,paused=false
 function fail(){
  if(failed)return
  failed=true
  ctx?.close().catch(()=>{})
  onError()
 }
 function mix(){
  if(!ctx||failed)return
  const settings=profile()
  const volume=musicLevel(settings)/100
  const pause=hidden||settings.music===false||!volume
  const level=pause||listening?0:volume*((talking||reading) ? .16 : 1)
  const now=ctx.currentTime
  const param=gain.gain
  param.cancelScheduledValues(now)
  if(!level)param.setValueAtTime(0,now)
  else param.setTargetAtTime(level,now,talking||reading ? .035 : .16)
  if(pause!==paused){
   paused=pause
   if(paused)ctx.suspend().catch(()=>{})
   else ctx.resume().catch(()=>{})
  }
 }
 async function unlock(){
  if(failed||hidden||profile().music===false||!musicLevel(profile()))return
  if(ctx){
   if(!paused&&ctx.state==='suspended')ctx.resume().catch(()=>{})
   return
  }
  try{
   ctx=new AudioContext()
   gain=ctx.createGain()
   gain.gain.value=0
   gain.connect(ctx.destination)
   ctx.resume().catch(()=>{})
   const bytes=Uint8Array.from(atob(score),v=>v.charCodeAt(0))
   const buffer=await ctx.decodeAudioData(bytes.buffer)
   const source=ctx.createBufferSource()
   source.buffer=buffer
   source.loop=true
   source.connect(gain)
   source.start()
   started=true
   mix()
  }catch{fail()}
 }
 function gesture(){
  if(!started||ctx?.state==='suspended')unlock()
 }
 for(const type of ['click','keydown'])document.addEventListener(type,gesture,true)
 function visibility(value){hidden=value;mix()}
 document.addEventListener('visibilitychange',()=>visibility(document.hidden))
 window.addEventListener('pagehide',()=>visibility(true))
 window.addEventListener('pageshow',()=>visibility(document.hidden))
 return {
  settings(){mix();if(!ctx)unlock()},
  dialogue(active){talking=active;mix()},
  microphone(active){listening=active;mix()},
  reading(){
   const id=reading=++serial
   mix()
   return ()=>{if(reading===id){reading=0;mix()}}
  }
 }
}
