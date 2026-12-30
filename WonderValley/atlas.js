import {places,clearings,river,bridges,groves,tracks,elevation} from './layout'

const destinations=[...places,...clearings]
const labels=[[6,22],[-40,-13],[12,-46],[90,-53],[-95,-58],[36,110],[-12,-115],[-7,79],[-95,81],[86,71]]
const rad=Math.PI*2
export function paintAtlas(canvas,x,z,heading,travel,activities){
 const c=canvas.getContext('2d'),s=canvas.width/280
 c.setTransform(s,0,0,s,s*140,s*140)
 let seed=938
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function disc(x,z,r,col,ry=r){
  c.fillStyle=col;c.beginPath();c.ellipse(x,z,r,ry,0,0,rad);c.fill()
 }
 function stroke(d,col,w){
  c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(new Path2D(d))
 }
 const gradient=c.createLinearGradient(-84,-127,59,120)
 for(const [v,col] of [[0,'#579787'],[.49,'#b1cc72'],[1,'#edcf77']])gradient.addColorStop(v,col)
 c.fillStyle=gradient;c.fillRect(-140,-140,280,280)
 for(let i=-139;i<140;i+=2)for(let j=-139;j<140;j+=2){
  let shade=(elevation(i+2,j+2)-elevation(i-2,j-2))*.093
  c.fillStyle=shade>0?'rgba(255,255,192,'+shade+')':'rgba(41,98,71,'+(-shade)+')'
  c.fillRect(i,j,2.1,2.1)
 }
 for(let i=0;i<4100;i++)disc(rand()*280-140,rand()*280-140,rand()*2.7,i%2?'#406e4320':'#fffcbe30',.75)
 c.setLineDash([2,3]);c.lineWidth=.6;c.strokeStyle='#446949aa';c.strokeRect(-128,-128,256,256);c.setLineDash([])
 for(const [a,b,r] of groves){
  for(let j=0;j<r*.59;j++){
   const t=rand()*rad,k=Math.sqrt(rand())*r,u=a+k*Math.cos(t),v=b+k*Math.sin(t)
   if(Math.abs(u-river(v))<7)continue
   disc(u+1,v,3.8,'#275d5444',2)
   stroke('M'+u+' '+v+'v-3','#926441',1.32)
   disc(u,v-4,3.1,'#246952',3.8);disc(u-.5,v-5,2.53,u<-65&&v>20?'#edb740':'#559549',3.18)
   disc(u-1.1,v-6,1.46,'#daec7f99')
  }
 }
 for(const d of tracks)stroke(d,'#a28451',3.45)
 for(const d of tracks)stroke(d,'#ffedb1',2.25)
 c.setLineDash([.35,2.43])
 for(const d of tracks)stroke(d,'#d4ac72',1.74)
 c.setLineDash([])
 let stream=''
 for(let i=-140;i<=140;i+=2)stream+=(stream?'L':'M')+river(i)+' '+i
 for(const [w,col] of [[12,'#659373'],[10,'#fff6c8'],[8.7,'#4baab7'],[6,'#6bcfcf']])stroke(stream,col,w)
 for(let i=-138;i<139;i+=2.9)disc(river(i)+rand()*5-2.5,i,rand()*.45+.19,'#ccfff2ad',.94)
 for(const b of bridges){
  c.save();c.translate(river(b),b)
  for(let i=-4;i<=4;i++)stroke('M'+i*1.43+' -2.08v4.16',i%2?'#c68948':'#aa6432',1.49)
  stroke('M-6.5 -2.3h13M-6.5 2.3h13','#724828',.86);c.restore()
 }
 // Hand-drawn landmarks sit beside the clickable markers.
 function cottage(u,v,roof,tower=false){
  c.save();c.translate(u,v)
  disc(.5,.45,6,'#2d674741',2.1)
  const h=tower?11:6
  c.fillStyle='#a5633d';c.fillRect(-4,-h,8,h)
  c.fillStyle='#ffe4ac';c.fillRect(-3.55,-h,6.7,h-.74)
  c.fillStyle='#286763';c.fillRect(-1.14,-3.8,2.28,3.65)
  c.fillStyle=roof
  const cap=new Path2D('M-5.35 '+(-h)+'L0 '+(-h-(tower?6:4.4))+'L5.35 '+(-h)+'Z')
  c.fill(cap);c.strokeStyle='#71482b';c.lineWidth=.49;c.stroke(cap)
  if(tower){disc(0,-7.55,2.48,'#995e37');disc(0,-7.55,1.99,'#fff7cc');stroke('M0 -9v1.6h1.3','#734529',.66)}
  c.restore()
 }
 cottage(15,-27,'#dc5332');cottage(-20,-93,'#d97438');cottage(-5,-94,'#b94e33')
 cottage(-12,-99,'#2a5088',true);cottage(95,-33,'#d55e34')
 stroke('M90 -45l10 10M90 -35l10 -10','#91562b',2.1)
 stroke('M90 -45l10 10M90 -35l10 -10','#fff6d8',1.17)
 disc(95,-40,1.25,'#b66928')
 for(let k=0;k<3;k++){
  c.fillStyle='#ac4427';c.fillRect(20+7*k,84,6.8,4.1)
  c.fillStyle='#265458';c.fillRect(19.8+7*k,83,7.2,1.27)
  for(let j=0;j<2;j++){c.fillStyle='#ffeebf';c.fillRect(21.11+7*k+2.85*j,84.52,1.76,1.54);disc(21.9+7*k+j*3,88.3,.95,'#64463b')}
 }
 const hot=[]
 c.font='bold 8.5px "Microsoft YaHei UI",sans-serif';c.textAlign='center';c.textBaseline='middle'
 const pins=activities||destinations
 pins.forEach(([name,a,b],i)=>{
  const [u,v]=activities?pins[i].slice(3):labels[i],w=c.measureText(name).width+7
  const color=activities?'#126c64':i<7?'#17473c':'#795128'
  stroke('M'+u+' '+v+'L'+a+' '+b,color,1)
  disc(a,b,5.7,color);disc(a,b,4.38,'#fff5cd');disc(a,b,2.67,i<7?'#e88835':'#9bb73e')
  c.fillStyle=color;c.beginPath();c.roundRect(u-w/2,v-6.55,w,13.1,6.5);c.fill()
  c.fillStyle='#fff9df';c.fillText(name,u,v+.24)
  hot.push({u,v,w,a,b,i})
 })
 c.save();c.translate(x,z);c.rotate(-heading)
 const arrow=new Path2D('M0 -9.1L6.6 6.5L0 3.7L-6.6 6.5Z')
 c.strokeStyle='#663918';c.lineWidth=3.4;c.stroke(arrow);c.strokeStyle='#fff6d9';c.lineWidth=2.1;c.stroke(arrow)
 c.fillStyle='#ff9917';c.fill(arrow);c.restore()
 const target=e=>{
  const rect=canvas.getBoundingClientRect(),u=(e.clientX-rect.left)*280/rect.width-140,v=(e.clientY-rect.top)*280/rect.height-140
  return hot.find(o=>Math.abs(o.u-u)<=o.w/2&&Math.abs(o.v-v)<7.5||Math.hypot(o.a-u,o.b-v)<7)
 }
 canvas.onpointermove=e=>canvas.style.cursor=target(e)?'pointer':'default'
 canvas.onclick=e=>{const spot=target(e);if(spot)travel(spot.i)}
}
