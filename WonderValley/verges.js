import * as T from 'three'
import flowers from './palette/flowers.webp'
import {wind} from './brush'
import {tracks,river,onPier,bridges,wet,places,clearings,elevation,extent} from './layout'

// Test the whole network, including the other branch at every junction.
export function verges(parent,wash){
 let seed=2049
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const atlas=new T.TextureLoader().load(flowers)
 atlas.colorSpace=T.SRGBColorSpace
 const groups=[[],[],[],[]]
 const mask=document.createElement('canvas')
 mask.width=mask.height=extent*8
 const c=mask.getContext('2d')
 c.scale(4,4);c.translate(extent,extent);c.lineWidth=2.5;c.lineCap='round'
 for(const d of tracks)c.stroke(new Path2D(d))
 const paths=c.getImageData(0,0,mask.width,mask.height).data
 function plant(x,z,w,kind,dir){
  if(paths[4*(Math.floor((z+extent)*4)*mask.width+Math.floor((x+extent)*4))+3]>96)return
  if(((x+12)/9.9)**2+((z+95)/5.8)**2<1||((x-34)/6.7)**2+((z-92)/2.85)**2<1)return
  if(Math.abs(x-87)<3.8&&Math.abs(z+33)<2.45)return
  const y=elevation(x,z)
  const h=w*(.45+random()*.14)
  const m=new T.Object3D()
  m.position.set(x,y+h*.358,z)
  m.rotation.set(-.1-random()*.21,.37*Math.sin(dir),.14*(random()-.5),'YXZ')
  m.scale.set(w,h,1);m.updateMatrix()
  // Keep the pitch, food dish and timber platform clear without reseeding the valley.
  if(Math.abs(x-4)<4.24&&z>60.5&&z<70.4||Math.abs(x+104)<1.43&&Math.abs(z-54)<1.25||
     onPier(x,z))return
  groups[kind].push(m.matrix)
  if(w>.58)wash(x,z,w*.83,'#183f2aa8')
 }
 function tuft(x,z,size=1,kind=Math.floor(random()*3)){
  const a=random()*6.28
  plant(x,z,size,kind,a)
  for(let j=0;j<3;j++){
   const b=a+j*2.1,r=(.32+random()*.41)*size
   plant(x+r*Math.cos(b),z+r*Math.sin(b),size*(.43+random()*.45),j===2&&random()<.37?0:3,b)
  }
 }
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 for(const d of tracks){
  path.setAttribute('d',d)
  const length=path.getTotalLength()
  for(let s=.5;s<length-.1;s+=.36+.45*random()){
   const a=path.getPointAtLength(s),b=path.getPointAtLength(s+.1)
   for(const sign of [-1,1]){
    const r=(1.26+random()*.34)*sign
    const x=a.x+(b.y-a.y)*r*10,z=a.y-(b.x-a.x)*r*10
    if(wet(x,z,1)||Math.abs(x-8)<2&&z<-25&&z>-32)continue
    const cluster=.5+.25*Math.sin(s*.87+sign)+.22*Math.sin(s*1.37-.71*sign)
    if(random()<.61)plant(x,z,.24+.49*random(),3,s)
    if(random()<cluster*.21)tuft(x+(x-a.x)*.41,z+(z-a.y)*.41,.62+.73*random(),random()<.58?0:random()<.56?1:2)
   }
  }
 }
 for(let z=-132;z<132;z+=.57){
  if(bridges.some(b=>Math.abs(z-b)<2.21))continue
  for(const sign of [-1,1]){
   const x=river(z)+sign*(4.44+random()*.53)
   plant(x,z,.55+random()*.6,3,z)
   if(random()<.43)tuft(x+sign*.56,z,random()*.9+.59,random()<.7?0:1)
  }
 }
 for(const [,cx,cz] of [...places,...clearings]){
  for(let i=0;i<44;i++){
   const a=i*2.4,r=5+random()*11,x=cx+r*Math.cos(a),z=cz+r*Math.sin(a)
   if(wet(x,z,1.7)||places.some(([,u,v])=>Math.hypot(u-x,v-z)<3.4))continue
   if(i%4===0)tuft(x,z,.88+random()*.87)
   else plant(x,z,random()*.85+.49,i%3===1?0:3,a)
  }
 }
 for(const args of [[-1.93,8.01,1.29,0],[-2.67,7.4,1.34,1],[2.73,8.13,1.3,0],[3.46,7.6,1.5,2],[-2.51,5.8,1.42,2],[-1.82,3.5,.9,0],
  [-4,1.7,1.65,1],[4.5,6.5,1.29,1],[5.55,5.55,1.97,0],[5.9,5.83,1.28,2],[4.52,3,1.46,0],
  [6.23,-24.6,1.54,0],[10.38,-24.9,1.3,2],[-30.2,1.04,.82,0],[-28.76,1.3,1.13,0],
  [-40.7,1.25,1.34,0],[-41,5.08,1.51,1],[-44,-2,1.74,0],[-44,8,1.25,0]])tuft(...args)
 const mat=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,alphaTest:.48,color:0xfff9ee})
 mat.onBeforeCompile=s=>{
  s.uniforms.seconds=wind
  s.vertexShader='uniform float seconds;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 origin=instanceMatrix[3].xyz;
   float sway=sin(seconds*1.93+origin.x*1.78+origin.z*.83);
   float fade=1.-smoothstep(33.,51.,distance(origin,cameraPosition));
   transformed.x+=sway*.066*pow(position.y+.5,2.);
   transformed.xy*=fade;
  `).replace('#include <project_vertex>',`
   vec3 local=mat3(instanceMatrix)*transformed;
   vec3 forward=normalize(vec3(cameraPosition.x-origin.x,.00001,cameraPosition.z-origin.z));
   vec3 right=vec3(forward.z,0.,-forward.x);
   float lift=smoothstep(.42,.96,normalize(cameraPosition-origin).y);
   vec3 up=normalize(mix(vec3(0.,1.,0.),-forward,.73*lift));
   vec4 mvPosition=viewMatrix*vec4(origin+right*local.x+up*local.y+forward*local.z,1.);
   gl_Position=projectionMatrix*mvPosition;
  `)
 }
 for(let k=0;k<4;k++){
  const plane=new T.PlaneGeometry(),uv=plane.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,.005+.49*uv.getX(i)+.5*(k%2),.008+.481*uv.getY(i)+(k<2?.5:0))
  const obj=new T.InstancedMesh(plane,mat,groups[k].length)
  groups[k].forEach((m,i)=>obj.setMatrixAt(i,m))
  parent.add(obj)
 }
 // A small amount of drifting pollen, anchored to the valley rather than the HUD.
 const points=[]
 for(const [,x,z] of [...places,...clearings]){
  for(let i=0;i<61;i++){
   const a=x+random()*21-10.5,b=z+random()*21-10.5
   points.push(a,elevation(a,b)+.29+random()*2.69,b)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 parent.add(new T.Points(geometry,new T.ShaderMaterial({
  uniforms:{seconds:wind},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float seconds;varying float opacity;
   void main(){
    vec3 p=position;
    float phase=position.z*3.6+position.y*7.8;
    p.x+=.31*sin(seconds*.79+phase);
    p.y+=.16*cos(seconds*1.33+phase);
    vec4 v=modelViewMatrix*vec4(p,1.);
    opacity=(.43+.43*sin(phase+seconds*1.92))*smoothstep(1.,4.,-v.z)*(1.-smoothstep(5.,14.,-v.z));
    gl_Position=projectionMatrix*v; gl_PointSize=clamp(26./max(1.,-v.z),1.,7.);
   }`,
  fragmentShader:`
   varying float opacity;
   void main(){
    float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(1.,.89,.46,opacity*(1.-smoothstep(.09,.47,d)));
   }`
 })))
}
