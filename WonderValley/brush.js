import * as T from 'three'
import valley from './palette/horizon.jpg'
import swatches from './palette/tiles.jpg'

// Colour sources stay in sRGB until sampled by WebGL. All lighting is linear.
const load=src=>{
 const texture=new T.TextureLoader().load(src)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 return texture
}
export const panorama=load(valley),paint=load(swatches)
export const wind={value:0}
export const atlasGLSL=`
uniform sampler2D swatches;
vec3 brush(vec2 tile,vec2 st){
 // Mirror inside each quadrant. Leave a gutter so coarse mip levels
 // never sample the adjacent material in a foreground shot.
 vec2 f=1.-abs(mod(st,2.)-1.);
 vec2 q=.5*tile+.012+.476*f;
 return textureGrad(swatches,q,.476*dFdx(st),.476*dFdy(st)).rgb;
}`
export function horizon(){
 return new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{land:{value:panorama},twilight:{value:0},seconds:wind},
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec3 dir;
   uniform sampler2D land;
   uniform float twilight,seconds;
   void main(){
    vec3 d=normalize(dir);
    float a=atan(d.x,-d.z),lat=asin(d.y);
    float u=1.-abs(mod(.47+a*.63661977,2.)-1.);
    float v=.152+lat*2.08;
    vec3 art=texture2D(land,vec2(u,clamp(v,.004,.996))).rgb;
    vec3 day=mix(art,vec3(.035,.224,.612),smoothstep(.82,1.15,v));
    day=mix(vec3(.22,.44,.51),day,smoothstep(-.03,.28,v));
    day=mix(day,vec3(.5,.76,.96),.11*(1.-smoothstep(.16,.73,v)));
    float glare=pow(max(0.,dot(d,normalize(vec3(-.68,.47,.58)))),10.);
    day+=glare*vec3(.34,.21,.105);
    vec3 dusk=mix(vec3(.35,.146,.41),vec3(.011,.024,.14),smoothstep(.04,.52,lat));
    dusk*=.52+.9*art.b;
    vec2 cell=vec2(a*48.,lat*52.);
    float id=fract(sin(dot(floor(cell),vec2(11.43,91.1)))*14153.);
    dusk+=step(.945,id)*smoothstep(.1,.26,lat)*(1.-smoothstep(.0,.095,length(fract(cell)-.5)))*(.75+.25*sin(1.8*seconds+id*124.));
    gl_FragColor=vec4(mix(day,dusk,twilight),1.);
    #include <colorspace_fragment>
   }`
 })
}

export function turfMaterial(tex){
 const mat=new T.MeshLambertMaterial({map:tex})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.swatches={value:paint}
  shader.uniforms.seconds=wind
  shader.fragmentShader=atlasGLSL+'uniform float seconds;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 pos=(vMapUv-.5)*320.;
   vec3 tint=diffuseColor.rgb;
   float path=smoothstep(.84,1.13,tint.r/max(.026,tint.g))*smoothstep(.31,.54,tint.r);
   vec2 wobble=.1*vec2(sin(pos.y*1.7)+cos(pos.x*1.3),sin(pos.x+pos.y*.84));
   vec3 sod=brush(vec2(0.,1.),(pos+wobble)*.34);
   vec3 flag=brush(vec2(1.,1.),(pos+.55*wobble)*.245);
   float mottling=sin(pos.y*.78+.46*sin(pos.x*1.6))+cos(pos.x*.73+sin(pos.y*.84)+.045*seconds);
   float lightPatch=smoothstep(-.9,1.6,mottling);
   vec3 grass=mix(tint,vec3(.021,.107,.04)+sod*(.49+tint*.83),.68);
   grass*=mix(vec3(.65,.77,.88),vec3(1.14,1.09,.85),lightPatch);
   vec3 stone=flag*vec3(.91,.98,1.12)+vec3(.019,.021,.033);
   float detail=1.-smoothstep(18.,84.,vViewPosition.z);
   diffuseColor.rgb=mix(tint*vec3(.86,.97,1.08),mix(grass,stone,path),.51+.49*detail);
   float shade=.5+.27*sin(pos.x*.19+pos.y*.38)+.23*cos(pos.y*.75-pos.x*.33+sin(pos.x));
   diffuseColor.rgb*=mix(vec3(.68,.79,.94),vec3(1.04,1.025,1.),smoothstep(.08,.46,shade));
  `)
 }
 return mat
}
export function brook(){
 const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:55,specular:0x73bdd6})
 mat.onBeforeCompile=s=>{
  s.uniforms.seconds=wind;s.uniforms.land={value:panorama}
  s.vertexShader='varying vec3 riverPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nriverPos=position;')
  s.fragmentShader='varying vec3 riverPos;uniform sampler2D land;uniform float seconds;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 p=riverPos.xz;
   float t=seconds*.89;
   float ripple=sin(p.y*5.2+p.x*1.5+t*2.)+sin(p.x*4.2-p.y*11.-t*2.9)*.51+cos(p.x*1.8+sin(p.y*6.7+t)+t)*.58;
   vec3 env=reflect(normalize(riverPos-cameraPosition),normalize(vec3(.023*sin(p.x*3.+t),1.,.027*ripple)));
   vec2 coord=vec2(1.-abs(mod(.47+atan(env.x,-env.z)*.63661977,2.)-1.),clamp(.13+env.y*.8,.005,.98));
   float shine=smoothstep(1.33,1.92,ripple+.24*sin(38.*p.y+5.*p.x+t*4.))*smoothstep(.05,.26,env.y);
   vec3 base=outgoingLight*vec3(.35,.74,1.12)*(.84+.103*ripple);
   outgoingLight=mix(base,texture2D(land,coord,2.5).rgb*vec3(.63,.96,1.18),.14+.31*pow(1.-max(0.,env.y),4.))+vec3(1.,.98,.78)*shine;
   #include <opaque_fragment>
  `)
 }
 return mat
}
