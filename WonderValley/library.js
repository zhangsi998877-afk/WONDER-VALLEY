import catalog from './textbooks.json'
import * as old from './lessons'
import {level,meetsLevel} from './speaking'

const {books,editions}=catalog
const defaults='b-join-in-2024-3a'
const poolByUnit=new Map()
function unitOf(c){
 return c&&Object.hasOwn(books,c.bookId)&&books[c.bookId].units.find(u=>u[0]===c.unitId)
}
export function selected(data){
 return unitOf(data.course)?data.course:old.selected(data)
}
const ruleFor=c=>level(c?.bookId?books[c.bookId].grade:Number(c?.term[0]))
export const speakingLevel=data=>ruleFor(selected(data))
export const courseId=c=>c.bookId?c.bookId+':'+c.unitId:old.courseId(c)
export const gradeName=c=>c.bookId?'一二三四五六'[books[c.bookId].grade-1]+'年级'+books[c.bookId].term+'册':old.gradeName(c.term)
export const unitName=c=>c.unitId||'全册'
export function describe(c){
 if(!c.bookId)return old.describe(c)
 const b=books[c.bookId]
 return b.edition.split('（主编')[0]+' · '+gradeName(c)+' · '+unitName(c)
}
export function pool(c){
 const id=courseId(c)
 if(!poolByUnit.has(id)){
  const b=books[c.bookId],indices=unitOf(c)[2]||b.words.map((_,i)=>i)
  poolByUnit.set(id,indices.map(i=>{
   const [text,meaning,example]=b.words[i]
   return {i,text,meaning,example,key:text.toLowerCase()}
  }))
 }
 return poolByUnit.get(id)
}
export function upgradeCourse(data){
 const c=selected(data)
 if(c?.bookId)return c
 // Use an exact edition/term/unit match only. Other saves retain the legacy exercises.
 if(c&&(['join','pep'].includes(c.book)||c.book==='classic'&&+c.term[0]>=5)){
  const id=Object.keys(books).find(k=>{
   const b=books[k]
   return b.edition.startsWith(c.book==='join'?'Join In':'人教版（PEP）')&&b.grade===+c.term[0]&&b.term===(c.term[1]==='a'?'上':'下')
  })
  const next={bookId:id,unitId:c.unit?'Unit '+c.unit:''}
  if(id&&unitOf(next))return next
 }
 return c
}
export function setupPicker(panel,data){
 const active=selected(data)
 const c=active?.bookId?active:{bookId:defaults,unitId:''}
 const [edition,book,unit]=panel.querySelectorAll('select')
 function options(el,items,chosen){
  el.replaceChildren(...items.map(([value,label])=>new Option(label,value)))
  if(items.some(([id])=>id===chosen))el.value=chosen
 }
 const read=()=>({bookId:book.value,unitId:unit.value})
 function preview(){
  const choice=read(),words=pool(choice)
  panel.querySelector('.sample b').textContent=unitOf(choice)[1]
  panel.querySelector('.sample span').textContent=words.slice(0,6).map(w=>w.text).join('  ·  ')+(words.length>6?' …':'')
  const rule=ruleFor(choice)
  panel.querySelector('.sample small').textContent=rule.label+'　'+['ball','a ball','I kicked a ball.'][rule.band]+'　·　本档已练 '+progressText(data,choice)
  panel.querySelector('[data-a=saveCourse]').disabled=!words.length
 }
 function fillUnits(){
  options(unit,books[book.value].units,book.value===c.bookId?c.unitId:'')
  preview()
 }
 function fillBooks(){
  const choices=Object.entries(books).filter(([,b])=>b.edition===edition.value)
  options(book,choices.map(([k,b])=>[k,b.title+' · '+b.count+' 词']),c.bookId)
  fillUnits()
 }
 options(edition,editions.map(e=>[e,e]),books[c.bookId].edition)
 edition.onchange=fillBooks;book.onchange=fillUnits;unit.onchange=preview
 panel.querySelector('.library-stats').textContent=editions.length+' 个版本　'+Object.keys(books).length+' 册　'+catalog.unique.toLocaleString('en-US')+' 个去重词条'
 fillBooks()
 edition.focus({preventScroll:true})
 return read
}

