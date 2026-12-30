import * as T from 'three'
import {ball,box,stick,tube,group,pi,S,C,shadow} from './art'

// Cutout sprays have a bent midrib and a lighter tip. All patches share one atlas.
function sprayTexture(flower){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const c=canvas.getContext('2d')
 c.translate(128,128)
 if(flower){
  for(let i=0;i<9;i++){
   c.rotate(pi*2/9)
   let g=c.createLinearGradient(0,0,0,117)
   g.addColorStop(0,'#a18a55');g.addColorStop(.62,'#fff5e1');g.addColorStop(1,'#fff')
   c.fillStyle=g;c.beginPath();c.ellipse(0,64,20,55,0,0,2*pi);c.fill()
  }
  let g=c.createRadialGradient(-8,-11,4,0,0,39)
  g.addColorStop(0,'#fff883');g.addColorStop(.6,'#ffb51f');g.addColorStop(1,'#e17614')
  c.fillStyle=g;c.beginPath();c.arc(0,0,39,0,2*pi);c.fill()
 }else{
  function blade(x,y,a,s){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   const g=c.createLinearGradient(0,0,10,-118)
   g.addColorStop(0,'#6d714a');g.addColorStop(.6,'#d4e3a9');g.addColorStop(1,'#fffdc1')
   c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(57,-36,22,-92,0,-120);c.bezierCurveTo(-12,-89,-63,-39,0,0);c.fill()
   c.fillStyle='#fff6aa55';c.beginPath();c.moveTo(0,0);c.lineTo(-1,-117);c.bezierCurveTo(20,-81,55,-43,0,0);c.fill()
   c.strokeStyle='#ffe98f8c';c.lineWidth=3.5;c.beginPath();c.moveTo(0,0);c.lineTo(0,-97);c.stroke()
   c.restore()
  }
  blade(0,75,-1.83,.78);blade(0,68,1.77,.91);blade(0,29,-1.05,1.09);blade(0,23,1.13,.95);blade(0,9,-.14,1.07)
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 return tex
}

export function garden(p,detail){
 const breeze={value:0}
 let seed=153
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const leaf=[],daisy=[]
 const add=(list,x,y,z,size,color,a=0,b=0,d=0)=>list.push([x,y,z,size,color,a,b,d])
 function cluster(x,y,z,r,n){
  for(let j=0;j<n;j++){
   let a=j*2.4,h=rnd()*2-1,s=Math.sqrt(1-h*h),w=r*(.85+.26*rnd())
   let col=h<-.35?0x4b892e:h<.05?0x75a82b:h<.53?0x98bf31:0xbad744
   add(leaf,x+w*s*C(a),y+h*w*.77,z+w*s*S(a),(.42+rnd()*.31)*Math.max(.54,r),col,rnd()*1.5-1.05,a,rnd()*6)
  }
 }
 // Find the apple tree by its planting position in the courtyard.
 const apple=detail.getObjectByName('yard_apple')
 if(apple){
  for(let limb of apple.children.slice()){
   if(limb.name==='crown'){
    const {x,y,z}=limb.position
    cluster(-30.78+1.12*x,1.12*y, .15+1.12*z,1.37,148)
   }
  }
  for(let i=0;i<20;i++){
   let a=i*2.4
   stick(detail,[0x87522e,0x63371d,0xb66a36][i%3],[-30.78+C(a)*.41,.08,.15+S(a)*.41],[-30.78+C(a+.17)*.26,2.41,.15+S(a+.17)*.26],.084,.48)
  }
  for(let i=0;i<47;i++)add(leaf,-30.78+C(i*.179)*.435,.14+i*.064,.15+S(i*.179)*.44,.37,0x76ab36,.1,i*.18,i*.3)
 }
 for(const a of detail.children){
  if(a.name!=='street_tree')continue
  const k=a.scale.x,base=a.position
  for(const branch of a.children){
   if(branch.name!=='crown')continue
   const {x,y,z}=branch.position
   cluster(base.x+k*x,k*y,base.z+k*z,k*1.41,61)
  }
 }
 function border(x,z,w,d,count,high){
  for(let i=0;i<count;i++){
   let a=x+w*(rnd()-.5),b=z+d*(rnd()-.5),h=(.14+.35*rnd())*high
   if(Math.hypot(a+29.3,b-1.5)<.76||Math.hypot(a-26.8,b-1.5)<.76)continue
   add(leaf,a,h*.43,b,h*1.43,i%3?0x619737:0x8fb736,-.42,rnd()*pi,rnd()*2-1)
   if(i%4===0){
    stick(detail,0x62853a,[a,0,b],[a+.047,h,b],.009)
    add(daisy,a+.047,h,b,.086+h*.29,[0xfffbef,0xfffbf8,0xff6c79,0xffc825,0xff7cbd][i%5],-.35-rnd()*.92,rnd()*1.9-.97,rnd()*6)
   }
  }
 }
 for(const args of [[-30.8,.43,3.65,.93,98,1.23],[26.7,.5,4.4,.68,66,1.15],[10.6,-26.97,3.57,1.29,98,1.56],[5.2,-27.05,3.92,1.22,96,1.64],
  [87,-34.96,6.8,.63,55,1.18],[-94,-41.58,6.7,1.63,110,1.43],[32.12,89.87,3.89,.69,45,1.37],
  [-6.2,5,2.6,.77,36,1.1],[7.8,1,2,.8,32,1.2],[-3.5,12,3,1,51,1.15],[6,12,2,1,31,1.1]])border(...args)
 for(const [x,z,r] of [[-31.76,.21,.85],[27.67,.13,.63],[4.28,-26.98,.75],[11.69,-27.27,.9]]){
  ball(detail,0x53832c,x,.22,z,r*.87,r*.7,r*.79,1);cluster(x,.235,z,r,74);shadow(p,x,z,r*3.6)
 }
 // Ivy climbing the cottage, stone doorstep and terracotta flowerpots.
 for(let sign of [-1,1]){
  for(let i=0;i<230;i++){
   let a=rnd()*3.6
   add(leaf,8+sign*(.34+a),5.1-(.23+rnd()**3*1.18)*(.25+a*.36),-27.48+rnd()*.21,.21+rnd()*.37,i%3?0x669332:0xa4b940,0,rnd(),rnd()*6)
  }
  for(let j=0;j<5;j++)box(detail,0xb49b87,8+sign*(1.36+j*.558),.192,-27.62,.54,.35,.38,true)
  for(let y of [1.12,3.63]){
   for(let j=0;j<62;j++){
    let x=8+sign*2.47+rnd()*1.66-.83,h=y+rnd()*.29-.31,z=-27.18+rnd()*.17
    add(leaf,x,h,z,.32,j%2?0x73a937:0x62902b,-.3,rnd()-.5,j)
    if(j%2)add(daisy,x,h+.014,z+.105,.143,j%3?0xff5882:0xffcfce,-.46,rnd()-.5,j)
   }
  }
  let x=8+sign*1.46
  tube(detail,0xb95029,x,.322,-26.814,.213,.616,1.45,18)
  tube(detail,0xe58b58,x,.584,-26.814,.343,.11,1,18)
  cluster(x,.758,-26.814,.411,48)
  for(let i=0;i<42;i++)add(daisy,x+rnd()*.64-.32,.864+rnd()*.23,-26.431+rnd()*.36,.173,i%3?0x8b92ff:0xb6ceff,-.6,rnd(),i)
 }
 for(const list of [leaf,daisy]){
  const mat=new T.MeshLambertMaterial({map:sprayTexture(list===daisy),alphaTest:.42,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
   shader.uniforms.breeze=breeze
   shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 base=instanceMatrix[3].xyz;
    float wind=sin(base.x*1.5+base.z*.45+breeze*1.9)+.47*sin(base.z*3.1+breeze*2.5);
    transformed.x+=wind*uv.y*uv.y*.067;
   `)
  }
  const obj=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,list.length),m=new T.Object3D()
  list.forEach(([x,y,z,s,c,a,b,d],i)=>{
   m.position.set(x,y,z);m.scale.setScalar(s);m.rotation.set(a,b,d);m.updateMatrix()
   obj.setMatrixAt(i,m.matrix);obj.setColorAt(i,new T.Color(c))
  })
  obj.castShadow=obj.receiveShadow=true
  p.add(obj)
 }
 return breeze
}
