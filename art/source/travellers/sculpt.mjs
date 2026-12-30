// Wonder Valley / original travelling companions. Authoring coordinates are Y up, +Z front.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const exe=process.env.SCULTA||'../../../tmp/sculta-bin/sculta.exe'
const fmt=n=>Number(n.toFixed(6)),v=a=>'('+a.map(fmt).join(',')+')',xyz=([x,y,z])=>v([x,-z,y])
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i*Math.PI*2/n))
const meshData={}
for(const sex of ['girl','boy']){
const boy=sex==='boy',script=[],paints={},materials={},kind={},skin=boy?'efae7c':'ffbf92',inner=boy?'c96750':'ec8569'
const hair=boy?'352334':'592717',mid=boy?'4e3240':'76371d',high=boy?'673f3b':'944c29',shade=boy?'281927':'441d16'
const top=boy?'168986':'ffae12',hem=boy?'15605e':'e7820d',sun='ffbf35',cream='fff1cc',brass='efae43',cocoa='5d3022',hide='994727',fold='bd6034',denim=boy?'304b65':'35647d',red='e33b23'
let joint='head'
// Fit the clothes and accessories together in authoring space. Leave the face
// and hair untouched and keep some space between the tapered trouser legs.
const fit={body:[.855,.89],bag:[.86,.88],arm:[.86,.87],fore:[.86,.91],
           leg:[.81,.85,.011],shin:[.81,.85,.011],shoe:[.91,.94]}
function put(name,color,solid,style='cloth',angle=95){
 const size=fit[joint.replace(/[LR]$/,'')]
 if(size){
  const [width,depth,offset]=size
  solid+=' | scale('+width+','+depth+',1)'
  if(offset)solid+=' | move'+xyz([joint.endsWith('L')?-offset:offset,0,0])
 }
 const key=joint+'_'+name+'_'+script.length,paint='p'+color
 paints[key]=color;kind[key]=style
 const channels=color.match(/../g).map(s=>parseInt(s,16)/255)
 script.push(key+' = '+solid+' | smooth('+angle+') | mat("'+paint+'",color='+v(channels)+',roughness='+(style==='eyes'?.24:style==='hair'?.46:.73)+')')
}
function oval(name,c,x,y,z,w,h=w,d=w,roll=0,style='cloth',n=12,yaw=0){
 put(name,c,'sphere(1,segs='+n+',rings='+Math.max(5,Math.round(n*.67))+') | scale('+v([w,d,h]).slice(1,-1)+') | rot(0,'+(-roll)+','+yaw+') | move'+xyz([x,y,z]),style)
}
function slab(name,c,x,y,z,w,h,d,r=.006,roll=0){
 put(name,c,'box'+v([w,d,h])+(r?' | bevel(all,'+fmt(Math.min(r,w*.409,h*.409,d*.409))+',segs=2)':'')+(roll?' | rot(0,'+(-roll)+',0)':'')+' | move'+xyz([x,y,z]),'cloth',48)
}
// Each level controls height, half width, depth, depth offset and lateral offset.
function loft(name,c,rows,style='cloth',n=16,power=1,levels=1){
 const signed=x=>Math.sign(x)*Math.pow(Math.abs(x),power)
 const rings=rows.map(([y,w,d,z=0,x=0])=>'('+fmt(y)+',['+seq(n,(_,a)=>v([x+w*signed(Math.cos(a)),-z+d*signed(Math.sin(a))])).join(',')+'])')
 put(name,c,'loft(['+rings+'])'+(levels?' | subsurf('+levels+')':''),style,125)
}
function stroke(name,c,points,w,factors=[.6,1,1,.6],style='cloth',steps=10,ratio=1){
 const p=points.map(xyz).join(',')
 put(name,c,'sweep(ellipse2d('+fmt(w)+','+fmt(w*ratio)+',segs='+(style==='hair'?12:8)+'),bezier(['+p+'],segs='+steps+'),scales=['+factors.join(',')+'])',style,115)
}
const H=1.46
const faceRows=[[-.316,.039,.054,.118],[-.303,.129,.147,.099],[-.266,.207,.214,.067],[-.21,.281,.265,.029],[-.137,.337,.305,.008],[-.066,.344,.316,0],[.018,.341,.319,-.002],[.135,.343,.308,-.015],[.237,.298,.272,-.017],[.31,.225,.212,-.03],[.354,.119,.125,-.04],[.365,.022,.035,-.04]]
loft('face',skin,faceRows.map(([y,w,d,z])=>[H+y,w*(boy?1.026:1),d,z]),'skin',36,.94,2)
for(const s of [-1,1]){
 oval('ear',skin,s*.342,H-.078,-.008,.061,.084,.052,12*s,'skin',16)
 oval('concha',inner,s*.355,H-.078,.034,.033,.05,.014,18*s,'skin')
 oval('tragus',skin,s*.346,H-.092,.044,.02,.026,.009,0,'skin')
 const x=.133*s,y=H-.061
 joint=s<0?'eyeL':'eyeR'
 const height=boy?.058:.066
 oval('white','fff4de',x,y,.293,.076,height,.024,s*5,'eyes',24,s*19)
 oval('iris','3b211f',x-s*.003,y+.001,.307,.052,height*.976,.019,0,'eyes',24,s*17)
 oval('honey',boy?'42877d':'ac5725',x-s*.004,y-.014,.319,.042,height*.7,.01,0,'eyes',20,s*17)
 oval('pupil','211622',x-s*.005,y+.007,.324,.036,height*.745,.01,0,'eyes',20,s*17)
 oval('glint','fffdf3',x-.016,y+.027,.336-s*.004,.0145,.015,.005,0,'spark')
 oval('glint','ffe487',x+.019,y-.027,.329-s*.006,.0065,.0065,.004,0,'spark')
 stroke('lash',shade,[[.062*s,y+.006,.311],[.077*s,y+height*1.4,.327],[.179*s,y+height*1.46,.31],[.215*s,y+.008,.254]],boy?.009:.011,[.14,1,1,.28],'cloth',14)
 if(!boy)stroke('lashTip',shade,[[.176*s,y+.042,.299],[.198*s,y+.019,.281],[.221*s,y+.043,.26]],.01,[.6,1,.02])
 joint='head'
 stroke('brow',shade,[[.071*s,H+.044,.307],[.123*s,H+(boy?.074:.09),.303],[.17*s,H+.071,.278],[.209*s,H+.051,.24]],boy?.015:.012,[.34,1,.82,.05])
 for(let j=0;j<3;j++){
  const xx=.17+.026*j,yy=-.133+.009*(j%2),zz=.008+.303*Math.pow(1-Math.pow(xx/(boy?.343:.336),2.12),1/2.12)
  oval('freckle',boy?'ad5839':'cf7353',xx*s,H+yy,zz+.002,.0042,.0045,.0045)
 }
}
oval('nose',boy?'e99769':'ffac82',0,H-.131,.309,.029,.02,.021,0,'skin',16)
stroke('smile','712b24',[[-.075,H-.18,.291],[-.057,H-.218,.293],[.042,H-.224,.296],[.08,H-.175,.288]],.008,[.16,1,.94,.12],'cloth',16)
oval('lip',boy?'cb7056':'ee856a',.001,H-.212,.287,.033,.009,.005,0,'skin')
const lock=(c,points,r,scales=[.2,1,.94,.66,.035],ratio=.65)=>stroke('lock',c,points.map(([x,y,z])=>[x,H+y,z]),r,scales,'hair',16,ratio)
// Continuous undercut and hairline. Swept locks follow the skull instead of radial fringe beads.
loft('cap',hair,[[-.248,.119,.107,-.178],[-.205,.265,.198,-.122],[-.125,.343,.239,-.104],[.017,.38,.278,-.096],[.115,.386,.315,-.056],[.195,.36,.345,-.029],[.296,.299,.301,-.049],[.383,.206,.184,-.061],[.42,.058,.056,-.072]].map(([y,w,d,z])=>[H+y,w,d,z]),'hair',28,1,2)
for(const s of [-1,1]){
 for(let j=0;j<4;j++){
  const a=.32+j*.349
  lock([mid,hair,mid,shade][j],[[.035*s,.364,-.124],[s*.457*Math.sin(a),.397,-.491*Math.cos(a)],[s*.421*Math.sin(a),.026,-.463*Math.cos(a)],[s*.243*Math.sin(a),-.219,-.274*Math.cos(a)-.08]],.071,[.22,1,.92,.69,.045],.7)
 }
 lock(mid,[[s*.252,.214,.156],[s*.38,.116,.155],[s*.31,-.032,.122],[s*.348,boy?-.086:-.168,.106]],.042)
}
// Side-parted swept fringe, cross sections drawn in each sagittal plane.
function fringe(c,rows){
 const rings=rows.sort((a,b)=>a[0]-b[0]).map(([x,y,z,r,d,lean=0])=>'('+x+',['+seq(20,(_,a)=>{
  const f=Math.sin(a),q=Math.cos(a)
  return v([-H-y-r*f,-z-d*q+lean*f])
 }).join(',')+'])')
 put('fringe',c,'loft(['+rings+']) | subsurf(2) | rot(0,90,0)','hair',120)
}
if(!boy){
 fringe(mid,[[.139,.222,.239,.02,.008],[.101,.233,.255,.075,.059,.012],[.04,.244,.274,.113,.091,.033],[-.078,.23,.269,.138,.108,.044],[-.212,.203,.22,.141,.107,.04],[-.299,.153,.157,.119,.094,.021],[-.348,.104,.075,.102,.067],[-.37,.087,.019,.019,.016]])
 fringe(hair,[[.086,.229,.226,.017,.021],[.151,.228,.234,.098,.091,.022],[.227,.192,.194,.123,.107,.045],[.296,.145,.141,.12,.102,.032],[.356,.113,.052,.093,.094],[.372,.08,-.019,.023,.066]])
 lock(mid,[[.068,.21,.309],[-.098,.042,.421],[-.241,.154,.218],[-.309,-.006,.163]],.047,[.36,1,.76,.51,.025])
 lock(hair,[[.091,.257,.227],[-.035,.418,.194],[-.234,.366,.179],[-.338,.223,.044]],.082,[.34,1,1,.62,.03])
 lock(mid,[[.097,.171,.261],[.223,.103,.316],[.257,.11,.227],[.285,-.028,.189]],.031)
 for(let j=0;j<3;j++){
  lock(j===1?high:hair,[[.11,.217+.018*j,.294],[.008,.063+.081*j,.433-.02*j],[-.258,.167+.056*j,.37-.036*j],[-.322,.067+.056*j,.171]],.009+j*.002,[.03,.85,1,.63,.02])
 }
 joint='tail'
 const tailSections=[[.011,.018,.015,-.624,.106],[.043,.069,.053,-.568,.055],[.101,.113,.081,-.533,.033],[.235,.142,.106,-.514,0],[.328,.153,.136,-.464,-.019],[.437,.136,.114,-.402,-.018],[.518,.079,.07,-.395,-.019],[.53,.021,.029,-.396,-.012]]
 loft('tuft',mid,tailSections.map(([y,w,d,z,x])=>[H+y+.014+y*.17,w*1.065,d,z+.026,x+.05]),'hair',20,1,2)
 for(let j=0;j<6;j++){
  let u=j*1.047,dx=.104*Math.cos(u),dz=.077*Math.sin(u),f=.09*Math.sin(2*u+.45)
  lock([hair,mid,high,hair,mid,hair][j],[[.022,.244,-.276],[dx+.044,.762,-.316+dz],[dx*1.83+.07,.532,-.606+dz],[dx*1.5+.039,.121,-.593+dz],[dx*1.15+.084,-.026+f,-.549+dz],[dx+.138,.048+f,-.668]],.061,[.54,.91,1,.93,.75,.04],.88)
 }
 for(const s of [-1,1]){
  oval('bow',red,.151*s,H+.266,-.356,.125,.077,.061,s*24,'cloth',18)
  stroke('ribbon',red,[[s*.078,H+.259,-.385],[s*.195,H+.205,-.471],[s*.198,H+.045,-.387],[s*.296,H-.02,-.361]],.042,[.51,1,1,.88],'cloth',12,.53)
 }
 oval('knot','ff5427',0,H+.246,-.413,.067,.062,.066)
 joint='head'
}else{
 fringe(mid,[[-.195,.219,.193,.039,.024],[-.116,.21,.251,.091,.08],[-.031,.214,.293,.127,.092,.027],[.098,.232,.281,.168,.109,.046],[.232,.196,.219,.152,.11,.04],[.33,.141,.107,.117,.109],[.39,.079,.06,.022,.019]])
 fringe(hair,[[-.385,.036,.007,.012,.01],[-.333,.106,.088,.118,.103],[-.267,.161,.169,.107,.119],[-.193,.192,.206,.11,.091],[-.121,.21,.243,.019,.04]])
 lock(hair,[[-.12,.268,.235],[-.121,.066,.397],[.032,.17,.424],[.137,.024,.288]],.056,[.33,.92,1,.74,.03])
 lock(mid,[[-.19,.26,.162],[-.216,.223,.349],[-.084,.111,.368],[-.164,.036,.276]],.052)
 lock(hair,[[-.164,.312,.061],[-.081,.508,.086],[.214,.385,.121],[.374,.289,.097]],.083,[.39,1,.97,.8,.02])
 lock(mid,[[-.031,.334,.122],[.146,.542,-.07],[.246,.372,.068],[.391,.397,.038]],.072,[.27,1,.91,.68,.021])
 lock(mid,[[-.125,.25,.252],[.024,.158,.426],[.189,.196,.372],[.274,.059,.23]],.039,[.32,1,.91,.7,.028])
 for(let s of [-1,1])lock(hair,[[s*.225,.311,.002],[s*.333,.223,.161],[s*.379,.012,.132],[s*.431,.041,.078]],.059)
}
joint='body'
loft('neck',skin,[[1.043,.092,.091],[1.09,.106,.099],[1.205,.098,.106],[1.25,.127,.127]],'skin')
loft('anorak',top,[[.62,.163,.129],[.646,.227,.16],[.708,.251,.173],[.805,.225,.17],[.994,.237,.16],[1.053,.216,.139],[1.102,.133,.117],[1.109,.08,.08]],'cloth',20,.91,2)
loft('ribbing',hem,[[.621,.207,.148],[.64,.226,.165],[.682,.229,.165],[.69,.219,.156]])
loft('hood',boy?'e88b1a':hem,[[.883,.065,.053,-.168],[.946,.203,.104,-.17],[1.033,.267,.139,-.105],[1.102,.259,.157,-.072],[1.131,.204,.14,-.079],[1.132,.144,.116,-.081]],'cloth',20,1,2)
stroke('collar',boy?sun:'ffc433',[[-.182,1.066,-.073],[-.227,1.069,.129],[.068,1.007,.216],[.168,1.105,.034]],.052,[.72,1,1,.61])
for(const s of [-1,1]){
 stroke('cord',cream,[[.056*s,1.052,.145],[.049*s,.978,.178],[.074*s,.966,.184],[.068*s,.89+.019*s,.18]],.007)
 oval('toggle',brass,.068*s,.89+.019*s,.18,.013,.024,.013)
 stroke('strap',cocoa,[[.161*s,.695,.113],[.184*s,.754,.15],[.214*s,1.102,.17],[.18*s,1.11,-.004],[.166*s,.982,-.227]],.033,[.73,.89,1,1,.87],'cloth',16,.64)
 slab('brassLoop',brass,.181*s,.864,.144,.07,.045,.019,.006,-s*5)
 slab('keeper',hide,.181*s,.864,.155,.046,.023,.008,.003,-s*5)
}
if(boy){
 stroke('zip',hem,[[0,.65,.162],[0,.808,.177],[0,1.024,.165]],.008)
 slab('zipper',brass,0,.962,.177,.018,.055,.013)
}else{
 loft('pocket','ffb926',[[.708,.15,.014,.143],[.724,.172,.022,.146],[.819,.12,.015,.157],[.843,.092,.007,.163]])
}
loft('hips',denim,[[.53,.149,.108],[.563,.209,.141],[.637,.222,.159],[.699,.197,.134]])
// Shoulders, separate forearms, relaxed fingers, bent knees and shoes.
for(const s of [-1,1]){
 const k=s<0?'L':'R'
 joint='arm'+k
 loft('sleeve',top,[[.81,.075,.075,0,s*.284],[.824,.095,.093,0,s*.281],[.867,.108,.101,0,s*.268],[.95,.109,.104,0,s*.241],[1.025,.092,.096,0,s*.213],[1.065,.057,.064,0,s*.187],[1.068,.019,.026,0,s*.181]])
 loft('sleeveRoll',boy?'48bcb0':'ffc334',[[.786,.073,.083,0,s*.282],[.799,.094,.099,0,s*.286],[.847,.102,.105,0,s*.274],[.863,.091,.098,0,s*.271]])
 joint='fore'+k
 loft('wrist',skin,[[.57,.044,.048,.057,s*.342],[.626,.049,.051,.032,s*.327],[.736,.065,.063,.006,s*.306],[.813,.071,.069,0,s*.282],[.833,.06,.053,0,s*.277]],'skin')
 oval('palm',skin,s*.347,.568,.061,.055,.069,.061,0,'skin')
 for(let j=0;j<4;j++)oval('finger',skin,s*(.339+.004*j),.524+.004*Math.abs(j-1.2),.105-j*.027,.023,.044-(j===3?.012:0),.021,-s*8,'skin',8)
 oval('thumb',skin,s*.307,.559,.108,.028,.043,.028,18*s,'skin')
 if(boy&&s===-1){oval('band',cocoa,s*.328,.654,.031,.062,.029,.065);oval('watch',brass,s*.38,.654,.041,.018,.036,.039)}
 joint='leg'+k
 loft('trouser',denim,[[.32,.099,.111,0,s*.123],[.353,.116,.134,.005,s*.126],[.47,.12,.136,0,s*.117],[.542,.126,.144,0,s*.109],[.633,.115,.135,0,s*.105],[.66,.071,.091,0,s*.104]],'cloth',16,.86)
 stroke('seam','6393a4',[[.219*s,.581,.023],[.236*s,.47,.024],[.231*s,.361,.047]],.004)
 joint='shin'+k
 loft('calf',skin,[[.131,.059,.066,0,s*.121],[.193,.071,.076,0,s*.121],[.306,.081,.081,0,s*.123],[.35,.09,.092,0,s*.123]],'skin')
 loft('turnup',boy?'7d93a1':'9db9bc',[[.269,.095,.11,0,s*.122],[.277,.117,.124,0,s*.122],[.346,.122,.135,.004,s*.123],[.366,.115,.129,.004,s*.123]],'cloth',16,.86)
 oval('sock',cream,.122*s,.186,0,.082,.066,.088)
 oval('ankleTrim',top,.122*s,.207,0,.082,.011,.088)
 joint='shoe'+k
 const shoe=(name,col,rows)=>loft(name,col,rows.map(([y,w,d,z])=>[y,w,d,z,s*.122]),'cloth',16,.739)
 shoe('sole','7b4632',[[.004,.089,.15,.054],[.012,.103,.166,.054],[.041,.106,.173,.054]])
 shoe('foxing',cream,[[.022,.102,.165,.054],[.03,.11,.177,.054],[.065,.112,.177,.054],[.073,.106,.167,.054]])
 shoe('boot',boy?'a14c2b':'d47432',[[.061,.106,.17,.052],[.12,.106,.166,.05],[.142,.102,.145,.033],[.163,.091,.108,.001],[.185,.081,.089,-.012]])
 shoe('heel',cocoa,[[.073,.094,.058,-.068],[.1,.103,.059,-.068],[.178,.091,.043,-.071]])
 shoe('toe',boy?'c97341':'e89645',[[.063,.095,.051,.164],[.082,.105,.063,.169],[.108,.095,.057,.16],[.121,.062,.034,.151]])
 shoe('collar',boy?'204354':'277778',[[.13,.092,.079,-.042],[.155,.095,.091,-.041],[.18,.083,.089,-.036]])
 slab('heelTab',fold,s*.122,.131,-.126,.038,.086,.012)
 for(let j=0;j<3;j++)stroke('lace',cream,[[-.058+.122*s,.121+j*.014,.151-j*.03],[.122*s,.15+j*.015,.153-j*.03],[.058+.122*s,.121+j*.014,.15-j*.03]],.008,[.86,1,.86],'cloth',6)
}
// Seam binding and small woven accents.
joint='body'
for(const s of [-1,1]){
 stroke('trim',boy?'f6bc44':'ffe097',[[s*.153,.732,.148],[s*.126,.764,.163],[s*.098,.804,.167]],.005)
 stroke('hook',fold,[[s*.166,.716,.126],[s*.178,.814,.159],[s*.19,.931,.17]],.008)
}
if(boy){
 oval('badge','ffe198',-.109,.945,.143,.039,.039,.009)
 oval('jade','176560',-.109,.945,.151,.032,.032,.007)
 slab('needle',cream,-.109,.945,.159,.009,.047,.005,0,-36)
}
joint='bag'
for(let s of [-1,1]){
 slab('trim',cocoa,s*.194,.703,-.352,.015,.096,.034,.004)
 slab('loop',brass,s*.26,.75,-.244,.046,.041,.054,.01)
}
// Tooled leather satchel and enamel sun pin.
joint='bag'
slab('welt',cocoa,0,.806,-.234,.468,.452,.221,.067)
slab('satchel',hide,0,.804,-.25,.456,.441,.226,.06)
slab('lidEdge',cocoa,0,.908,-.341,.478,.24,.099,.045)
slab('lid',fold,0,.92,-.352,.472,.222,.094,.04)
slab('front',fold,0,.713,-.352,.373,.149,.064,.032)
for(let s of [-1,1]){
 slab('side',hide,s*.225,.731,-.238,.092,.207,.141,.037)
 slab('sideFlap',fold,s*.239,.784,-.234,.076,.089,.158,.027)
 slab('strap',cocoa,.142*s,.788,-.391,.055,.262,.028,.012)
 slab('belt',hide,.142*s,.794,-.398,.046,.251,.022,.009)
 slab('buckle',brass,.142*s,.78,-.416,.076,.063,.022,.009)
 slab('inset',cocoa,.142*s,.78,-.429,.051,.034,.008,.003)
 slab('pin',brass,.142*s,.794,-.437,.008,.035,.008,.002)
 oval('rivet',brass,.142*s,.699,-.419,.009)
 for(let j=0;j<6;j++)slab('stitch','efb077',s*(.023+.031*j),.83,-.401,.016,.004,.003,0)
}
oval('sun',brass,0,.925,-.409,.052,.052,.012,0,'cloth',20)
oval('gold',sun,0,.925,-.421,.042,.042,.007,0,'cloth',20)
for(let j=0;j<8;j++){
 let a=j*Math.PI/4
 oval('ray',brass,.075*Math.sin(a),.925+.075*Math.cos(a),-.408,.008,.018,.006,-j*45,'cloth',8)
}
stroke('tie',cocoa,[[.228,.822,-.293],[.289,.789,-.304],[.275,.679,-.295]],.007)
oval('charm',sun,.276,.646,-.296,.038,.047,.038)
for(let trial=0;trial<72;trial++){
 const code=script.join('\n')+'\n'
 fs.writeFileSync(sex+'.sculta',code)
 try{
  const info=execFileSync(exe,['eval','--strict','--scene','--out',sex+'.glb',sex+'.sculta'],{encoding:'utf8',maxBuffer:8e6,stdio:'pipe'})
  fs.writeFileSync(sex+'-check.txt',info)
  console.log(sex,script.length,trial,info.slice(-155))
  break
 }catch(e){
  const msg=e.stderr||e.message,line=Number(msg.match(/line (\d+)/)?.[1])-1
  if(trial<71&&msg.includes('sweep')&&script[line]?.includes('ellipse2d(')){
   script[line]=script[line].replace(/ellipse2d\(([\d.]+),([\d.]+)/,(_,a,b)=>'ellipse2d('+fmt(a*.82)+','+fmt(b*.82));continue
  }
  console.log(msg.slice(0,480),script[line]?.slice(0,200));process.exit(1)
 }
}
}
