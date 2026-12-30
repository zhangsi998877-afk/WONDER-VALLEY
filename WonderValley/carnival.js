export const carnival={
 sundae:{title:'冰淇淋车',place:'溪湾路口',reward:'彩糖甜筒',finish:'Here’s your ice cream!',thanks:'你的冰淇淋做好啦！',questions:[
  ['What flavor would you like?','想要草莓、香草还是巧克力味？','strawberry|strawberries/vanilla/chocolate|choc',"I'd like strawberry ice cream."],
  ['How many scoops?','要一球、两球还是三球？','one|a single/two|double/three|triple','Two scoops, please.'],
  ['A cup or a cone?','装在杯子里，还是放在甜筒上？','cup|bowl/cone|waffle','A cone, please.'],
  ['What goes on top?','顶上加樱桃还是彩糖？','cherry|cherries/sprinkles|sprinkle','Add a cherry, please.'],
  ['Can you order in a full sentence?','用完整的句子点一份冰淇淋吧。','ice cream|icecream',"May I have some ice cream, please?",'May I have …? / I’d like …'],
  ['What do you say when you get it?','接过冰淇淋，要怎么道谢呢？','thank you|thanks|thank you very much','Thank you so much!']
 ]},
 robot:{title:'发条舞会',place:'车站草坪',reward:'发条舞星',finish:'What a show!',thanks:'小机器人记住你的舞步啦！',questions:[
  ['Should the robot jump or spin?','让机器人跳起来，还是转个圈？','jump|hop|bounce/spin|turn|twirl','Spin, please!'],
  ['How many times?','让它表演几次？','one|once/two|twice/three','Do it twice!'],
  ['Which hand should it wave?','让它挥左手还是右手？','left/right','Wave your right hand!'],
  ['Should it clap or bow?','接下来拍手还是鞠躬？','clap|applaud/bow|take a bow','Take a bow!'],
  ['What color should the lights be?','把舞台灯调成蓝色、粉色还是黄色？','blue/pink/yellow|gold','Make them blue!'],
  ['How fast should it dance?','让它跳快一点还是慢一点？','fast|faster|quick|quickly/slow|slowly|slower','Dance faster!']
 ]},
 cache:{title:'林间宝箱',place:'松林古道',reward:'星光钥匙',finish:'We found the treasure!',thanks:'快看，宝物飞出来了！',questions:[
  ['Which chest should we open?','打开左边、中间还是右边的宝箱？','left/center|centre|middle/right','Open the middle one.'],
  ['What color key do we need?','看看选中的锁，钥匙要和锁同色。','red/blue/yellow|gold|golden','We need a blue key.'],
  ['Where is the star hiding?','看星星落在哪个箱子上？','left/center|centre|middle/right','On the left.'],
  ['Can you say the magic words?','说出开箱咒语，别忘了加上请。','open please|open it please|open the chest please|open the box please|open the treasure chest please|please open','Open it, please!','open + please'],
  ['What treasure do you wish for?','想要星星、金币还是宝石？','star|stars/coin|coins|gold/gem|gems|diamond|diamonds|jewel|jewels','I wish for a gem.'],
  ['How many shall we take?','拿走一个、两个还是三个？','one/two/three','Let’s take three.']
 ]}
}

export const sides=['left','center','right']
export const keys=['red','blue','yellow']
const counts={one:1,two:2,three:3}
// Preview the first spoken choice without committing an unfinished pair.
export function customOrder(a){
 const {round,first,choice}=a
 if(!first)return {}
 switch(a.s.id){
  case 'sundae':
   if(!round)return {flavor:first,scoops:counts[choice]||1}
   if(round===1)return {holder:first,topping:choice||null}
   return first==='ice cream'?{}:{flavor:first}
  case 'robot':
   if(!round)return {move:first,times:counts[choice]||1}
   if(round===1)return {hand:first,finale:choice||null}
   return {lights:first,speed:choice||null}
  case 'cache':
   return {chest:round===2?'center':first,prize:round===2?first:round?'star':'gem',amount:counts[choice]||1}
 }
}
