const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{spawn,execFileSync}=require('child_process'),{once}=require('events')
process.chdir(path.resolve(__dirname,'../../proofs/奔跑试选'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:850}})
 page.on('pageerror',e=>{console.log(e);process.exitCode=1})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
 const url=pathToFileURL(path.resolve('四套跑姿.html')).href
 await page.goto(url+'#render')
 const shot=async(...a)=>Buffer.from(await page.evaluate(args=>window.shot(...args),a),'base64')
 if(!process.argv[2]){
 for(const [sex,angle,t,tag,title] of [['girl',61,0,'女孩跑姿','女孩    /    斜前方'],['girl',90,.075,'侧面','女孩    /    侧面'],['boy',180,.23,'背面','男孩    /    背面'],['boy',22,.18,'男孩跑姿','男孩    /    正面']])fs.writeFileSync(tag+'.jpg',await shot(sex,angle,t,title))
 }else{
 const ffmpeg=execFileSync('python',['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
 const out=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','-','-an','-c:v','libx264','-preset','fast','-threads','4','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart','奔跑动作对比.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'close')
 try{
 for(const [sex,angle,n,rate,desc] of [['girl',61,90,1,'女孩    /    斜前方     ·     常速'],['girl',90,90,.5,'女孩    /    侧面     ·     0.5×'],['girl',180,75,1,'女孩    /    背面     ·     常速'],['boy',48,90,1,'男孩    /    斜前方     ·     常速'],['boy',117,75,.5,'男孩    /    斜后方     ·     0.5×'],['boy',180,60,1,'男孩    /    背面     ·     常速']]){
  for(let f=0;f<n;f++)if(!out.stdin.write(await shot(sex,angle,f/30*rate,desc)))await once(out.stdin,'drain')
  console.log(desc)
 }
 }finally{out.stdin.end()}
 if((await done)[0])throw Error('encode')
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
