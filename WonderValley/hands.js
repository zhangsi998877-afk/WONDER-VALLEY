import * as T from 'three'
import {setGrip} from './hand-mesh'

// A turned-back cuff with a rounded bound edge, inset knit and cream piping.
// Coordinates follow the same elbow-to-wrist centreline as the skin.
function sleeve(boy){
 const cloth=boy?0x248781:0xf9a21b,edge=boy?0x45b6a5:0xffbe39
 const seam=boy?0x18655f:0xc76a16
 const rows=[
  [-100,100,cloth],[62,87,cloth],[95,81,cloth],[112,80,cloth],[119,77,cloth],
  [123,72,seam],[124,68,seam],[125,71,cloth],[128,73,edge],[132,74,edge],
  [135,74,edge],[136,74,cloth],[148,73,cloth],[149,73,0xffe6ad],[153,73,0xffe6ad],
  [154,73,cloth],[159,72,edge],[162,70,edge],[164,66,edge],[164,59,cloth],
  [162,53,seam],[159,47,seam],[155,39,seam]
 ]
 const pos=[],rgb=[],idx=[],n=128
 for(let j=0;j<rows.length;j++){
  const [d,r,tint]=rows[j],c=new T.Color(tint)
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,knit=j>=9&&j<=16?Math.sin(32*a):0
   const radius=r+.35*knit
   pos.push((.20*d+radius*Math.cos(a))*.001,-d*.001,(.21*d-6+radius*Math.sin(a))*.001)
   const lit=1+.035*knit
   rgb.push(c.r*lit,c.g*lit,c.b*lit)
   if(j){
    const k=j*n+i,l=j*n+(i+1)%n
    idx.push(k-n,l-n,k,k,l-n,l)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 return new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
}

// Share the avatar mesh, with independent grip weights for camera space.
export function firstPersonHands(cast){
 const stage=new T.Scene(),view=new T.PerspectiveCamera(65,1,.018,3)
 const key=new T.DirectionalLight(0xfff1dc,1.91),rim=new T.DirectionalLight(0xffe0ae,1.16)
 key.position.set(-2,4,2);rim.position.set(2,2,-4)
 stage.add(key,rim,new T.HemisphereLight(0xfffaff,0xffc398,1.52))
 const sets={}
 for(const [name,actor] of Object.entries(cast)){
  const root=new T.Group(),cuff=sleeve(name==='boy')
  stage.add(root)
  const arms=[-1,1].map(side=>{
   const socket=new T.Group(),fore=actor.root.getObjectByName(side<0?'foreR':'foreL').clone()
   const hand=fore.getObjectByName('hand'),coat=cuff.clone()
   coat.scale.x=-side
   fore.add(coat)
   fore.position.set(side*.038,.184,-.032)
   socket.add(fore);root.add(socket)
   return {socket,hand,side}
  })
  sets[name]={root,arms}
 }
 return (renderer,hero,aspect,phase,walk,run,jump)=>{
  if(aspect!==view.aspect){view.aspect=aspect;view.updateProjectionMatrix()}
  for(const [name,set] of Object.entries(sets))set.root.visible=name===hero
  const air=T.MathUtils.smoothstep(jump,0,.58),speed=walk*(1-.83*air)
  const fit=Math.min(.72,aspect*.92),half=.38*Math.tan(65*Math.PI/360)
  for(const {socket,hand,side} of sets[hero].arms){
   const swing=side*Math.sin(phase-.25)*speed
   const follow=side*Math.cos(phase-.25)*speed
   setGrip(hand,T.MathUtils.lerp(.18+.24*walk,1,run))
   socket.scale.setScalar(fit)
   socket.position.set(
    side*half*aspect*(.69-(.043+.037*run)*swing),
    half*(-1.12+.054*speed+.068*run+.12*air+(.06+.078*run)*swing-.034*run*follow),
    -.38-(.014+.02*run)*swing)
   socket.rotation.set(-1.86-.43*run-.085*swing-.06*follow,
    Math.PI+side*(.43+.08*run+.06*swing),side*(.09+.015*run-.06*follow),'YXZ')
   socket.rotateY(-side*(.2+.194*run+.07*follow))
  }
  const clear=renderer.autoClear
  renderer.autoClear=false
  try{renderer.clearDepth();renderer.render(stage,view)}finally{renderer.autoClear=clear}
 }
}
