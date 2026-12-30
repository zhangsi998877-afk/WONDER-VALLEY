module.exports=async(p,snap)=>{
 const assert=require('node:assert/strict')
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wonder-valley-1-'+localStorage.getItem('wv-slot'))))
 await p.keyboard.press('m');await p.click('[data-a=go7]');await p.keyboard.press('f')
 assert((await state()).firstPerson);await snap('hands-rest')
 for(const [w,h] of [[1280,720],[390,844],[844,390]]){
  await p.setViewportSize({width:w,height:h})
  const before=(await state()).z
  await p.keyboard.down('w')
  for(let i=0;i<3;i++)await p.screenshot({path:'../tmp/walk-'+w+'-'+i+'.jpg',quality:90})
  await p.keyboard.down('Shift');await snap('run-'+w)
  await p.keyboard.up('Shift');await p.keyboard.up('w');await p.keyboard.press('f');assert((await state()).z<before);await p.keyboard.press('f')
 }
 await p.setViewportSize({width:1280,height:720})
 await p.keyboard.press('f');assert(!(await state()).firstPerson)
 await p.click('[data-a=profile]:visible');await p.click('[data-a=title]:visible')
 await p.click('#pick-hero');await p.click('[data-a=choose-boy]');await p.click('[data-a=heroApply]')
 await p.click('#play');await p.waitForSelector('#hud')
 await p.keyboard.press('f');await p.keyboard.down('w');await snap('hands-boy');await p.keyboard.up('w')
 await p.keyboard.press('b');await snap('hands-build');await p.keyboard.press('Escape')
 console.log('PASS: first-person switching, walking, sprint, both heroes, build mode, three viewport sizes')
}
