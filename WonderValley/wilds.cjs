const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
 const key=k=>p.keyboard.press(k),go=async n=>{await key('m');await click('go'+n)}
 const slot=()=>p.evaluate(()=>JSON.parse(localStorage['wonder-valley-1-0']))
 const save=async()=>{await key('Escape');await click('save')}
 const visit=async(x,z,yaw=0)=>{
  await key('Escape');await click('title')
  await p.evaluate(([x,z,yaw])=>{
   const k='wonder-valley-1-0'
   const d=JSON.parse(localStorage[k])
   Object.assign(d,{x,z,yaw,hero:'boy'})
   localStorage[k]=JSON.stringify(d)
  },[x,z,yaw])
  await click('play')
  await p.waitForSelector('#hud')
 }
 await click('profile');await click('heroes');await click('choose-boy');await click('heroTurn');await click('heroApply')
 if(await p.locator('#panel').isVisible())await key('Escape')
 assert.equal((await slot()).hero,'boy')
 await key('m');await snap('wide-atlas')
 for(const [width,height] of [[390,844],[844,390],[1024,600]]){
  await p.setViewportSize({width,height});await snap('wide-map'+width)
 }
 await p.setViewportSize({width:1280,height:720})
 const map=await p.locator('#atlas').boundingBox()
 await p.mouse.click(map.x+(140+86)*map.width/280,map.y+(140+71)*map.height/280)
 assert.equal((await slot()).x,86)
 for(const i of [9,8,7]){
  await go(i);await snap('meadow-'+i)
  await key('b');await click('tab-parts');await click('pick11');await click('place');await click('close')
  assert.equal((await slot()).items.length,10-i)
 }
 await p.reload();await click('play');assert.equal((await slot()).items.length,3)
 await key('h');assert(!(await p.locator('#hud').isVisible()));await key('h')
 await visit(-36,3,Math.PI/2);await snap('wide-bridge')
 await key('f');await key('h');await snap('wide-eye')
 await key('h');await p.reload();await click('play');assert.equal((await slot()).firstPerson,true)
 await key('f');assert.equal((await slot()).firstPerson,false)
 await visit(-47.6,-9,Math.PI/2);await save()
 assert((await slot()).x>=-49.61+4.3,'river bank collision')
 for(const z of [3,-75,73]){
  const x=-56+6*Math.cos((z-3)*Math.PI/72)+2.4*Math.cos((z-3)*Math.PI/36)
  await visit(x+5.8,z,Math.PI/2)
  await p.keyboard.down('Shift');await p.keyboard.down('w')
  await p.waitForTimeout(2550)
  await p.keyboard.up('w');await p.keyboard.up('Shift')
  await save()
  const next=await slot()
  assert(next.x<x-4.3,'Crossing '+z+' stopped at '+next.x)
 }
 await visit(47,33,-.14);await snap('wide-ridge')
 await visit(124,41,0);await p.keyboard.down('d');await p.waitForTimeout(1600);await p.keyboard.up('d');await save()
 const d=await slot();assert(d.x<=128&&d.x>127.5)
 await go(2);await key('e');assert.equal((await slot()).f,1)
 await key('m');await click('go0');await key('v');await p.fill('#words','by the tree');await key('Enter')
 await click('confirmBird');await click('seeBird')
 assert(Math.abs((await slot()).x+29.3)<.1)
 console.log('PASS: map labels, three building clearings, HUD, boy, river, all three bridges on foot, outer boundary and relocated landmarks')
}

