// Points shared by travel, rendering, construction and the atlas. One unit = one metre.
export const limit=128, extent=160
export const shift={apple:[-26,0],house:[8,-22],mill:[74,-30],forest:[-78,-40],station:[28,75],square:[-12,-74],fence:[22,0]}
export const local=(site,x,z)=>[x+shift[site][0],z+shift[site][1]]
export const places=[
 ['溪湾庭院',0,7],['苹果树',...local('apple',-4,2)],['小木屋',...local('house',0,-4.4)],
 ['风车农场',...local('mill',13,-3.1)],['林边灯谷',...local('forest',-16,3)],
 ['晨光车站',...local('station',6,17)],['小镇广场',...local('square',0,-21)]
]
export const anchors={tree:local('apple',-3.3,1.5),fence:local('fence',4.8,1.5)}
export const clearings=[['南风草原',-7,59,21],['白桦林地',-95,61,16],['晴岚高地',86,51,18]]
export const bridges=[-75,3,73]
export const river=z=>-56+6*Math.cos((z-3)*Math.PI/72)+2.4*Math.cos((z-3)*Math.PI/36)
export const pier=[river(-14)+4.85,-14]
export const onPier=(x,z)=>Math.abs(x-pier[0])<1.52&&Math.abs(z-pier[1])<1.96
export const wet=(x,z,pad=0)=>Math.abs(x-river(z))<4.12+pad
export const waterBlocked=(x,z)=>wet(x,z,.2)&&!bridges.some(b=>Math.abs(z-b)<1.64)
export const tracks=[
 'M8 -27 C8 -13 -4 -8 0 7 C4 24 29 37 27 58 S19 87 34 92',
 'M0 10 C-9 9 -14 3 -30 3 H-60 C-81 3 -80 -37 -94 -37',
 'M-60 3 C-86 3 -109 23 -95 61 Q-88 73 -73 73 L-49 73 Q-24 72 -7 59 Q10 51 27 58',
 'M-94 -37 Q-97 -75 -76 -75 L-46 -75 Q-28 -76 -12 -95',
 'M-12 -95 C-4 -64 -16 -57 -9 -37 Q-3 -23 2 -16',
 'M-12 -95 C26 -89 49 -61 63 -51 S93 -46 87 -33',
 'M0 10 Q15 9 25 3 C44 -7 67 -2 87 -33',
 'M34 92 C60 101 87 72 86 51 Q85 32 96 13 Q106 -7 87 -33'
]
export const groves=[
 [-108,-63,18],[-107,-28,15],[-80,-25,14],[-92,-50,10],[-100,13,24],[-80,42,14],[-111,83,23],[-80,101,18],
 [-40,-107,18],[23,-109,24],[61,-87,18],[109,-93,32],[96,-57,14],[50,-24,14],[-21,-53,13],
 [23,-41,12],[-30,23,10],[38,24,12],[115,12,17],[61,53,13],[109,90,15],[-28,103,16],[5,110,14]
]
export function region(x,z){
 for(const [name,a,b] of places)if(Math.hypot(x-a,z-b)<(name==='溪湾庭院'?13:11))return name
 if(Math.abs(x-river(z))<8)return '溪湾河畔'
 if(x<river(z))return z<0?'星雾松林':'白桦林地'
 if(z<-55)return '北境山麓'
 if(x>46)return z<0?'风车田野':'晴岚高地'
 return z>25?'南风草原':'溪湾原野'
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const hills=[[-31,-40,16,20,6],[35,-16,17,16,5],[13,-63,24,20,8],[-38,41,19,22,7],[48,32,23,19,9],
 [74,-72,30,21,8],[70,3,23,21,5],[12,91,12,25,3.8],[-90,22,27,19,7],[-99,-88,25,22,9],[-79,101,32,20,7],[104,92,27,25,8]]
const level=[...places.map(([,x,z])=>[x,z,11]),...clearings.map(([,x,z,r])=>[x,z,r]),[0,0,31],[8,-31,9],[26,1,5],[-27,-101,8],[3,-101,8]]
function relief(x,z){
 const bank=Math.abs(x-river(z))
 if(bank<6)return 0
 let k=smooth((bank-6)/10)
 for(const [a,b,r] of level){
  const d=(x-a)**2+(z-b)**2
  if(d<r*r)return 0
  if(d<(r+13)**2)k=Math.min(k,smooth((Math.sqrt(d)-r)/13))
 }
 let y=1.2+.74*Math.sin(x*.091+z*.034)+.53*Math.cos(z*.16-x*.021)
 for(const [a,b,w,d,h] of hills)y+=h*Math.max(0,1-((x-a)/w)**2-((z-b)/d)**2)**2
 y+=(6+3*Math.sin(.15*x+.09*z)+2*Math.cos(.13*z))*smooth((Math.max(Math.abs(x),Math.abs(z))-112)/24)
 return k*y
}
const width=2*extent+1, heights=new Float32Array(width*width)
for(let i=0;i<heights.length;i++)heights[i]=relief(i%width-extent,Math.floor(i/width)-extent)
// Interpolate the same two triangles as PlaneGeometry, including on sloped ground.
export function elevation(x,z){
 if(Math.max(Math.abs(x),Math.abs(z))>=extent)return 0
 const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,i=(b+extent)*width+a+extent
 return u+v<=1?heights[i]*(1-u-v)+heights[i+1]*u+heights[i+width]*v:
  heights[i+1+width]*(u+v-1)+heights[i+1]*(1-v)+heights[i+width]*(1-u)
}


export function archHeight(dx){
 const q=dx/5.42
 return .81*Math.max(0,1-q*q)
}
export function deck(x,z){
 for(const b of bridges){
  if(Math.abs(z-b)>2.)continue
  const delta=x-river(b)
  if(Math.abs(delta)<5.43)return .035+archHeight(delta)
 }
 return 0
}