// Each card in a volume has one index even if it appears in several units.
function history(data,c){return data.wordPractice?.[c.bookId]||{}}
export function progressText(data,c){
 const counts=history(data,c),list=pool(c)
 return list.filter(w=>counts[w.key]>0).length+' / '+list.length+' 词'
}
export function markWord(data,w){
 const c=selected(data)
 data.wordPractice??={}
 const counts=data.wordPractice[c.bookId]??={}
 counts[w.key]=(counts[w.key]||0)+1
}
const nums='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ')
function normal(s){
 return (s.toLowerCase().match(/[a-z]+|[0-9]+/g)||[]).map(x=>nums[+x]||x).join(' ')
}
const plurals=new Set('pumpkin carrot fence apple book chair pencil kite pet flower rabbit carrot balloon tree dog cat bird cake star egg friend duck pear orange desk horse banana hand ear cow toy sister brother ball coin fish'.split(' '))
function includes(s,w){
 const input=' '+normal(s)+' ',key=normal(w.key)
 return input.includes(' '+key+' ')||plurals.has(key)&&input.includes(' '+key+'s ')
}
const palettes='red blue pink yellow green orange purple black white brown'
const food='apple pear peach banana strawberry cherry chocolate vanilla milk bread cake rice ice cream fruit juice carrot soup egg tomato potato fish chicken corn breakfast dinner lunch'
const pets='rabbit dog cat bird fish duck horse cow bear butterfly chicken animal pet'
const preferences={
 benny:'red blue tree wood house door window chair desk room bed book home family friend name hello '+palettes,
 pippa:food+' farm plant flower garden grow water seed',
 otto:'train station bus car bike road left right travel go walk town school morning afternoon time',
 finn:'clock time bell school music play run football jump ball sport friend name hello '+nums.join(' '),
 fairy:palettes+' star light sun moon sky happy sad wind water tree '+pets,
 flower:'flower garden grass plant sun leaf spring mum mother friend '+palettes,
 butterfly:'butterfly wing fly flower small big beautiful '+palettes,
 apple:'apple fruit sweet juice pie tree red '+food,pumpkin:'pumpkin soup pie orange farm autumn plant '+food,
 bell:'clock time morning evening afternoon day week school '+nums.join(' '),
 fish:'fish water river boat lake swim fast slow sea blue',
 rabbit:'rabbit carrot jump long ear small white '+pets,
 kite:'kite sky fly wind sunny cloud high up down left right '+palettes,
 sprout:'seed grow water green rain sun fruit leaf apple pear tree',
 goal:'football soccer ball kick foot play run sport team left right',
 sundae:'ice cream strawberry chocolate cup sweet cold '+food,
 robot:'robot jump dance spin hand left right fast slow happy body '+palettes,
 cache:'open box gold star key left right treasure '+palettes
}
const greetings={
 benny:['Help me finish my note.','帮我补全便签。'],pippa:['Can you finish my shopping list?','帮我补全采购便签。'],
 otto:['A word is missing from my ticket!','车票上缺了一个词。'],finn:['Help me read the town news.','帮我读完小镇消息。'],
 fairy:['Can you finish my magic spell?','帮我补全魔法咒语。'],
 flower:['Read the flower card.','读一读花束贺卡。'],butterfly:['What word is on the wing?','蝴蝶翅膀上藏了一个词。'],
 apple:['Read the picnic note.','读一读野餐便签。'],pumpkin:['Read the harvest card.','读一读丰收卡。'],
 bell:['What is the secret word for the bell?','说出钟楼的暗号。'],fish:['Read the message in the bottle.','读一读漂流瓶里的纸条。'],
 rabbit:['Read the note from the rabbit.','读一读小兔的便签。'],kite:['What word is on the kite?','风筝上写了哪个词？'],
 sprout:['Read the seed packet.','读一读种子袋上的词。'],goal:['What is our team password?','说出球队暗号。'],
 sundae:['Read the word on the coupon.','读出冰淇淋券上的词。'],robot:['What is the robot password?','说出机器人的启动口令。'],
 cache:['What is the secret word?','说出宝箱的秘密口令。']
}
function choose(data,c,context,list=pool(c)){
 const counts=history(data,c),order=(preferences[context]||'').split(' ')
 let best,score=Infinity
 for(const w of list){
  const rank=order.indexOf(w.key),value=(counts[w.key]||0)*1000+(rank<0?100:rank)
  if(value<score){best=w;score=value}
 }
 return best
}
// Don't turn “right = correct” into a direction clue, or an orange into paint.
function fits(w,context){
 const sense={
  left:/左/,right:/右/,bow:/鞠躬/,orange:/色/,star:/星星|^星$/,gold:/金/,
  light:context==='pumpkin'?/轻/:/光|灯/,watch:/看/,fast:/快/,cold:/冷/,
  spring:/春/,fly:/飞/,fish:/鱼/,ring:/响|鸣|敲/,top:/顶|上/,ball:/球/
 }
 return !sense[w.key]||sense[w.key].test(w.meaning)
}
function ask(w,context,band){
 const {key,text,meaning,example}=w
 const [en,zh]=greetings[context]
 const hint=text
 const sentence=example&&includes(example,w)?example:'The word is “'+text+'”.'
 const sample=(phrase,full)=>[text,phrase,full][band]
 if(fits(w,context)&&palettes.split(' ').includes(key)){
  const obj={benny:'door',otto:'train',pippa:'basket',fairy:'star',finn:'flag'}[context]
  if(obj)return [band?'What color should we paint the '+obj+'?':'What color?','用这个颜色回答：'+meaning,hint,sample((key==='orange'?'An ':'A ')+key+' '+obj+'.','Let’s paint it '+key+'.')]
 }
 if(context==='pippa'&&food.split(' ').includes(key)){
  const item=(/^(apple|pear|peach|banana|strawberry|cherry|carrot|egg|tomato|potato)$/.test(key)?(/^[aeiou]/.test(key)?'an ':'a '):'some ')+key
  return [band?'What would you like for our picnic?':'What would you like?','野餐时点一份「'+meaning+'」。',hint,sample(text+', please!','I would like '+item+'.')]
 }
 if(context==='otto'&&fits(w,context)&&['left','right'].includes(key))return [band?'Which way should I turn?':'Left or right?', '告诉我往'+meaning+'转。',hint,sample('Turn '+key+'.','You should turn '+key+'.')]
 if(context==='finn'&&nums.includes(key)){
  const stars=key+' '+(key==='one'?'star':'stars')
  return [band?'How many stars should I draw?':'How many stars?','让我画星星，数量是「'+meaning+'」。',hint,sample(stars+'.','Please draw '+stars+'.')]
 }
 if(['hello','hi'].includes(key))return ['Can you greet me?','用「'+meaning+'」打个招呼。',hint,sample(text+', my friend!',text+', how are you?')]
 if(!band)return [en,zh+' 提示词是「'+meaning+'」。',hint,text]
 const request=band===1?['Can you finish this phrase or sentence?','补全并说出整个短语或句子。']:['Can you use this word in a sentence?','用这个词说一句完整的话。']
 const fragment={book:'My book.',tree:'A tall tree.',house:'My house.',dog:'A little dog.',cat:'A small cat.',flower:'A pretty flower.',ball:'A ball.',friend:'My friend.',water:'Some water.',school:'My school.',family:'My family.',wind:'The wind.',happy:'Very happy.',sun:'The sun.',car:'A car.',foot:'My foot.'}
 return [request[0],request[1]+' 提示词是「'+meaning+'」。',hint,band===1&&Object.hasOwn(fragment,key)?fragment[key]:sentence]
}
export function exercise(data,context){
 const c=selected(data),rule=ruleFor(c)
 if(!c.bookId){
  const q=old.exercise(data),line=q.line.slice()
  if(rule.band===2){
   if(line[0].startsWith('How do you say'))line[1]='用提示词说一句完整的话。'
   if(line[3]==='Rice, please.')line[3]='I would like rice, please.'
   if(line[3]==='See you on Friday.')line[3]='I will see you on Friday.'
  }
  return {...q,line,matches:q.accept,accept:raw=>q.accept(raw)&&meetsLevel(rule,raw,line[3])}
 }
 const w=choose(data,c,context),line=ask(w,context,rule.band)
 const gap=line[3].replace(new RegExp('\\b'+w.text.replace(/['’]/g,"['’]")+'\\b','gi'),'______')
 return {word:w,line,topic:w.text,unit:unitName(c),gap:gap.includes('______')&&gap!=='______'?gap:w.text[0]+' …',
  matches:raw=>includes(raw,w),accept:raw=>includes(raw,w)&&meetsLevel(rule,raw,line[3])}
}
// Keep the original scene's allowed choices, animation and consequences.
// Matched answers also earn credit in the active textbook.
export function fieldMatch(data,outing){
 const c=selected(data)
 if(!c?.bookId)return
 const words=pool(c).filter(w=>fits(w,outing.id)&&outing.exercise.answer(w.key))
 if(!words.length)return
 const target=choose(data,c,outing.id,words)
 return {target,match(raw){return words.find(w=>includes(raw,w))}}
}

export function dialogueMatch(data,question){
 const c=selected(data)
 if(!c?.bookId||!question)return
 const targets=pool(c).filter(w=>fits(w)&&includes(question[2],w))
 if(!targets.length)return
 return {target:targets.find(w=>includes(question[3],w))||targets[0],match:raw=>targets.find(w=>includes(raw,w))}
}
