import {carnival,keys,sides} from './carnival'
// Each pair is a replayable two-turn scene. A slash separates alternatives,
// a vertical bar separates equivalent answers. No automatic credit for hints.
export const outings={
 flower:{title:'采花送礼',site:7,place:'南风草原',reward:'春日花篮',finish:'What a lovely bouquet!',thanks:'花束扎好啦！谢谢你和我一起采花。',questions:[
  ['Which flower would you like?','想采哪一种花？红色、粉色还是黄色？','red/pink/yellow',"I'd like a pink flower."],
  ['Who is it for?','这束花想送给谁？','mom|mum|mommy|mummy|mother/dad|daddy|father/friend|friends/you/me|myself/grandma|grandmother/grandpa|grandfather/sister/brother/teacher', "It's for my mom.",'mom / dad / friend / you'],
  ['How many flowers shall we pick?','采一朵、两朵还是三朵？','one|a single/two/three',"Let's pick three flowers."],
  ['Which ribbon do you like?','花篮上系什么颜色的丝带？','blue/red/yellow/pink','I like the blue ribbon.'],
  ['Can you name this white flower?','白色花瓣、金黄花心，这是什么花？','daisy|daisies',"It's a daisy."],
  ['What do flowers need to grow?','说一种花生长需要的东西。','water|rain|sun|sunshine|sunlight|light|soil|air','Flowers need water.','water / sunlight / soil']
 ]},
 butterfly:{title:'追蝴蝶',site:9,place:'晴岚高地',reward:'蓝蝶印记',finish:'Look at them fly!',thanks:'看，蝴蝶带着伙伴一起飞起来了！',questions:[
  ['What color are its wings?','仔细看看，翅膀主要是什么颜色？','blue|turquoise|teal',"Its wings are blue."],
  ['Can it fly or swim?','它会飞还是会游泳？','fly|flies|flying','It can fly.'],
  ['How many butterflies can you see?','数一数，你追上了几只蝴蝶？','two|a pair','I can see two butterflies.'],
  ['Where should they land?','让它们停在花朵还是叶子上？','flower|flowers|daisy|daisies/leaf|leaves','On a flower, please.'],
  ['Is the butterfly big or small?','和花比一比，这只蝴蝶是大还是小？','small|tiny|little/big|large|huge',"It's small."],
  ['How should we move?','怎样靠近蝴蝶才不会吓到它？','slow|slowly|gently|quietly|carefully|softly','We should walk slowly.','slowly / quietly']
 ]},
 apple:{title:'摘苹果',site:1,place:'苹果树',reward:'苹果野餐',finish:'Time for a picnic!',thanks:'带上苹果，一起去野餐吧！',questions:[
  ['What color is this apple?','看看刚摘下来的苹果，它是什么颜色？','red',"It's red."],
  ['How does it taste?','尝一口，是甜的还是酸的？','sweet/sour|tart/juicy|delicious|good|yummy','It tastes sweet.'],
  ['Would you like juice or pie?','想做苹果汁还是苹果派？','juice/pie',"I'd like some juice."],
  ['Who will you share it with?','你想和谁一起分享？','friend|friends/family|parents/mom|mum|mother/dad|father/sister/brother/you','With my friends.','friends / family / you'],
  ['Where do apples grow?','苹果长在哪里？','tree|trees','Apples grow on trees.'],
  ['What should we do before we eat?','吃之前，苹果和双手都要怎样处理？','wash|washing|clean|rinse','We should wash them.']
 ]},
 pumpkin:{title:'收南瓜',site:3,place:'风车农场',reward:'南瓜厨房',finish:'That smells delicious!',thanks:'闻，好香的南瓜！',questions:[
  ['What color is this pumpkin?','你收的南瓜是什么颜色？','orange',"It's orange."],
  ['Is it heavy or light?','抱一抱，感觉重还是轻？','heavy/light',"It's heavy."],
  ['Shall we make soup or pie?','一起做南瓜汤还是南瓜派？','soup/pie',"Let's make soup."],
  ['What do we need to eat it?','用什么餐具吃刚才选的食物？','spoon|spoons/fork|forks','We need a spoon.'],
  ['Which season is pumpkin season?','通常在哪个季节收南瓜？','autumn|fall','In autumn.','autumn / fall'],
  ['What can we plant next?','接下来种胡萝卜、玉米还是南瓜？','carrot|carrots/corn|maize/pumpkin|pumpkins',"Let's plant carrots."]
 ]},
 bell:{title:'钟楼报时',site:6,place:'小镇广场',reward:'报时小钟',finish:'Listen to the bell!',thanks:'听，钟声传遍了整个广场！',questions:[
  ['What can you see on the tower?','塔上有一个圆圆的、会显示时间的东西。','clock|clocks','I can see a clock.'],
  ['What sound does a bell make?','用英语模仿小钟的声音吧。','ding|dong|ring|rings|ringing|chime|bong','Ding dong!','ding dong / ring'],
  ['What time is it on the clock?','长针指向十二，短针指向三。','three',"It's three o'clock."],
  ['Time for breakfast or dinner?','如果是早上，你会吃早饭还是晚饭？','breakfast','Time for breakfast.'],
  ['Where is the clock?','它在塔上，还是在树上？','tower|building',"It's on the tower."],
  ['How many times shall we ring the bell?','让钟响一声、两声还是三声？','one|once/two|twice/three','Ring it twice.']
 ]},
 fish:{title:'溪边钓鱼',place:'弯月河滩',reward:'金鳞小鱼',finish:'Back into the river!',thanks:'把小金鱼送回溪流啦！',questions:[
  ["What did you catch?","你钓到了什么？","fish|a fish|goldfish","I caught a fish."],
  ["What color is the fish?","鱼鳞闪着什么颜色的光？","gold|golden|yellow|orange","It's golden.","gold / yellow / orange"],
  ["Where do fish live?","鱼生活在哪里？","water|river|stream|lake|sea|ocean|pond","Fish live in water.","water / river"],
  ["Does it swim fast or slowly?","想看它游得快一点还是慢一点？","fast|quickly/slowly|slow","It swims fast."],
  ["What helps a fish swim?","说一种帮助鱼游动的身体部位。","tail|tails|fin|fins","It uses its fins.","tail / fins"],
  ["Where should we set it free?","把它放回哪里？","river|water|stream|creek","Back in the river.","river / water"]
 ]},
 rabbit:{title:'喂小兔',place:'苜蓿坡',reward:'兔爪印',finish:'Look at that happy bunny!',thanks:'小兔喜欢和你一起玩！',questions:[
  ["What would you like to feed the rabbit?","你想喂胡萝卜还是生菜？","carrot|carrots/lettuce|greens","A carrot, please."],
  ["How many friends should we invite?","再叫一只还是两只小兔来分享？","one|a single/two","Let's invite two friends."],
  ["Are its ears long or short?","它的耳朵是长的还是短的？","long","It has long ears."],
  ["How does a rabbit move?","兔子怎样向前走？","hop|hops|hopping|jump|jumps|jumping|bounce|bounces","It hops.","hop / jump"],
  ["What shall we call this rabbit?","叫它小雪球还是小可可？","snowball|snow ball|snow/cocoa|coco|chocolate","Let's call it Snowball."],
  ["Where should it sleep?","它应该睡在草地上还是小窝里？","grass|meadow|lawn/bed|basket|home|nest|burrow|hutch","In a basket.","grass / basket"]
 ]},
 kite:{title:'放风筝',place:'风筝岭',reward:'彩带风筝',finish:'Up in the sky!',thanks:'快看，风筝飞上天啦！',questions:[
  ["What shape is the kite?","风筝像哪种形状？","diamond|kite|rhombus","It's a diamond."],
  ["What color should its tail be?","给风筝选一条蓝色、红色或黄色的尾巴。","blue/red/yellow","A red tail, please."],
  ["What makes a kite fly?","什么使风筝飞起来？","wind|breeze|air","The wind."],
  ["Higher or lower?","让风筝飞高一点，还是低一点？","higher|high|up/lower|low|down","Higher, please."],
  ["Which way should it turn?","让风筝向左转还是向右转？","left/right","Turn left."],
  ["What else can fly?","再说一种会飞的东西吧。","bird|birds|butterfly|butterflies|bee|bees|plane|planes|airplane|airplanes|eagle|bat|helicopter|dragonfly|balloon","Birds can fly.","bird / butterfly / plane"]
 ]},
 sprout:{title:'种果树',place:'风车果园',reward:'丰收果篮',finish:'Our tree is growing!',thanks:'你的果树长大啦！',questions:[
  ["What fruit shall we grow?","你想种苹果还是梨？","apple|apples/pear|pears","Let's grow apples."],
  ["How many would you like?","想摘一个、两个还是三个？","one/two/three","I'd like three."],
  ["What do we put in the ground?","什么埋进土里会发芽？","seed|seeds","We plant a seed."],
  ["What should we give the seed?","除了阳光，再给种子浇点什么？","water|rain","Give it water."],
  ["What color are the leaves?","叶子是什么颜色的？","green","The leaves are green."],
  ["Which fruit should we pick?","这次摘苹果还是梨？","apple|apples/pear|pears","A pear, please."]
 ]},
 goal:{title:'足球射门',place:'南风球场',reward:'金靴徽章',finish:'What a great goal!',thanks:'好球！这一球进得真漂亮。',questions:[
  ["What did you just kick?","刚才你踢的是什么？","ball|football|soccer","I kicked a ball.","ball / football"],
  ["Which foot did you use?","你习惯用左脚还是右脚踢球？","left/right","My right foot."],
  ["Which way did the ball go?","看球停在哪里，说左边、中间或右边。","left/center|centre|middle/right","It went left."],
  ["Where should we aim next?","下一球瞄准哪个方向？","left/center|centre|middle/right","Aim for the right."],
  ["Who guards the goal?","谁负责守住球门？","goalkeeper|goal keeper|keeper|goalie","The goalkeeper.","goalkeeper / goalie"],
  ["What should we say to our team?","用英语给队友加油或庆祝吧。","go|team|great|nice|well|job|good|yay|hooray|bravo|win|won|yes|cheer","Great job, team!","Go, team! / Well done!"]
 ]},
 ...carnival
}
export const outingRound=(data,id)=>(data.outings?.[id]?.count||0)%3
export function fieldExercise(id,round,step,first,direction,rule){
 const q=outings[id].questions[round*2+step].slice()
 if(id==='pumpkin'&&round===1&&step){
  const tool=first==='pie'?'fork':'spoon'
  q[2]=tool+'|'+tool+'s';q[3]='We need a '+tool+'.'
 }
 if(id==='goal'&&round===1&&!step&&direction){
  q[2]=direction==='center'?'center|centre|middle':direction
  q[3]=direction==='center'?'It went down the middle.':'It went '+direction+'.'
 }
 let expected
 if(id==='cache'&&round===0&&step){
  expected=keys[sides.indexOf(first)]
  q[3]='We need a '+expected+' key.'
 }
 if(id==='cache'&&round===1&&!step){
  expected=direction
  q[3]=direction==='center'?'In the middle.':'On the '+direction+'.'
 }
 const groups=q[2].split('/').map(s=>s.split('|'))
 const hint=expected||q[4]||groups.map(g=>g[0]).join(' / ')
 // Resolve a few common recognition homophones only in the matching prompt,
 // before showing the transcript for the player's explicit confirmation.
 const choices=groups.map(g=>g[0])
 function heard(text){
  if(choices.includes('ice cream'))text=text.replace(/\bi scream\b/,'ice cream')
  if(choices.includes('bow'))text=text.replace(/\bbough\b/,'bow')
  if(choices.includes('right'))text=text.replace(/\bwrite\b/g,'right')
  if(choices.includes('pear'))text=text.replace(/\bpairs?\b/g,'pear')
  if(choices.includes('red'))text=text.replace(/\bread\b/g,'red')
  if(choices.includes('blue'))text=text.replace(/\bblew\b/g,'blue')
  if(choices.includes('flower'))text=text.replace(/\bflour\b/g,'flower')
  if(choices.includes('two'))text=text.replace(/^(to|too)(?= (flowers|butterflies|times|scoops|coins|gems|stars|please)$|$)/,'two')
  if(choices.includes('one'))text=text.replace(/^won\b/,'one')
  return text
 }
 return {line:[q[0],q[1],hint,q[3]],heard,answer(raw){
  const words=(raw.toLowerCase().match(/[a-z]+|[0-9]+/g)||[]).map(x=>({1:'one',2:'two',3:'three'})[x]||x)
  const phrase=' '+words.join(' ')+' '
  const hits=groups.filter(g=>g.some(word=>phrase.includes(' '+word+' ')))
  if(hits.length!==1||expected&&hits[0][0]!==expected)return ''
  if(/\b(no|not|never|cannot|[a-z]+n t|dont|cant)\b/.test(phrase))return ''
  if(id==='sundae'&&round===2&&!step){
   if((!rule||rule.band===2)&&!/\b(?:(?:may|can|could) i (?:please )?(?:have|get|order)|i (?:would like|d like|want|will have|ll have)) (?:[a-z]+ )*ice ?cream\b/.test(phrase))return ''
   const flavors=['strawberry','vanilla','chocolate'].filter(f=>words.includes(f))
   if(flavors.length>1)return ''
   return flavors[0]||'ice cream'
  }
  return hits[0][0]
 }}
}
export function fieldJournal(data){
 const list=Object.entries(outings)
 const total=list.reduce((n,[k])=>n+Math.min(3,data.outings?.[k]?.count||0),0)
 return '<details class="field-book"><summary>探索口语　'+total+' / '+(list.length*3)+' 组</summary>'+list.map(([id,v])=>{
  const n=data.outings?.[id]?.count||0
  return '<div class="field-entry"><b>'+v.title+'</b><small>'+v.place+(n?' · '+v.reward:'')+'</small><strong>'+Math.min(3,n)+' / 3</strong></div>'
 }).join('')+'</details>'
}
