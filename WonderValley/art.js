import {additions} from './blueprints'
import {landmark} from './landmarks'
import {atlasGLSL,paint} from './brush'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const pi=Math.PI, C=Math.cos,S=Math.sin
let seed=45667
export const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const mats=new Map(), unit=new T.BoxGeometry(), soft=new RoundedBoxGeometry(1,1,1,2,.115), sphere=new T.SphereGeometry(1,16,12), leaf=new T.IcosahedronGeometry(1,1), poly=new T.IcosahedronGeometry(1,0)
export const group=(p,x=0,y=0,z=0,r=0)=>{let obj=new T.Group();obj.position.set(x,y,z);obj.rotation.y=r;p?.add(obj);return obj}
export function mesh(p,g,c,x,y,z,w=1,h=1,d=1){
 if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshLambertMaterial({color:c}))
 const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;p.add(m);return m
}
export const box=(p,c,x,y,z,w,h,d,a=false)=>mesh(p,a?soft:unit,c,x,y,z,w,h,d)
export const ball=(p,c,x,y,z,w,h=w,d=w,t=0)=>mesh(p,[sphere,leaf,poly][t],c,x,y,z,w,h,d)
const cylinders={}
export function tube(p,c,x,y,z,r,h,k=1,n=12){
 const key=k+':'+n
 return mesh(p,cylinders[key]??=new T.CylinderGeometry(k,1,1,n),c,x,y,z,r,h,r)
}
export function stick(p,c,a,b,w,k=1){
 const v=new T.Vector3(...a), u=new T.Vector3(...b).sub(v)
 const m=tube(p,c,...v.addScaledVector(u,.5).toArray(),w,u.length(),k,8)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.normalize());return m
}
const distantOrb=new T.SphereGeometry(1,8,6)
const bevel=new RoundedBoxGeometry(1,1,1,1,.115)
export function batch(p,casts=true,distant=false){
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert(),sets=new Map()
 p.traverse(o=>{
  if(!o.isMesh)return
  let g=o.geometry
  const size=Math.max(o.scale.x,o.scale.y,o.scale.z)
  if(g===soft)g=distant?unit:bevel
  if(g===leaf&&(distant?size<.85:size<.28))g=poly
  if(g===sphere&&(distant||size<.37))g=distantOrb
  if(!sets.has(g))sets.set(g,[])
  sets.get(g).push(o)
 })
 p.clear()
 for(const [g,list] of sets){
  const obj=new T.InstancedMesh(g,white,list.length)
  list.forEach((o,i)=>{obj.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));obj.setColorAt(i,o.material.color)})
  obj.receiveShadow=true;obj.castShadow=casts&&g!==poly;p.add(obj)
 }
 return p
}
const white=new T.MeshLambertMaterial({color:0xffffff})
// Apply grain along the longest axis of each timber in the instanced scenery.
white.onBeforeCompile=shader=>{
 shader.uniforms.swatches={value:paint}
 shader.vertexShader='varying vec2 grainUV; varying vec3 shapeP;varying vec3 span;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   vec3 p=position*dims;
   shapeP=p;span=dims;
   grainUV=dims.y>dims.x && dims.y>dims.z?vec2(p.y,p.x+p.z):dims.x>dims.z?vec2(p.x,p.y+p.z):vec2(p.z,p.y+p.x);
 `)
 shader.fragmentShader=atlasGLSL+'varying vec2 grainUV; varying vec3 shapeP;varying vec3 span;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 dye=diffuseColor.rgb;
   bool hedge=span.x>.10 && span.x<1.26 && dye.g>dye.r*1.35 && dye.g>dye.b*2.0 &&
    span.y>.69*span.x && span.y<.87*span.x && span.z>.81*span.x && span.z<span.x;
   if(hedge || (span.x>.739 && span.y>.72 && ((dye.g>1.3*dye.r && dye.g>dye.b*.99) || (dye.b<.19 && dye.r>.44 && dye.g>.21 && span.z>.82 && abs(span.x-span.z)<.09)))){
    vec2 leaves=vec2(atan(shapeP.z,shapeP.x)*.63662,shapeP.y*(hedge?1.22:.61));
    vec3 blade=brush(vec2(0.),leaves);
    diffuseColor.rgb=dye*(.37+1.75*blade.g)+blade*vec3(.078,.083,.03);
    diffuseColor.rgb*=mix(vec3(.58,.68,.88),vec3(1.25,1.16,.86),smoothstep(-.9,.66,shapeP.y/span.y));
   }else if(span.z>5. && span.y<.24 && span.x<.62 && dye.r>.29 && dye.g<.22){
    vec3 clay=brush(vec2(1.,0.),vec2(.5+shapeP.z*.124,.5+shapeP.x*.41));
    diffuseColor.rgb=mix(dye,clay*vec3(.84,.81,.92),.89);
   }else if(diffuseColor.r>diffuseColor.g*1.45 && diffuseColor.r>0.055 && diffuseColor.g>diffuseColor.b*1.18){
    float band=grainUV.y*97.0+sin(grainUV.x*7.5+grainUV.y*24.0)*1.96+sin(grainUV.x*3.0+grainUV.y*8.0)*3.0;
    float amount=1.0-smoothstep(1.0,5.0,fwidth(band));
    float fleck=sin(43.*grainUV.y+sin(3.*grainUV.x+grainUV.y*8.)*2.);
    diffuseColor.rgb*=.99+amount*(.084*sin(band)+.048*sin(2.35*band)+.09*fleck);
   }else if(dye.r>.72&&dye.g>.4&&span.x>1.){
    diffuseColor.rgb*=.97+.039*sin(grainUV.x*17.4+sin(grainUV.y*12.))+.023*cos(58.*grainUV.y);
   }
   if(span.y>1.4 && span.x>.13){
    diffuseColor.rgb*=mix(vec3(.71,.67,.63),vec3(1.),smoothstep(-.5,-.26,shapeP.y/span.y));
   }
 `)
}
export function clear(p){p.traverse(o=>{if(o.isInstancedMesh)o.dispose()});p.clear()}
const dot=document.createElement('canvas'); dot.width=dot.height=64
let ctx=dot.getContext('2d'),grad=ctx.createRadialGradient(32,32,3,32,32,32)
grad.addColorStop(0,'#fff');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(dot),transparent:true,depthWrite:false,color:0x301c28,opacity:.55})
const plane=new T.PlaneGeometry()
export function shadow(p,x,z,w,d=w){const m=mesh(p,plane,shade,x,.018,z,w,d,1);m.rotation.x=-pi/2;m.castShadow=false;return m}
const brown=0x733b28, wood=0xb76b39, gold=0xffb720,cream=0xffebbc,dark=0x382236,teal=0x228588,red=0xe95036
// Shared character finishes use local texture coordinates so details follow each animated part.
// Combine the static parts of each joint once. Keep eyes, ponytail and limbs independent.
function bindParts(joints,finish=()=>characterFinish()){
 const boundaries=new Set(joints)
 for(const joint of joints){
  const sets=new Map()
  const collect=obj=>{
   if(obj!==joint&&boundaries.has(obj))return
   if(obj.isMesh){
    const m=finish(obj.material.color.getHex())
    if(!sets.has(m))sets.set(m,[])
    sets.get(m).push(obj)
   }
   obj.children.forEach(collect)
  }
  collect(joint)
  joint.updateWorldMatrix(true,true)
  const inv=joint.matrixWorld.clone().invert()
  for(const [m,list] of sets){
   const parts=list.map(o=>{
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
    const values=new Float32Array(geo.attributes.position.count*3)
    for(let i=0;i<values.length;i+=3)o.material.color.toArray(values,i)
    geo.setAttribute('color',new T.BufferAttribute(values,3))
    o.removeFromParent()
    return geo
   })
   const merged=new T.Mesh(mergeGeometries(parts),m)
   merged.castShadow=merged.receiveShadow=true
   joint.add(merged)
  }
 }
}
const finishes=new Map()
function characterFinish(kind='cloth'){
 if(finishes.has(kind))return finishes.get(kind)
 const material=new T.MeshPhongMaterial({vertexColors:true,specular:kind==='hair'?0x643020:kind==='gloss'?0x887062:0x271b13,shininess:kind==='hair'?16:kind==='gloss'?44:9})
 material.customProgramCacheKey=()=>kind
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 stitchUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nstitchUV=uv;')
  shader.fragmentShader='varying vec2 stitchUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 st=stitchUV;
   float rim=pow(max(0.,1.0-abs(dot(normal,normalize(vViewPosition)))),3.0);
   float grain=fract(sin(dot(floor(st*vec2(660.0,300.0)),vec2(12.9898,78.233)))*43758.5453);
   float fiber=sin(st.x*970.0+8.0*sin(st.y*18.0+st.x*4.0));
   outgoingLight*=mix(0.81,1.15,smoothstep(0.0,0.94,st.y));
   float fade=1.-smoothstep(.002,.018,length(fwidth(st)));
   outgoingLight*=1.0+fade*(${kind==='hair'?'fiber*.1+(grain-.5)*.1':kind==='fur'?'(grain-.5)*.28+fiber*.065':kind==='cloth'?'(grain-.5)*.14':'0.'});
   outgoingLight+=rim*vec3(.45,.23,.09)*smoothstep(-.6,.87,normal.y);
   #include <opaque_fragment>
  `)
 }
 finishes.set(kind,material)
 return material
}
export function actor(p,bear=false){
 let mane
 let root=group(p),body=group(root),head=group(body,0,1.29,0),arms=[],legs=[],eyes=[]
 let skin=bear?0xbe713b:0xffc395, hair=0x703622, shirt=bear?0xf5e1be:0xffac18
 const indigo=0x33445b,denim=0x34657a,leather=0x8c4124
 head.scale.setScalar(bear?.89:.77)
 head.position.y=bear?1.335:1.28
 ball(body,shirt,0,.74,0,.31,.38,.235)
 ball(body,0x315781,0,.505,0,.285,.17,.215)
 for(let i of [-1,1]){
  let a=group(body,i*.284,.92,0),l=group(body,i*.146,.48,0)
  arms.push(a);legs.push(l)
  ball(a,shirt,0,-.148,0,.115,.213,.12);tube(a,bear?cream:0xe78a22,0,-.292,0,.111,.068)
  ball(a,skin,0,bear?-.424:-.37,0,bear?.137:.109,bear?.17:.12,bear?.147:.111)
  ball(a,skin,-i*.067,bear?-.413:-.355,.083,.056,.083,.061).rotation.x=-.31
  tube(a,bear?0xd9b98a:0xffcc53,0,-.278,0,.113,.016)
  if(bear){
   ball(l,skin,0,-.205,0,.142,.26,.132)
   ball(l,skin,0,-.387,.055,.15,.098,.195)
   for(let j=-1;j<=1;j++)ball(l,0x884422,j*.071,-.421,.203,.039,.039,.05)
  }else{
   tube(l,denim,0,-.119,0,.123,.276,1.14,20)
   tube(l,0x6a8c93,0,-.225,0,.133,.067,1,20)
   tube(l,cream,0,-.299,0,.082,.087)
   box(l,0xa4512b,0,-.379,.033,.198,.149,.302,true)
   box(l,0xffdfab,0,-.446,.033,.208,.059,.309,true)
   box(l,0x476976,0,-.36,-.112,.093,.088,.024,true)
   for(let j of [-1,1])box(l,cream,0,-.3,.118+j*.032,.142,.019,.022,true)
   ball(l,gold,i*.104,-.359,.021,.011,.03,.03)
  }
 }
 ball(head,skin,0,.02,.024,.457,.433,.424)
 for(let i of [-1,1]){
  ball(head,skin,i*.428,.012,0,bear?.039:.091,bear?.055:.102,.085)
  let eye=group(head,i*.164,.018,.416);eyes.push(eye)
  ball(eye,0x53291e,0,0,0,.055,.073,.038)
  ball(eye,dark,0,.007,.018,.045,.059,.029);ball(eye,0xffffff,-.013,.029,.043,.015)
  ball(eye,0xffdb93,.017,-.025,.043,.007)
  ball(head,0xf88763,i*.251,-.07,.36,.063,.029,.022)
 }
 if(bear){
  for(let i of [-1,1]){
   ball(head,skin,i*.34,.345,0,.155);ball(head,0x703624,i*.34,.345,.084,.097)
   box(body,indigo,.158*i,.872,.19,.065,.374,.057,true)
   ball(body,gold,.157*i,.858,.235,.035)
   ball(head,0x582b23,i*.175,.147,.408,.081,.023,.019).rotation.z=-i*.22
   ball(head,0xf2c98f,i*.061,-.092,.452,.138,.097,.095)
   box(body,leather,.247*i,.495,.154,.124,.158,.103,true)
   tube(body,0xeaa94e,.27*i,.603,.164,.024,.245)
  }
  ball(head,0x4c221b,0,-.044,.531,.082,.056,.048)
  ball(head,0xffcca2,-.032,-.021,.571,.017,.009,.005)
  // Carpenter's pencil, brass ferrule and pocket stitching.
  stick(body,0xe29532,[.097,.803,.255],[.128,.995,.242],.019)
  stick(body,cream,[.128,.995,.242],[.135,1.032,.238],.019,.14)
  box(body,0x466082,.055,.748,.251,.235,.132,.038,true)
  for(let j=-4;j<=4;j++)box(body,0xffc583,.055+j*.023,.797,.273,.013,.005,.005)
  for(let j of [-1,1]){
   stick(body,leather,[j*.154,.87,.222],[j*.176,1.025,-.015],.033)
   ball(body,0xe0a748,j*.157,.858,.258,.02,.02,.014)
   stick(body,0x613321,[j*.281,.563,.171],[j*.351,.78,.129],.033)
  }
  box(body,0x596477,-.345,.774,.14,.165,.085,.083,true).rotation.z=.24
  for(let j=-5;j<=5;j++)ball(head,0xd3b967,j*.046,.357,.507-.93*(j*.046)**2,.014,.004,.009)
  ball(head,0xe4ab53,0,.453,.326,.071,.053,.022)
  ball(head,0x316251,0,.453,.345,.051,.036,.011)
  for(const i of [-1,1])ball(head,cream,.013*i,.455,.356,.011,.024,.004).rotation.z=-i*.67
  tube(body,indigo,0,.567,0,.356,.431,.887,28).scale.z=.274
  box(body,indigo,0,.765,.212,.406,.302,.071,true)
  tube(body,leather,0,.589,0,.343,.077,1,28).scale.z=.287
  box(body,0xe9a54c,0,.594,.284,.113,.082,.035,true)
  box(body,leather,0,.594,.304,.069,.044,.011,true)
  box(body,0x405571,0,.466,.273,.228,.127,.029,true)
  box(body,0x576478,.272,.711,.163,.191,.065,.082,true)
  ball(head,0x436343,0,.387,-.025,.394,.17,.38)
  ball(head,0x304e37,0,.346,.268,.363,.038,.244).rotation.x=.09
  ball(head,0xdca349,0,.557,-.024,.039)
  for(let i of [-1,1])stick(head,0x72814b,[0,.535,0],[i*.227,.388,.292],.012)
  root.scale.setScalar(1.33)
 }else{
  ball(head,hair,0,.129,-.076,.502,.489,.473)
  for(let i=-2;i<=2;i++){
   let lock=ball(head,i%2?0x683526:hair,i*.163,.315-Math.abs(i)*.05,.338-Math.abs(i)*.052,.186,.192,.124)
   lock.rotation.z=-.6
  }
  for(let i of [-1,1])ball(head,hair,i*.414,.022,.146,.079,.185,.12)
  // Swept ponytail, ribbon and individually curved locks
  for(let i of [-1,1]){
   ball(head,0x602f24,i*.156,.124,.413,.073,.014,.021).rotation.z=-i*.15
   stick(head,dark,[i*.199,.047,.433],[i*.235,.068,.417],.009,.32)
   ball(head,0xf49870,i*.47,.012,.059,.044,.065,.03)
   stick(body,leather,[i*.22,1.016,.046],[i*.186,.821,.196],.033)
   stick(body,leather,[i*.186,.821,.196],[i*.26,.605,.067],.026)
   stick(body,cream,[i*.053,.991,.166],[i*.071,.805,.239],.011)
   ball(body,cream,i*.071,.805,.239,.018)
  }
  ball(head,0xffb080,0,-.041,.448,.034,.026,.021)
  mane=group(head,.083,.434,-.417)
  for(let i=-5;i<=5;i++){
   const strand=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(i*.034,.203+.061*C(i*.5),-.221),new T.Vector3(i*.04+.036,.108,-.386+.043*S(i)),new T.Vector3(i*.047+.087,-.16,-.43+.054*S(i)),new T.Vector3(i*.04+.145,-.278+S(i)*.071,-.584+.07*C(i))])
   const shape=new T.TubeGeometry(strand,18,1,10,false)
   const pos=shape.attributes.position
   for(let k=0;k<pos.count;k++){
    let u=Math.floor(k/11)/18
    const center=strand.getPointAt(u),point=new T.Vector3().fromBufferAttribute(pos,k)
    point.sub(center).multiplyScalar((.128-.011*Math.abs(i))*(.45+.55*S(pi*u))*(1-u**8)).add(center)
    pos.setXYZ(k,point.x,point.y,point.z)
   }
   shape.computeVertexNormals()
   mesh(mane,shape,[0x79351c,0x52281e,0x6b331f][(i+6)%3],0,0,0)
  }
  for(let i=-4;i<=4;i++){
   ball(head,i%2?0x603020:0x713723,i*.078,.237,-.372+.009*i*i,.118,.311,.16).rotation.z=i*.324
  }
  for(let i of [-1,1]){
   ball(mane,red,i*.165,.047,-.135,.173,.121,.129).rotation.z=i*.44
   box(mane,0xe33726,i*.243,-.126,-.214,.117,.353,.066,true).rotation.z=i*.58
  }
  ball(mane,red,0,.063,-.154,.13)
  ball(body,0xf2a016,0,.926,-.12,.361,.147,.222)
  ball(body,0xffc240,0,.98,-.148,.336,.096,.234)
  ball(body,denim,0,.517,0,.283,.163,.227)
  const bag=group(body,0,.704,-.254)
  // A tiny enamel flask and a rolled travelling blanket.
  tube(bag,0x178b89,-.282,-.011,-.049,.06,.209)
  tube(bag,0xf4c675,-.282,.111,-.049,.045,.046)
  tube(bag,0x267d78,0,-.201,-.131,.072,.514,1,20).rotation.z=pi/2
  for(const i of [-1,1]){
   tube(bag,0xeeab50,.167*i,-.201,-.131,.076,.045).rotation.z=pi/2
   ball(bag,0x87c9aa,.254*i,-.201,-.131,.011,.047,.047)
  }
  box(bag,0x70341e,0,-.013,0,.513,.47,.238,true)
  box(bag,0xa5522b,0,-.008,-.031,.5,.442,.24,true)
  box(bag,0x71311f,0,.078,-.129,.515,.248,.093,true)
  box(bag,0xb46232,0,.094,-.14,.511,.238,.09,true)
  for(let i of [-1,1]){
   box(bag,leather,i*.151,-.061,-.16,.053,.253,.069,true)
   box(bag,0xf6bd57,i*.151,-.066,-.203,.075,.061,.013,true)
   box(bag,leather,i*.151,-.066,-.214,.048,.036,.011,true)
   box(bag,leather,i*.254,-.062,-.024,.084,.219,.17,true)
   stick(body,leather,[i*.197,.821,-.26],[i*.22,1.02,.049],.036)
  }
  tube(bag,0xffcc66,0,.092,-.193,.05,.019,1,24).rotation.x=pi/2
  for(let i=0;i<8;i++){
   let a=i*pi/4
   stick(bag,0xffce67,[.062*C(a),.092+.062*S(a),-.197],[.085*C(a),.092+.085*S(a),-.197],.007)
  }
 }
 if(!bear){
  for(let j=-7;j<=7;j++){
   box(body,0xfbbf6d,j*.03,.88,-.441,.016,.004,.005)
   box(body,0xfbbf6d,j*.03,.693,-.441,.016,.004,.005)
  }
 }else{
  for(let j=-11;j<=11;j++)ball(body,0xffc06e,.353*S(j*.105),.384,.278*C(j*.105),.011,.006,.008)
 }
 const mouth=group(head,0,bear?-.164:-.111,bear?.468:.432)
 if(bear){
  ball(mouth,0x3f1e19,0,0,0,.107,.084,.057)
  ball(mouth,0xf07e6d,0,-.04,.041,.062,.027,.017)
 }else for(const i of [-1,1])stick(mouth,0x743429,[0,-.01,0],[i*.054,.011,-.005],.011,.7)
 bindParts([body,head,...arms,...legs,...eyes,mouth,...(mane?[mane]:[])],col=>characterFinish(
  col===skin?(bear?'fur':'skin'):[dark,0x4c221b,gold].includes(col)?'gloss':
  [hair,0x603020,0x713723,0x79351c,0x52281e,0x6b331f].includes(col)?'hair':'cloth'))
 return {root,arms,head,body,legs,update(t,speed,jump=0,wave=false,sit=false){
  const cycle=S(t*11)*speed
  body.position.y=jump+Math.abs(cycle)*.067+.012*S(t*3)+(sit?.06:0)
  head.rotation.z=.034*S(t*2.3);head.rotation.y=.085*S(t*1.7)
  body.rotation.z=.032*cycle
  head.rotation.x=.027*S(t*2.5)+(wave?.067*S(t*5):0)
  if(mane){mane.rotation.x=.048*S(t*3)+.25*Math.abs(cycle)+.25*jump;mane.rotation.z=.072*S(t*2)+cycle*.24}
  arms.forEach((a,i)=>{
   a.rotation.y=0
   a.rotation.x=wave&&i===1?-2.1+S(t*8)*.2:cycle*(i?1:-1)*.78
   a.rotation.z=(i?1:-1)*(.16+(jump>0?.8:0)+(wave&&i===1?.53+.16*S(t*8):0))
   legs[i].rotation.x=sit?-1.42:cycle*(i?-1:1)*.797+(jump>0?-.4:0)
   eyes[i].scale.y=.08+.92*Math.min(1,Math.abs(t%4.3-2.1)/.094)
  })
  if(bear&&body.userData.carry?.visible){
   arms.forEach((a,i)=>{a.rotation.x=-1.07;a.rotation.z=0;a.rotation.y=(i?1:-1)*-.36})
  }
  mouth.scale.y=wave?.72+.46*Math.abs(S(t*10)):1
 }}
}
export function fairy(p){
 let f=group(p),w=[],face=group(f),eyes=group(face,0,.005,.15)
 const glow=new T.Sprite(new T.SpriteMaterial({map:shade.map,color:0xc5ff98,transparent:true,blending:T.AdditiveBlending,opacity:.52,depthWrite:false}))
 glow.scale.set(1.1,1.1,1);f.add(glow)
 ball(face,0x8be3bd,0,-.086,0,.141,.125,.137)
 ball(face,0xfff3bd,0,0,0,.17,.18,.163)
 ball(face,0x712d26,0,-.042,.157,.025,.022,.009)
 ball(face,0xf7917d,0,-.05,.165,.015,.01,.004)
 stick(face,0x85b441,[0,.15,0],[.04,.307,0],.016)
 ball(face,0xfff6a1,.046,.349,.039,.031)
 ball(face,gold,0,-.155,.112,.024,.026,.018)
 const film=new T.MeshPhongMaterial({color:0xb5ffdc,emissive:0x4abaa0,transparent:true,opacity:.63,depthWrite:false})
 for(let i of [-1,1]){
  ball(eyes,dark,i*.065,0,0,.019,.028,.015)
  ball(eyes,0xffffff,i*.065-.004,.01,.014,.006)
  ball(face,0xff9291,i*.094,-.037,.13,.026,.013,.012)
  ball(face,0xffb411,.049+i*.043,.315,0,.051,.067,.044).rotation.z=-i*.54
  ball(face,0xffdb27,.046,.323,i*.044,.048,.056,.028)
  ball(face,0x72bd45,.03+i*.048,.226,.01,.072,.021,.034).rotation.z=i*.55
  ball(face,0xf6e7b3,i*.152,-.053,0,.036,.056,.036)
  ball(face,0x6dbdaa,i*.058,-.193,0,.028,.044,.029)
  ball(face,0x39b699,i*.052,-.147,.101,.073,.026,.039).rotation.z=i*.39
  let wing=group(f,i*.112,0,0);w.push(wing)
  for(let d of [-1,1]){
   const part=ball(wing,d>0?0xf1ffed:0xb4f7f1,i*.106,d*.069,0,.159,.067,.029)
   part.rotation.z=d*i*.61
   part.material=film;part.castShadow=false
   stick(wing,0xf6ffe3,[0,0,.021],[i*.19,d*.134,.021],.006,.18)
   for(let j=0;j<3;j++)ball(wing,0xfffede,i*(.125+j*.032),d*(.094+.014*j),.03,.007)
  }
 }
 bindParts([face,eyes])
 return {f,w,update(t){
  eyes.scale.y=.08+.92*Math.min(1,Math.abs(t%3.6-1.8)/.09)
  f.rotation.z=.105*S(t*2.77);glow.material.opacity=.54+.103*S(t*3)
  w.forEach((wing,i)=>wing.rotation.y=S(t*18)*(i?1:-1)*.81)
 }}
}
export function birdhouse(p,held=false){
 let g=group(p)
 if(!held){
  tube(g,wood,0,.647,0,.077,1.29);box(g,brown,0,.126,0,.22,.24,.22,true)
 }else p.userData.carry=g
 let hut=group(g,0,held?0:1.16,0)
 box(hut,0xb66a35,0,.309,0,.52,.53,.5,true)
 for(let j=-2;j<=2;j++){
  let h=.711-.079*Math.abs(j)
  box(hut,[0xe59a50,0xf1ad5e,0xffbb68,0xe7a359,0xf2ac5f][j+2],j*.109,h*.5+.044,0,.106,h,.525,true)
 }
 for(let i of [-1,1]){
  let roof=group(hut,i*.165,.676,0);roof.rotation.z=-i*.623
  for(let j=-2;j<=2;j++)box(roof,j%2?0xd63f23:0xe95036,0,0,j*.143,.47,.085,.141,true)
  box(roof,0xb83523,0,0,.356,.467,.088,.036,true)
 }
 box(hut,wood,0,.038,0,.648,.076,.611,true)
 tube(hut,0x9b5925,0,.407,.264,.123,.018,1,32).rotation.x=pi/2
 tube(hut,0x351911,0,.407,.277,.105,.025,1,32).rotation.x=pi/2
 tube(hut,brown,0,.203,.329,.032,.204).rotation.x=pi/2
 for(const i of [-1,1]){
  for(const h of [.111,.492])ball(hut,0x884726,i*.221,h,.267,.012)
  box(hut,cream,i*.086,.611,.272,.078,.021,.014,true).rotation.z=-i*.59
  ball(hut,0x609337,i*.177,.164,.274,.059,.025,.015).rotation.z=i*.7
  for(let j=0;j<5;j++)ball(hut,0xfff0c1,i*.186+.03*C(j*1.257),.232+.03*S(j*1.257),.284,.024,.021,.013)
  ball(hut,gold,i*.186,.232,.299,.02)
 }
 ball(hut,gold,0,.658,.272,.034,.034,.012)
 if(held)mesh(hut,new T.TorusGeometry(.043,.014,8,24),0xb77432,0,.884,0)
 return g
}
export function bird(p){
 const g=group(p),body=group(g),head=group(body,0,.241,.101),wings=[]
 ball(body,0x2682c4,0,.118,0,.141,.124,.204)
 ball(body,0xffedc0,0,.095,.09,.119,.094,.132)
 ball(head,0x4ebcee,0,0,0,.13)
 for(let i of [-1,1]){
  ball(head,dark,i*.072,.014,.105,.021,.025,.019)
  ball(head,0xffffff,i*.072-.006,.023,.121,.007)
  ball(head,0xf79879,i*.096,-.021,.087,.021,.01,.011)
  ball(head,0x2577b9,i*.026,.117,-.031,.029,.065,.026).rotation.x=-.79
  ball(body,0xda8029,i*.062,.003,.04,.035,.019,.061)
  ball(body,0x225189,i*.044,.14,-.191,.047,.031,.136).rotation.x=.39
  const wing=group(body,i*.105,.161,-.021);wings.push(wing)
  ball(wing,0x1765aa,i*.015,-.042,-.025,.059,.082,.147)
  for(let j=0;j<3;j++)ball(wing,0x42a8df,i*.063,-.024-j*.023,.01-j*.018,.015,.018,.064).rotation.x=.2
 }
 tube(head,gold,0,-.019,.156,.046,.095,0).rotation.x=pi/2
 bindParts([body,head,...wings])
 g.userData.animate=t=>{
  const hop=Math.max(0,S(t*4.1)-.67)*3
  head.rotation.z=.24*S(t*2.24);head.rotation.x=.13*C(t*3.76)
  g.position.y=2.018+.144*hop
  g.rotation.y=.49+.76*S(t*1.36)
  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*hop*(1.24+.49*S(t*20)))
 }
 return g
}
export const names=['橡木椅','写字桌','小提灯','窗帘','单人床','故事书','收纳箱','盆栽','编织毯','座钟','木地板','木墙','斜屋顶','小栅栏','蓝星灯','金星灯',...additions.map(a=>a[0])]
export const sizes=[[.79,.8],[1.66,.91],[.53,.53],[1.65,.41],[1.37,2.1],[.66,.57],[1.18,.77],[.69,.69],[1.66,1.15],[.61,.59],[2,2],[2,.24],[2,2],[1.92,.24],[.53,.53],[.53,.53],...additions.map(a=>a.slice(1))]
export function furniture(p,id){
 let g=group(p)
 if(id>=16)return landmark(g,id)
 const b=(...v)=>box(g,...v,true)
 if(id<2||id===4){
  let [w,d]=sizes[id],h=[.54,.78,0,0,.44][id]
  for(let i of [-1,1])for(let j of [-1,1])b(wood,i*(w/2-.11),h/2,j*(d/2-.111),.106,h,.106)
  b(brown,0,h-.062,0,w,.12,d)
  if(!id){b(wood,0,.854,-.319,.723,.797,.125);b(0x4eb1a5,0,.563,.034,.695,.107,.621);b(teal,0,.966,-.246,.6,.36,.072)}
  if(id===1){b(0xebac59,0,h,0,w,.081,d);b(wood,.46,.596,0,.56,.24,d*.9);ball(g,gold,.46,.591,.427,.052)}
  if(id===4){b(wood,0,.705,-.954,1.29,.855,.116);b(cream,0,.55,0,1.3,.24,1.98);b(0x49a699,0,.703,.359,1.315,.15,1.28);b(0xfffcdd,0,.747,-.56,.989,.174,.524)}
 }else if(id===2||id>=14){
  tube(g,brown,0,.084,0,.248,.161);tube(g,wood,0,.38,0,.058,.49)
  tube(g,id===14?0x60e7ff:0xffdc69,0,.753,0,.292,.427,.626)
  for(let y of [.55,.97])tube(g,wood,0,y,0,y>.8?.218:.321,.052)
  ball(g,gold,0,1.05,0,.063)
 }else if(id===3){
  b(wood,0,2.06,0,1.65,.07,.09)
  for(let i of [-1,1])for(let j=0;j<3;j++)b(j%2?teal:0x51b8ae,i*(.69-.175*j),1.23,.06*(j%2),.22,1.63,.14)
 }else if(id===5){
  for(let i=0;i<4;i++){let a=group(g,0,.057+i*.106,0,i*.21);box(a,[red,teal,gold,0x4d7fb8][i],0,0,0,.517,.106,.355,true);box(a,cream,0,0,.018,.49,.058,.35)}
 }else if(id===6){
  b(wood,0,.367,0,1.13,.69,.707);b(brown,0,.591,0,1.158,.097,.751);b(gold,0,.534,.399,.168,.205,.063)
 }else if(id===7){
  tube(g,0xcd5834,0,.221,0,.205,.417,1.37);tube(g,0xe78149,0,.426,0,.303,.086)
  for(let i=0;i<8;i++){let a=group(g,0,.416,0,i*2.4);ball(a,i%2?0x428739:0x85be32,0,.155,.175,.119,.3,.093).rotation.x=.82;ball(a,i%2?gold:0xff8972,0,.386,.189,.085)}
 }else if(id===8){b(0xcc493e,0,.027,0,1.66,.049,1.15);b(gold,0,.052,0,1.469,.012,.986);b(red,0,.064,0,1.379,.013,.896);b(cream,0,.073,0,.436,.01,.436).rotation.y=.785}
 else if(id===9){b(wood,0,.45,0,.54,.889,.421);ball(g,brown,0,.849,0,.27,.271,.207);tube(g,cream,0,.798,.217,.224,.043).rotation.x=pi/2;b(brown,0,.865,.25,.023,.149,.019);b(brown,.059,.799,.25,.124,.022,.02);ball(g,gold,0,.291,.218,.084)}
 else if(id===10){for(let i=0;i<6;i++)box(g,i%2?wood:0xdc9452,0,.044,i/3-.833,2,.086,.327)}
 else if(id===11){for(let i=0;i<8;i++)box(g,i%2?0xe5a261:0xd9924b,0,.156+i*.3125,0,2,.303,.19);for(let i of [-1,1])box(g,brown,i*.902,1.25,0,.179,2.5,.235)}
 else if(id===12){for(let i of [-1,1])box(g,red,i*.5,2.86,0,1.293,.15,2.04).rotation.z=-i*.61}
 else {for(let i of [-1,1]){b(wood,i*.82,.51,0,.164,1.02,.199);b(0xf3b767,0,.51+i*.21,0,1.92,.141,.107)}}
 // Carry the sun on the traveller's satchel through the handmade furniture.
 if(id===0||id===4){
  const y=id===0?.97:.91,z=id===0?-.197:-.879
  ball(g,gold,0,y,z,.049,.049,.018)
  for(let j=0;j<8;j++){
   let a=j*pi/4
   stick(g,cream,[.074*C(a),y+.074*S(a),z],[.115*C(a),y+.115*S(a),z],.009)
  }
  for(let i of [-1,1]){
   if(!id){b(wood,i*.285,.249,0,.058,.065,.59);ball(g,gold,i*.306,1.256,-.312,.053)}
   else {
    b(0xffdf95,0,.784,.012+i*.042,1.275,.016,.032)
    b(0x238b84,0,.766,.446+i*.28,1.304,.047,.052)
    ball(g,gold,i*.563,1.157,-.947,.064)
   }
  }
 }
 if(id===1){
  for(let i of [-1,1]){
   b(0x91502b,.456,.608,i*.399,.489,.164,.046)
   b(0xebbf7c,i*.705,.688,0,.14,.087,.823)
   for(let j of [-1,1])b(brown,i*.71,.134,j*.341,.133,.089,.138)
  }
  const book=group(g,-.419,.827,-.137,-.2)
  box(book,0x287269,0,.021,0,.445,.045,.31,true)
  box(book,cream,0,.048,.001,.42,.017,.296)
  box(book,0x318779,0,.065,0,.446,.018,.311,true)
  box(book,gold,0,.078,0,.094,.008,.094).rotation.y=pi/4
  tube(g,0x517987,.602,.923,-.215,.093,.202,1.18)
  for(let j=-1;j<=1;j++)stick(g,[red,gold,teal][j+1],[.602,.92,-.21],[.602+.106*j,1.151-.027*j,-.21],.016)
 }
 if(id===2||id>=14){
  const trim=id===14?0x2f757a:brown
  for(let j=0;j<4;j++){
   const a=j*pi/2+pi/4
   stick(g,trim,[.292*C(a),.56,.292*S(a)],[.182*C(a),.96,.182*S(a)],.017)
  }
  tube(g,trim,0,1.021,0,.234,.094,.21,12)
  for(let j of [-1,1])b(gold,j*.133,.154,0,.047,.025,.256)
  if(id>=14)for(let j=0;j<4;j++){
   let a=group(g,0,.749,0,j*pi/2)
   box(a,0xfff8cd,0,0,.247,.1,.1,.029).rotation.z=.785
   box(a,0xfff9df,0,0,.249,.023,.211,.025)
  }
 }
 if(id===6)for(let j of [-1,1]){
  b(0x6a3e2e,j*.427,.374,0,.103,.706,.727)
  for(let k of [1,-1])for(let y of [.142,.569])ball(g,gold,j*.427,y,k*.37,.025,.025,.014)
  b(0xd09748,j*.568,.424,0,.048,.076,.223)
 }
 if(id===8)for(let j of [-1,1])for(let k=-6;k<=6;k++)b(cream,j*.829,.036,k*.082,.10,.019,.036)
 if(id===13)for(let j of [-1,1]){
  tube(g,0xeca05b,j*.82,1.06,0,.146,.087,0,4).rotation.y=pi/4
  for(let h of [.30,.72])ball(g,0x904721,j*.818,h,.113,.032,.032,.024)
 }
 return g
}
