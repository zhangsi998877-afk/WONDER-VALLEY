// The vocabulary source decides what counts as a match. This module decides
// how to ask for it and whether the learner has expanded the answer enough.
export function level(grade){
 if(!grade)return null
 const band=grade<=2?0:grade<=4?1:2
 return {grade,band,label:'一二三四五六'[grade-1]+'年级 · '+['说单词','说短语或句子','说完整句'][band]}
}

function tokens(text){
 return text.toLowerCase().replace(/[’']/g,"'").replace(/\b(it|he|she|that|there|what|where)'s\b/g,'$1 is')
  .replace(/^its (?=a |an |the |on |in |[a-z]+[.!?]?$)/,'it is ')
  .replace(/\bi'?m\b/g,'i am').replace(/\b(i|we|they|you)'?d like\b/g,'$1 would like')
  .replace(/'re\b/g,' are').replace(/'ll\b/g,' will').replace(/'ve\b/g,' have')
  .replace(/\blet'?s\b/g,'let us').match(/[a-z]+(?:'[a-z]+)?|[0-9]+/g)||[]
}
const verbs=new Set(('like love want need prefer choose pick see saw hear heard say said know think feel felt find found get got '+
 'go goes went come came use used play played kick kicked catch caught make made eat ate drink grow grew plant planted '+
 'put give gave live swim swam fly flew jump hop spin dance clap wave walk run ran ride read write draw drew paint painted '+
 'share turn aim open take took look taste sound ring call guard wear sit stand sleep visit help learn spell show sing '+
 'build wash win won watch do does did order bring work move land draw feed thank enjoy travel start try buy cost '+
 'wish blow blew pass hit score keep dress study bake water finish climb carry bring put call name order shine rain snow').split(' '))
const commands=/^(?:please )?(?:let us|come|visit|sit|put|place|pick|turn|go|give|make|take|open|choose|draw|paint|plant|add|ring|aim|do|wave|dance|spin|jump|clap|bow|walk|feed|call|fly|read|use|bring|move|carve|wash|look|tell|show|pass|help|play|stop|try|keep) .+/
const incomplete=/\b(a|an|the|my|your|our|to|for|with|at|on|in|and|or|because|is|am|are|was|were|would|should|will|i|we|they|he|she)$/
function sentence(words){
 const s=words.join(' ').replace(/^(yes|no|sure|okay|please) /,'')
 if(/^(i|we) (can|cannot|can't|can not|can t|do|don't|do not)$/.test(s))return true
 if(incomplete.test(s))return false
 if(commands.test(s)||/^thank you\b/.test(s))return true
 if(/^(can|could|may|will|would|should|do|does|did) (i|you|we|he|she|they|it) \w+/.test(s))return true
 const parts=s.split(' ')
 const startsPhrase=/^(a|an|the|my|our|your|his|her|its|their|some|any|in|with|at|for|by|on|to)$/.test(parts[0])
 if(startsPhrase&&parts.length<3)return false
 for(let i=1;i<parts.length;i++){
  const v=parts[i],more=i+1<parts.length
  if(startsPhrase&&i===1)continue
  if(more&&/^(is|am|are|was|were|has|have|had)$/.test(v))return true
  if(more&&/^(can|could|will|would|must|should|may|might)$/.test(v)&&(i+2<parts.length||verbs.has(parts[i+1])))return true
  if(verbs.has(v)||v.endsWith('s')&&verbs.has(v.slice(0,-1))||v.endsWith('ed')&&(verbs.has(v.slice(0,-2))||verbs.has(v.slice(0,-1)))){
   if(more||/^(fly|flies|swims?|hops?|jumps?|run|runs|dances?|spins?|ring|rings|won|win|wins|go|goes|blows?|walks?|play|played)$/.test(v))return true
  }
 }
 return false
}
export function meetsLevel(rule,raw,sample){
 if(!rule?.band)return true
 const words=tokens(raw)
 if(new Set(words).size<2)return false
 // The curated book also contains uncommon verbs and questions.
 if(sample&&words.join(' ')===tokens(sample).join(' '))return true
 if(rule.band===1){
  if(incomplete.test(words.join(' ')))return false
  if(words.length===2&&/^(i|we|they|he|she|it)$/.test(words[0]))return sentence(words)
  return true
 }
 return sentence(words)
}

// Short prompt, word, phrase, and optional replacement for a fragment in
// the original dialogue. Always derive dynamic answers from the live round.
const town={
 bird:'Tree or fence?|tree|By the tree.|Put it by the tree.',
 reading:'What can we read?|book|A book.|I want to read a book.',
 window:'Left or right?|left|The left window.|Put it by the left window.',
 invite:'Can I visit?|come|Come over!',
 seat:'Where can I sit?|chair|The left chair.|Sit on the left chair.',
 light:'Blue or gold?|blue|The blue light.|I like the blue light.',
 goal:'Which room?|garden|A garden.|Let’s make a garden.',
 chat:'What shall we do?|read|Read together.',
 plant:'Carrots or pumpkins?|carrots|Some carrots.|Let’s plant carrots.',
 carrots:'Can you water them?|yes|Yes, I can.|Yes, I can water them.',
 pumpkins:'Can you water them?|yes|Yes, I can.|Yes, I can water them.',
 trip:'Farm or forest?|farm|To the farm.|I want to go to the farm.',
 farm:'How many tickets?|two|Two tickets.|I need two tickets.',
 forest:'How many tickets?|two|Two tickets.|I need two tickets.',
 paint:'Bird or flower?|flower|A flower.|Please paint a flower.',
 birdArt:'Blue or red?|red|Red, please.|I like red.',
 flowerArt:'Blue or red?|red|Red, please.|I like red.',
 benny:'Leaf or star?|leaf|A leaf.|Carve a leaf beside the bear.',
 pippa:'Pink or blue?|pink|A pink ribbon.|Wear a pink ribbon.',
 otto:'Red or yellow?|yellow|A yellow flag.|It should be yellow.',
 finn:'Rainbow or fire?|rainbow|A rainbow.',
 fairy:'Sun or Moon?|Moon|Call it Moon.'
}
const field={
 flower:['Which color?|pink|A pink flower.','For whom?|mom|My mom.','How many?|three|Three flowers.','Which color?|blue|The blue ribbon.','What flower is it?|daisy|A daisy.','What do flowers need?|water|Some water.'],
 butterfly:['What color?|blue|Blue wings.','Fly or swim?|fly|It can fly.','How many?|two|Two butterflies.','Where can they land?|flower|On a flower.|They can land on a flower.','Big or small?|small|Very small.','How should we move?|slowly|Very slowly.'],
 apple:['What color?|red|A red apple.','Sweet or sour?|sweet|Very sweet.','Juice or pie?|juice|Some juice.','Who can have some?|friends|My friends.|I will share it with my friends.','Where do apples grow?|trees|On trees.','What should we do?|wash|Wash them.'],
 pumpkin:['What color?|orange|An orange pumpkin.','Heavy or light?|heavy|Very heavy.','Soup or pie?|soup|Some soup.','What do we need?|spoon|A spoon.','Which season?|autumn|In autumn.|We pick pumpkins in autumn.','What shall we plant?|carrots|Some carrots.'],
 bell:['What do you see?|clock|A clock.','What sound?|ding|Ding dong!|The bell goes ding dong.','What time is it?|three|Three o’clock.','Breakfast or dinner?|breakfast|Time for breakfast.|It’s time for breakfast.','Where is it?|tower|On the tower.','How many times?|twice|Twice, please.'],
 fish:['What did you catch?|fish|A fish.','What color?|gold|Golden scales.','Where do fish live?|water|In water.','Fast or slow?|fast|Very fast.','What helps it swim?|fins|Its fins.','Where should it go?|river|In the river.|Put it back in the river.'],
 rabbit:['Carrot or lettuce?|carrot|A carrot.|Let’s give it a carrot.','How many friends?|two|Two friends.','Long or short?|long|Long ears.','How does it move?|hop|It hops.','Snowball or Cocoa?|Snowball|Call it Snowball.','Where can it sleep?|basket|In a basket.|It can sleep in a basket.'],
 kite:['What shape?|diamond|A diamond.','What color?|red|A red tail.|I want a red tail.','What makes it fly?|wind|The wind.|The wind makes it fly.','Higher or lower?|higher|Higher, please.|Let’s fly it higher.','Left or right?|left|Turn left.','What can fly?|bird|A bird.'],
 sprout:['Apples or pears?|apples|Some apples.','How many?|three|Three, please.','What do we plant?|seed|A seed.','What does it need?|water|Some water.','What color?|green|Green leaves.','Which fruit?|pear|A pear.|Let’s pick a pear.'],
 goal:['What did you kick?|ball|A ball.','Which foot?|right|My right foot.|I used my right foot.','Which way?|left|To the left.','Where should we aim?|right|To the right.','Who guards the goal?|goalkeeper|The goalkeeper.|The goalkeeper guards the goal.','Cheer for the team!|Go|Go, team!|We can win!'],
 sundae:['Which flavor?|strawberry|Strawberry ice cream.','How many scoops?|two|Two scoops.|I would like two scoops.','Cup or cone?|cone|A cone.|I want a cone.','What goes on top?|cherry|A cherry.','What would you like?|ice cream|Ice cream, please.','What do you say?|Thanks|Thank you!'],
 robot:['Jump or spin?|spin|Spin, please!|The robot should spin.','How many times?|twice|Twice, please!','Which hand?|right|Right hand.','Clap or bow?|bow|Take a bow!','What color?|blue|Blue lights.','Fast or slow?|fast|Very fast.'],
 cache:['Which chest?|middle|The middle one.','What color?|blue|A blue key.','Where is the star?|left|On the left.','Magic words?|Open, please!|Open it, please!','What do you want?|gem|A gem.','How many?|three|Three, please.']
}
export function gradedLine(rule,line,task,partner,outing){
 if(!rule||!line)return line
 const scene=task==='nature'
 const index=scene?outing.round*2+outing.step:0
 const id=scene?outing.id:task==='taleAsk'?partner:task
 const entry=scene?field[id][index]:town[id]
 if(!entry)return line
 const [en,zh,hint,model]=line
 let [simple,word,phrase,full=model]=entry.split('|')
 if(scene){
  const color=outing.link?.target.key
  if(['red','blue','yellow','pink'].includes(color)&&['red','blue','yellow','pink'].includes(word)){
   const replace=s=>s.replace(new RegExp('\\b'+word+'\\b','i'),color)
   phrase=replace(phrase);full=replace(full);word=color
  }
  if(id==='pumpkin'&&index===3&&model.includes('fork')){word='fork';phrase='A fork.'}
  if(id==='cache'&&index===1){word=hint;phrase='A '+word+' key.'}
  if(index===2&&(id==='cache'||id==='goal')){
   word=/middle/.test(model)?'middle':/right/.test(model)?'right':'left'
   phrase=word==='middle'?'In the middle.':'On the '+word+'.'
   if(id==='cache')full='The star is '+phrase.toLowerCase()
  }
 }
 const order=scene&&id==='sundae'&&index===4&&rule.band<2
 return [rule.band===0||order?simple:en,order?'点一份冰淇淋吧。':zh,order?'ice cream':hint,[word,phrase,full][rule.band]]
}

// Show a frame only if it can hide an actual answer in the live example.
export function answerFrame([,,hint,model]){
 const choices=hint.split(/\s*\/\s*/).filter(x=>/^[a-z ]+$/i.test(x))
 if(!choices.length)return ''
 const masked=model.replace(new RegExp('\\b(?:'+choices.join('|')+')\\b','gi'),'___')
 return masked.includes('___')&&/[a-z]/i.test(masked)?masked:''
}
