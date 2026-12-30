export const localVoice=location.origin==='http://127.0.0.1:18163'
let sess
export function abortMic(){
 let s=sess;sess=null
 if(s){s.stream?.getTracks().forEach(t=>t.stop());s.node?.disconnect();s.ctx?.close().catch(()=>{});s.request.abort();clearTimeout(s.clock)}
}
export async function microphone(onready,finish){
 if(sess?.stream){sess.finish();return}
 abortMic()
 let s=sess={request:new AbortController()},buffers=[],size=0
 try{
  s.ctx=new AudioContext({sampleRate:16000});await s.ctx.resume()
  if(sess!==s)return
  let stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}})
  if(sess!==s){stream.getTracks().forEach(t=>t.stop());return}
  s.stream=stream
  const script=`class Capture extends AudioWorkletProcessor {
   process(inputs){
    const samples=inputs[0]?.[0]
    if(samples)this.port.postMessage(samples)
    return true
   }
  }
  registerProcessor('capture',Capture)`
  const url=URL.createObjectURL(new Blob([script],{type:'application/javascript'}))
  try{await s.ctx.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
  if(sess!==s)return
  let source=s.ctx.createMediaStreamSource(stream),node=s.node=new AudioWorkletNode(s.ctx,'capture')
  node.port.onmessage=e=>{
   if(s.busy||sess!==s)return
   let floats=e.data,a=new Int16Array(floats.length)
   for(let i=0;i<a.length;i++)a[i]=Math.max(-32767,Math.min(32767,Math.round(floats[i]*32767)))
   buffers.push(a);size+=a.length
  }
  source.connect(node);node.connect(s.ctx.destination)
  s.finish=async()=>{
   if(sess!==s||s.busy)return
   s.busy=true;clearTimeout(s.clock);stream.getTracks().forEach(t=>t.stop());node.disconnect();onready(false)
   let all=new Int16Array(size),i=0;for(let b of buffers){all.set(b,i);i+=b.length}
   s.clock=setTimeout(()=>s.request.abort(),13500)
   try{
    let res=await fetch('/listen',{method:'POST',headers:{'Content-Type':'application/octet-stream'},signal:s.request.signal,body:all})
    if(!res.ok)throw Error()
    let {text}=await res.json()
    if(sess===s){abortMic();finish(text)}
   }catch{if(sess===s){abortMic();finish(null)}}
  }
  onready(true);s.clock=setTimeout(s.finish,9500)
 }catch{if(sess===s){abortMic();finish(null)}}
}
