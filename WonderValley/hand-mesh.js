import * as T from 'three'

// Elbow space in millimetres. +X is the back of the hand, +Z the thumb side.
// Sections run from the elbow into the bent fingers. Keep all three poses
// topologically identical so a short tap on Shift can reverse mid-grip.
const arm=[
 // distance down, lateral offset, forward offset, half thickness, half width
 [-46,0,0,1,1],[-38,-1,0,44,43],[-18,-1,0,58,58],[4,0,0,60,62],
 [40,9,3,59,61],[90,20,11,51,55],[135,29,21,44,48],[165,35,28,40,44],
 [184,38,32,39,44],[199,37,35,43,51],[217,36,38,48,59],[232,36,40,49,62]
]
// Last two columns are section rotation about Z and finger definition.
const open=[
 [245,39,41,42,62,3,.04],[255,40,41,35,61,7,.17],[265,40,41,28,60,10,.38],
 [274,38,41,24,59,14,.61],[282,36,41,21,58,17,.8],[290,33,41,19,57,21,.9],
 [298,30,41,17,56,24,1],[305,27,41,15,55,26,1],[310,24,41,12,54,28,1],
 [313,22,41,8,53,30,1],[315,21,41,4,52,30,1],[316,20,41,.1,51,30,1]
]
// The middle pose keeps fingertips round through the large knuckle rotation.
const relaxed=[
 [245,39,41,43,62,4,.04],[255,40,41,38,62,10,.17],[265,38,41,32,61,18,.38],
 [274,34,41,27,60,28,.61],[282,29,41,23,59,39,.8],[289,22,41,21,58,52,.9],
 [294,14,41,19,57,65,1],[297,5,41,17,56,78,1],[298,-3,41,14,55,86,1],
 [298,-9,41,11,54,92,1],[297,-13,41,7,53,97,1],[296,-15,41,.1,52,100,1]
]
const curled=[
 [245,37,41,47,63,4,.04],[254,37,41,44,62,12,.2],[262,34,41,39,61,26,.42],
 [269,30,41,34,60,41,.6],[274,23,41,29,59,60,.78],[277,15,41,25,58,78,.9],
 [277,6,41,22,56,96,1],[275,-3,41,20,54,113,1],[270,-10,41,18,51,128,1],
 [262,-18,41,18,51,144,1],[253,-22,41,14,49,162,1],[244,-23,41,.1,46,170,1]
]
// The thumb pad starts inside the palm, arcs over the index, and finishes
// on the outside of the folded fingers instead of being tucked underneath.
const thumbOpen=[[30,186,42,2],[24,204,60,19],[17,223,76,24],[9,239,84,23],
 [3,252,85,20],[0,264,83,18],[-1,273,80,14],[-1,278,78,9],[0,280,77,.1]]
const thumbGrip=[[30,186,42,2],[16,202,53,19],[4,220,65,28],[-8,235,73,26],
 [-21,247,71,22],[-31,255,62,20],[-37,260,51,18],[-38,263,43,13],[-38,265,38,.1]]

