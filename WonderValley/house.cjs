const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const key=k=>p.keyboard.press(k),click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:6000})
 const checkView=async name=>{
  await snap('lodge-'+name)
  // Transparent pixels would show the page outside the house.
  const holes=await p.locator('#world').evaluate(canvas=>{
   const gl=canvas.getContext('webgl2')
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   const bytes=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
   let count=0
   for(let i=3;i<bytes.length;i+=4)if(bytes[i]<240)count++
   return count
  })
  assert(holes===0,name+': '+holes+' pixels outside the room')
 }
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['wonder-valley-1-0']))
 const visit=async(x,z,f=1,goal='',expanded=false,items=[])=>{
  await key('Escape');await click('title')
  await p.evaluate(args=>{
   const k='wonder-valley-1-0'
   localStorage[k]=JSON.stringify({...JSON.parse(localStorage[k]),...args})
  },{f,x,z,goal,expanded,items})
  await click('play');await p.waitForSelector('#hud')
 }
 const walk=async(code,ms)=>{await p.keyboard.down(code);await p.waitForTimeout(ms);await p.keyboard.up(code)}
 await key('m');await click('home');await checkView('entry')
 await key('b');await snap('lodge-plan');await click('extend');await snap('lodge-extend');await click('close')
 await visit(0,2.55,2,'garden');await checkView('garden')
 await visit(0,2.55,2,'read');await checkView('library')
 await visit(-9.5,2,1,'read',true);await checkView('wing')
 await visit(-8.2,5.9);await checkView('west')
 await visit(8.2,6.25);await checkView('east')
 await visit(3.7,-5.9);await checkView('window')
 await visit(0,6.21);await checkView('exit');await key('e');assert.equal((await state()).f,0)
 await visit(7,2.5);await checkView('stairs');await key('e');assert.equal((await state()).f,2)
 await checkView('landing');await key('e');assert.equal((await state()).f,1)
 await visit(0,2.55)
 for(const [width,height] of [[390,844],[844,390],[1800,660]]){
  await p.setViewportSize({width,height});await checkView(width)
 }
 await p.mouse.move(440,334)
 await p.mouse.wheel(0,530)
 await checkView('zoom-out')
 await p.setViewportSize({width:1280,height:720})
 await walk('a',2700);await key('Escape');await click('save')
 const pos=await state()
 assert(pos.x<-5&&pos.x>=-8.45)
 await visit(-7.25,-2.5,1,'garden',true,[{id:0,f:1,x:-7.25,z:-2.5,r:0,key:'oldchair'}])
 const d=await state()
 assert.equal(d.items[0].x,-7.25);assert(d.x!==-7.25||d.z!==-2.5)
 await key('b');await snap('lodge-plan-wide');await click('pick7');await click('place')
 assert.equal((await state()).items.length,2)
 console.log('PASS: both floors, side room, stair return, exit, old furniture, bounds, placement and camera views')
}
