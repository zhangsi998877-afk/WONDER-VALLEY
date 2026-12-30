module.exports=async(p,snap)=>{
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:4800})
 for(let i of [2,3,4,5,6]){await p.keyboard.press('m');await click('go'+i);await snap('way'+i)}
 await p.setViewportSize({width:1024,height:600});await p.keyboard.press('m');await click('go0');await snap('laptop')
 await p.setViewportSize({width:844,height:390});await snap('touch');await p.keyboard.press('v');await snap('tchat');await click('close')
 await p.setViewportSize({width:390,height:844});await snap('mobile');await p.keyboard.press('b');await snap('mobileEdit')
}
