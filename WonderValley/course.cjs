const assert=require('node:assert/strict')
const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
;(async()=>{
 const {books,courseId,exercise}=await import('data:text/javascript;base64,'+require('node:fs').readFileSync('lessons.js').toString('base64'))
 let count=0
 for(const [book,b] of Object.entries(books))for(const [term,text] of Object.entries(b.terms)){
  for(let unit=0;unit<=text.split(' ').length;unit++){
   const course={book,term,unit}
   const length=unit?3:text.split(' ').length*3
   for(let step=0;step<length;step++){
    const question=exercise({course,practice:{[courseId(course)]:step}})
    assert(question.accept(question.line[3]),question.line[3])
    assert(!question.accept(''))
    if(unit)count++
   }
  }
 }
 console.log('PASS:',count,'unit examples and full-volume rotation')
 const source=require('esbuild').buildSync({entryPoints:['library.js'],bundle:true,format:'cjs',write:false}).outputFiles[0].text
 const m={exports:{}}
 new Function('module',source)(m)
 const api=m.exports,lib=require('./textbooks.json')
 assert.deepEqual(api.upgradeCourse({course:{book:'join',term:'3a',unit:2}}),{bookId:'b-join-in-2024-3a',unitId:'Unit 2'})
 assert.equal(api.upgradeCourse({course:{book:'join',term:'4a',unit:2}}).book,'join')
 const colors={course:{bookId:'b-join-in-2024-3a',unitId:'Unit 2'}}
 assert(!api.fieldMatch(colors,{id:'cache',exercise:{answer:w=>w==='right'}}))
 let units=0,checked=0
 for(const [bookId,book] of Object.entries(lib.books)){
  for(const [unitId,label] of book.units){
   const course={bookId,unitId},data={course}
   assert(api.selected(data))
   const list=api.pool(course)
   assert(list.length&&label.endsWith(list.length+' 词'))
   for(const role of ['benny','pippa','otto','finn','fairy','cache']){
    const q=api.exercise(data,role)
    assert(list.includes(q.word))
    assert(q.accept(q.line[3])&&!q.accept(''),JSON.stringify([bookId,unitId,q]))
    checked++
   }
   if(unitId)units++
  }
  const data={course:{bookId,unitId:''}}
  for(let i=0;i<book.words.length;i++){
   const q=api.exercise(data,'benny')
   assert(q.accept(q.line[3]),JSON.stringify([bookId,q]))
   api.markWord(data,q.word)
  }
  assert.equal(Object.keys(data.wordPractice[bookId]).length,book.words.length)
 }
 console.log('PASS library',lib.editions.length,Object.keys(lib.books).length,units,checked,'role and scene questions, all volume answers')
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 p.setDefaultTimeout(6000)
 const key=k=>p.keyboard.press(k),click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
 const snap=async n=>{await p.waitForTimeout(220);await p.screenshot({path:'../tmp/course-'+n+'.jpg',quality:93})}
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wonder-valley-1-'+(localStorage.getItem('wv-slot')||'0'))))
 try{
  await p.goto(process.env.URL||require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await click('course')
  await snap('picker')
  assert.equal(await p.locator('#edition option').count(),lib.editions.length)
  await p.selectOption('#edition',lib.books['b-938aa547388d'].edition)
  await p.selectOption('#term','b-938aa547388d')
  await p.selectOption('#unit','Unit 5')
  assert.match(await p.innerText('.sample'),/colourful world/i)
  await snap('pep')
  await p.selectOption('#edition',lib.books['b-join-in-2024-3a'].edition)
  assert.equal(await p.inputValue('#term'),'b-join-in-2024-3a')
  assert.equal(await p.inputValue('#unit'),'')
  await p.selectOption('#unit','Unit 2')
  await snap('colors')
  await click('saveCourse')
  const chosen={bookId:'b-join-in-2024-3a',unitId:'Unit 2'}
  assert.deepEqual((await state()).course,chosen)
  await p.reload();await click('course')
  assert.equal(await p.inputValue('#unit'),'Unit 2')
  await p.selectOption('#edition',lib.books['b-938aa547388d'].edition)
  await key('Escape');assert.deepEqual((await state()).course,chosen)
  await snap('menu')
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,720]]){
   await p.setViewportSize({width,height})
   assert(await p.locator('#welcome button').evaluateAll(all=>all.every(btn=>{const r=btn.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})))
   await click('course');await snap('layout-'+width)
   assert(await p.locator('.course .card').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   await click('close')
  }
  await click('play');await p.waitForSelector('#hud');await key('v');await click('lesson')
  assert.match(await p.innerText('.line'),/color/)
  await snap('question');await click('repeat')
  await p.fill('#words','table');await key('Enter')
  assert(!(await state()).practice)
  await click('hint');await click('hint');await snap('hint')
  await p.fill('#words','I like red.');await key('Enter')
  assert.equal((await state()).practice['b-join-in-2024-3a:Unit 2'],1)
  await click('lesson');assert.doesNotMatch(await p.innerText('.muted'),/红色/)
  await click('normalTalk');assert(await p.locator('#words').isVisible())
  await click('close');await key('m');await click('go6');await key('v');await click('lesson')
  assert.equal(await p.getAttribute('.exchange','data-person'),'finn')
  await p.keyboard.down('s');await p.waitForTimeout(1150);await p.keyboard.up('s')
  assert.equal(await p.locator('.exchange').count(),0)
  await click('profile');await click('title');await click('profile');await click('slot1')
  assert.equal(await p.innerText('#course'),'学习词库')
  await click('profile');await click('slot0')
  assert.deepEqual((await state()).course,chosen)
  await click('course');await p.selectOption('#edition',lib.books['b-938aa547388d'].edition)
  await click('saveCourse');assert.equal((await state()).log.length,1)
  assert.deepEqual(errors,[])
  console.log('PASS: linked selectors, responsive layouts, cancel, reload, slot isolation, hints, speech control, answers, returning to quests, NPC distance')
 }catch(e){await snap('failure');throw e}finally{await b.close()}
})()