function sculpt(pose,side,skin){
 const points=[],colors=[],indices=[]
 function loft(rows,count,section,flatTip=false){
  const base=points.length/3
  for(let j=0;j<rows.length;j++)for(let k=0;k<count;k++){
   const [x,y,z,light,warm,nail=0]=section(rows[j],k*2*Math.PI/count,j)
   points.push(x*side*.001,y*.001,z*.001)
   colors.push(skin.r*light+.04*nail,skin.g*light*(1-warm)+.096*nail,skin.b*light*(1-1.15*warm)+.09*nail)
   if(!j)continue
   const a=base+j*count+k,b=base+j*count+(k+1)%count
   indices.push(a-count,b-count,a,a,b-count,b)
  }
  const last=base+(rows.length-1)*count
  for(let i=1;i<count-1;i++)indices.push(base,base+i+1,base+i)
  if(flatTip){
   // Bridge opposite sides of the scalloped fingertip contour.
   const at=i=>last+(i+count)%count
   for(let i=0;i<count/2;i++){
    const a=at(count/4+i),b=at(count/4+i+1),c=at(count/4-i),d=at(count/4-i-1)
    if(a!==c)indices.push(c,a,b)
    if(b!==d)indices.push(c,b,d)
   }
  }else for(let i=1;i<count-1;i++)indices.push(last,last+i,last+i+1)
 }
 loft(arm.concat(pose),64,([d,x,z,r,w,angle=0,f=0],a,j)=>{
  const u=Math.sin(a),v=Math.cos(a),b=angle*Math.PI/180
  const groove=Math.pow(.5+.5*Math.cos(4*Math.PI*u),6)*(1-u*u*u*u)
  const round=v*Math.pow(Math.max(.01,Math.abs(v)),-.32*f)
  const width=r*round*(1-.24*groove*f)
  const occlusion=Math.max(0,-v)*(.06+.19*f+.11*Math.max(0,u)+.13*Math.exp(-(((d-240)/17)**2)))
  const end=T.MathUtils.smoothstep(j,18,23)
  const tip=f*(3-12*u*u+5*u-4*groove)*Math.max(0,Math.cos(b))
   +end*(pose===curled?1:.45)*(2-7*groove-8*u*u+2*u)
  return [x+width*Math.cos(b)-tip*Math.sin(b),-d-width*Math.sin(b)-tip*Math.cos(b),
   z+w*u,1-.24*groove*f-.085*f-occlusion-.22*end,.09*f+.05*Math.exp(-(((d-244)/20)**2))]
 },true)
 // Interpolate the thumb profile, including the pad and rounded tip.
 const control=pose===open?thumbOpen:pose===curled?thumbGrip:
  thumbOpen.map((row,i)=>row.map((v,k)=>(v+thumbGrip[i][k])/2))
 const thumb=Array.from({length:33},(_,i)=>{
  const j=Math.min(7,i>>2),t=i/4-j
  return control[j].map((b,k)=>{
   const a=control[Math.max(0,j-1)][k],c=control[j+1][k],d=control[Math.min(8,j+2)][k]
   return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
  })
 })
 const centers=thumb.map(([x,d,z])=>new T.Vector3(x,-d,z))
 const axes=centers.map((p,i)=>{
  const tangent=centers[Math.min(i+1,centers.length-1)].clone().sub(centers[Math.max(i-1,0)]).normalize()
  const across=new T.Vector3(1,0,0).cross(tangent).normalize()
  return [tangent.clone().cross(across),across]
 })
 loft(thumb,32,([x,d,z,r],a,j)=>{
  const [axis,across]=axes[j]
  const p=centers[j].clone().addScaledVector(axis,r*Math.cos(a)).addScaledVector(across,-r*.92*Math.sin(a))
  const nail=1-T.MathUtils.smoothstep(((j-23)/4.2)**2+4.3*(1+Math.cos(a-.34)),.46,1.19)
  return [p.x,p.y,p.z,.93+.07*T.MathUtils.smoothstep(j,4,16),.035+.09*T.MathUtils.smoothstep(j,16,32),nail]
 })
 if(side<0)indices.reverse()
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 // Soften the join where the thumb pad rises from the palm.
 const normals=geo.attributes.normal
 const n=new T.Vector3(),pad=new T.Vector3(-side,.12,.58).normalize()
 for(let i=normals.count-33*32;i<normals.count;i++){
  const row=33-(normals.count-i)/32
  n.fromBufferAttribute(normals,i).lerp(pad,.77*(1-T.MathUtils.smoothstep(row,5,14))).normalize()
  normals.setXYZ(i,n.x,n.y,n.z)
 }
 return geo
}

export function handMesh(sex,side,material){
 const skin=new T.Color(sex==='boy'?0xefae7c:0xffbf92)
 const geo=sculpt(open,side,skin),mid=sculpt(relaxed,side,skin),target=sculpt(curled,side,skin)
 for(const key of ['position','normal'])geo.morphAttributes[key]=[mid.attributes[key],target.attributes[key]]
 const mesh=new T.Mesh(geo,material)
 mesh.name='hand'
 mesh.receiveShadow=mesh.castShadow=true
 return mesh
}


export function setGrip(hand,weight){
 hand.morphTargetInfluences[0]=1-Math.abs(2*weight-1)
 hand.morphTargetInfluences[1]=Math.max(0,2*weight-1)
}
