// A player's answer changes a small, persistent detail on the speaker.
export const tales={
 benny:{
  title:'爷爷的木纽扣',place:'溪湾庭院',hint:'还差最后一刀…',again:'这枚木章，我每天都戴。',
  opening:['Grandpa made my first coat. One button was a little wooden bear.','爷爷给我缝的第一件外套上，有颗小熊形状的木纽扣。'],
  turn:['I lost it. Today I found it inside my old toolbox!','我一直以为它丢了。今天打开旧工具箱，它竟然卡在锤子底下！'],
  ask:['What should I carve beside the bear?','我想把它做成帽徽。在小熊旁边刻片叶子，还是刻颗星星？','leaf / star','A leaf, please.'],
  ends:[
   ['leaf','叶子','A little leaf! Now Grandpa and I can walk in the woods again.','一片小叶子！戴上它，就像又和爷爷一起去林子里散步了。','帽子上多了一枚绿叶木章。'],
   ['star','星星','A star! Grandpa used to show me the way home at night.','一颗星！小时候爷爷总是指着星星，教我认回家的路。','帽子上多了一枚金星木章。']
  ]},
 pippa:{
  title:'迟到的种子',place:'风车农场',hint:'今天会发芽吗？',again:'小花也跟我来浇水啦！',
  opening:['My sister and I each planted a seed. Hers grew as tall as my ears.','妹妹和我各种了一颗种子。她的花都长到我耳朵这么高了。'],
  turn:['My pot was empty. Then I saw a tiny flower under the bench!','我的花盆一直空空的。刚才弯腰捡水壶，才发现小花开在长凳底下！'],
  ask:['Which ribbon should I wear with my flower?','我要把花别在草帽上。配粉色丝带还是蓝色丝带？','pink / blue','A pink ribbon.'],
  ends:[
   ['pink','粉色','My sister has a pink hat. Now we match!','妹妹也有顶粉色帽子。这下不用看耳朵，也知道我们是姐妹啦！','草帽上开了花，系着粉色丝带。'],
   ['blue','蓝色','Blue like my watering can! I nearly watered my hat.','蓝得跟我的水壶一样！看着这朵小花，我差点给帽子也浇上水了。','草帽上开了花，系着蓝色丝带。']
  ]},
 otto:{
  title:'末班车的小乘客',place:'晨光车站',hint:'再数一次车窗…',again:'今晚，等最后一扇窗。',
  opening:['A little mouse takes the last train. I wave, but he never waves back.','每天末班车上都有一只小老鼠。我向他挥旗，他却从来不招手。'],
  turn:['Today he left a note. I am too small to see over the window!','今天他留了张纸条，上面写着：“站长，我太矮啦，够不着窗户！”'],
  ask:['What color should his little flag be?','我想做一面能伸出窗外的小旗。红色还是黄色？','red / yellow','A yellow flag.'],
  ends:[
   ['red','红色','Look! A red flag in the last window. Good night, little friend!','看，最后一扇窗里有面红旗！我的旗子也换成了红色。晚安，小家伙！','末班车和站长有了一对红旗。'],
   ['yellow','黄色','Two yellow flags! Even in the fog, we can say hello.','两面小黄旗！就算车站起了雾，我们也能互相打招呼。','末班车和站长有了一对黄旗。']
  ]},
 finn:{
  title:'画框外的尾巴',place:'小镇广场',hint:'尾巴又跑出画框了！',again:'不许动，尾巴小画家！',
  opening:['I paint everyone in town. But I never paint myself.','我画过广场上的每一个人，就是没画过自己。'],
  turn:['My tail will not sit still. It just dipped itself in my paint!','每次坐好，尾巴都不听话。瞧，它刚刚自己蘸了一下颜料！'],
  ask:['What should my tail paint?','干脆让尾巴来画吧。画一道彩虹，还是一团火焰？','rainbow / fire','Paint a rainbow!'],
  ends:[
   ['rainbow','彩虹','A rainbow on my tail! My first picture of me has no frame.','我的尾巴上有一道彩虹！第一幅自画像，竟然不用画框。','尾巴尖染上了一道小彩虹。'],
   ['fire','火焰','My tail looks like a little campfire. Come sit with me!','尾巴尖像一团跳动的篝火。来，坐在我身边，听我讲画里的故事吧！','尾巴尖染上了篝火的颜色。']
  ]},
 fairy:{
  title:'不敢关灯的精灵',place:'林边灯谷',hint:'谁在灯后面眨眼？',again:'今晚也有朋友陪我。',
  opening:['I light the lanterns every night. Can I tell you a secret?','每晚都是我点亮山谷的灯。我能告诉你一个秘密吗？'],
  turn:['I am afraid of the dark. Last night a little light followed me home.','其实我很怕黑。昨晚熄掉最后一盏灯时，有一粒小光点一直跟我回了家。'],
  ask:['What shall we call my new friend?','它想留下来陪我巡灯。我们叫它小太阳，还是小月亮？','Sun / Moon','Let’s call it Moon.'],
  ends:[
   ['sun','太阳','Sun fits in my pocket. Now I can carry the morning with me!','小太阳刚好能装进口袋。以后每个晚上，我都能带着清晨出门啦！','金色的小太阳陪小乐一起飞。'],
   ['moon','月亮','Moon is scared too. We can be brave together.','小月亮说，它也有一点怕黑。没关系，以后我们两个一起勇敢。','蓝色的小月亮陪小乐一起飞。']
  ]}
}
export const ending=(data,id)=>tales[id].ends.find(e=>e[0]===data.stories?.[id])
export function storyJournal(data,faces,residents){
 const entries=Object.keys(tales).map(id=>{
  const e=ending(data,id),a=tales[id]
  return '<div class="tale-entry">'+faces[id==='benny'?'bear':id]+'<div><b>'+residents[id].name+' · '+a.title+'</b><small>'+(e?e[4]:(id==='benny'&&data.visitUntil?'木屋一楼':a.place)+' · 靠近后按 V，选择「听故事」')+'</small></div></div>'
 })
 return '<details class="tale-book"><summary>伙伴故事　'+Object.keys(tales).filter(id=>ending(data,id)).length+' / 5</summary>'+entries.join('')+'</details>'
}
