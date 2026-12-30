const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const {spawn,execFileSync}=require('child_process'),{once}=require('events')
process.chdir(path.resolve(__dirname,'../../proofs/手部重制'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const errors=[]
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
 await p.addInitScript(()=>{
  // Drive the game's own render loop in 1/30 s steps on the software renderer.
  let now=1000,seq=0,queue=new Map()
  performance.now=()=>now
  window.requestAnimationFrame=cb=>{queue.set(++seq,cb);return seq}
  window.cancelAnimationFrame=i=>queue.delete(i)
  window.advance=()=>{now+=1000/30;const q=queue;queue=new Map();for(const f of q.values())f(now)}
 })
 await p.goto(pathToFileURL(path.resolve('../../../WonderValley/index.html')).href)
 await p.evaluate(()=>{document.querySelector('#play').click();advance()})
 const ffmpeg=execFileSync('python',['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
 const frames=path.resolve('../../../tmp/grip-frames')
 fs.mkdirSync(frames,{recursive:true})
 let num=0
 const push=(code,down)=>p.evaluate(([code,down])=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true})),[code,down])
 const esc=async()=>{await push('Escape',true);await push('Escape',false)}
 console.log('Ready')
 for(const [hero,x,z,yaw,key,shift,count] of [['girl',0,12,0,'w','ShiftLeft',94],['boy',0,7,0,'w','ShiftRight',94]]){
  await esc()
  await p.evaluate(({hero,x,z,yaw})=>{
   document.querySelector('[data-a=title]').click()
   const k='wonder-valley-1-0',d=JSON.parse(localStorage[k])
   localStorage[k]=JSON.stringify({...d,x,z,hero,yaw,firstPerson:true})
   document.querySelector('#play').click()
   if(hero==='boy'){window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}));document.querySelector('[data-a=go7]').click()}
   for(let i=0;i<4;i++)advance()
  },{hero,x,z,yaw})
  for(let f=0;f<count;f++){
   if(f===3)await push('Key'+key.toUpperCase(),true)
   if(f===15)await push(shift,true)
   if(f===count-19)await push(shift,false)
   if(f===count-11)await push('Key'+key.toUpperCase(),false)
   const buf=Buffer.from(await p.evaluate(()=>{advance();return document.querySelector('#world').toDataURL('image/jpeg',.97).split(',')[1]}),'base64')
   if(f===42||f===33)fs.writeFileSync(hero+'-'+f+'.jpg',buf)
   fs.writeFileSync(path.join(frames,num+'.jpg'),buf);if(num++%30===0)console.log(num)
  }
  await esc()
  const state=await p.evaluate(()=>{document.querySelector('[data-a=save]').click();return JSON.parse(localStorage['wonder-valley-1-0'])})
  console.log(hero,state.x,state.z)
  assert.equal(state.hero,hero);assert(state.firstPerson);if(hero==='girl')assert(Math.hypot(state.x-x,state.z-z)>13)
 }
 execFileSync(ffmpeg,['-loglevel','error','-y','-framerate','30','-i',path.join(frames,'%d.jpg'),'-frames:v',String(num),'-an','-c:v','libx264','-threads','3','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','轻快小跑-手部重制.mp4'])
assert.deepEqual(errors,[])
 }catch(e){console.log(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

