const assert=require('node:assert/strict')
const {books}=require('./textbooks.json')
const build=require('esbuild').buildSync({stdin:{contents:"export * from './library'; export * from './speaking'; export * from './outings';export * as old from './lessons'",resolveDir:__dirname},bundle:true,format:'cjs',write:false})
const mod={exports:{}}
new Function('module',build.outputFiles[0].text)(mod)
const {level,meetsLevel,gradedLine,fieldExercise,outings,exercise,old,speakingLevel,answerFrame}=mod.exports
let checked=0
for(const [bookId,b] of Object.entries(books))assert.equal(speakingLevel({course:{bookId,unitId:''}}).grade,b.grade)
assert.equal(speakingLevel({}),null)
for(let g=1;g<=6;g++){
 const rule=level(g)
 for(const [sample,min] of [['ball',0],['a ball',1],['my right foot',1],['red please',1],['I kicked a ball',2],["I'd like a ball.",2],['It is red.',2],['Turn right.',2],['It can fly.',2],['Flowers need water.',2],['I like blue.',2],['ball ball',0]]){
  assert.equal(meetsLevel(rule,sample),rule.band<=min,g+' '+sample)
 }
 for(const id of Object.keys(outings))for(let round=0;round<3;round++)for(let step=0;step<2;step++){
  for(const direction of ['left','center','right']){
   const first=id==='pumpkin'?(direction==='left'?'pie':'soup'):direction
   const q=fieldExercise(id,round,step,first,direction,rule)
   const line=gradedLine(rule,q.line,'nature','fairy',{id,round,step})
   assert(q.answer(line[3])&&meetsLevel(rule,line[3],line[3]),JSON.stringify({g,id,round,step,line,direction}))
   if(id==='goal'&&!round&&!step){
    assert.equal(line[3],['ball','A ball.','I kicked a ball.'][rule.band])
    assert.equal(answerFrame(line),['','A ___.','I kicked a ___.'][rule.band])
   }
   if(g===5)assert(meetsLevel(rule,line[3]),line[3])
   checked++
  }
 }
}
for(const [book,b] of Object.entries(old.books))for(const [term,text] of Object.entries(b.terms)){
 for(let unit=1;unit<=text.split(' ').length;unit++)for(let step=0;step<3;step++){
  const course={book,term,unit},q=exercise({course,practice:{[old.courseId(course)]:step}},'benny')
  assert(q.accept(q.line[3]),q.line[3])
 }
}
console.log('PASS',checked,'graded field samples including dynamic choices, legacy answers, volume metadata, answer forms')
module.exports=async(p,snap)=>{
 const key=k=>p.keyboard.press(k),click=a=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:8000})
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['wonder-valley-1-0']))
 const say=async text=>{await p.fill('#words',text);await key('Enter')}
 const text=s=>p.locator(s).innerText()
 try{
 for(const g of [1,3,5]){
  if(g!==1){
   await p.goto('about:blank')
   await p.goto(process.env.URL||require('url').pathToFileURL(process.cwd()+'/index.html').href)
   await p.evaluate(()=>localStorage.removeItem('wonder-valley-1-0'))
   await p.reload();await p.click('#play');await p.waitForSelector('#hud')
  }
  const [bookId,b]=Object.entries(books).find(([,b])=>b.grade===g&&b.words.some(w=>w[0]==='red'))
  await key('Escape');await click('course')
  await p.selectOption('#edition',b.edition);await p.selectOption('#term',bookId);await p.selectOption('#unit','')
  assert((await text('.sample small')).includes(level(g).label))
  await click('saveCourse')
  await key('m');await click('go0');await key('v')
  assert.equal(await text('.speaking-goal b'),level(g).label)
  await click('lesson')
  const before=await state()
  if(g>1){
   await say('red')
   assert((await text('.feedback')).length)
   if(g===5)await say('a red door')
   assert.deepEqual((await state()).practice,before.practice)
   assert.deepEqual((await state()).wordPractice,before.wordPractice)
   await click('hint')
  }else{await click('hint');await click('hint')}
  const model=await text('.guide span')
  assert.equal(model,['red','A red door.','Let’s paint it red.'][(g-1)/2])
  await say(model)
  assert.equal((await state()).wordPractice[bookId].red,1)
  await click('close')
  await key('m');await click('go6');await key('v')
  if(g>1){
   await say('flower')
   assert.match(await text('.feedback'),/短语|完整/)
  }
  await say(g===1?'flower':g===3?'a flower':'I want a flower.')
  assert.match(await text('.speaking-goal span'),g===1?/red/:/___/)
  await click('hint');await click('hint')
  await snap('grade-'+g)
  if(g===5){
   const log=(await state()).log
   await say('red please')
   assert.deepEqual((await state()).log,log)
   assert.equal((await state()).wordPractice[bookId].red,1)
  }
  await say(g===1?'red':g===3?'red please':'I like red.')
  assert.equal((await state()).wordPractice[bookId].red,2)
  await click('close')
  await key('m');await click('trailMap');await click('trail-flower');await key('e')
  await p.locator('.exchange').waitFor()
  const log=(await state()).log
  if(g>1){
   await say(g===3?'red':'a red flower')
   assert.deepEqual((await state()).log,log)
   assert.equal((await state()).wordPractice[bookId].red,2)
  }
  await say(g===1?'red':g===3?'a red flower':"I'd like a red flower.")
  await say(g===1?'mom':g===3?'my mom':"It's for my mom.")
  assert.equal((await state()).outings.flower.color,'red')
  assert.equal((await state()).wordPractice[bookId].red,3)
  await click('close')
  console.log('PASS grade',g,'textbook, Finn and flower progress')
 }
 for(const g of [2,4,6]){
  const [bookId,b]=Object.entries(books).find(([,b])=>b.grade===g)
  await key('Escape');await click('course')
  await p.selectOption('#edition',b.edition);await p.selectOption('#term',bookId);await p.selectOption('#unit','')
  await click('saveCourse')
  await key('m');await click('go6');await key('v')
  assert.equal(await text('.speaking-goal b'),level(g).label)
  assert.equal(await p.locator('.speaking-goal span').count(),0)
  await say(g===2?'flower':g===4?'a flower':'Please paint a flower.')
  if(g===6&&process.env.WAV){
   const before=await state()
   await click('mic');await click('micAllow');await click('mic')
   await p.getByText(/正在听英语/).waitFor()
   await p.waitForTimeout(2200);await click('mic')
   await p.locator('[data-a="sendVoice"]').waitFor({timeout:22000})
   assert.match(await text('.heard'),/red/)
   await click('sendVoice')
   assert.match(await text('.feedback'),/完整/)
   assert.deepEqual((await state()).log,before.log)
   console.log('PASS confirmed voice short answer rejected')
  }
  await say(g===2?'red':g===4?'red please':'I like red.')
  assert.match(await text('.line'),/lovely/)
  await click('close')
  console.log('PASS grade',g,'independent turn')
 }
 }catch(e){console.log((await text('body')).slice(-520));await snap('grade-error');throw e}
}
