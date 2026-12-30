// Topic mappings only. All prompts, examples and game activities are original.
export const books={
 join:{name:'Join In（外研社剑桥英语 · 2024 版）',short:'Join In',terms:{
  '3a':'问候 颜色 数字 文具 教室 家人','3b':'心情 身体 穿搭 天气 星期 美食',
  '4a':'运动 城镇 职业 购物 形状 动物','4b':'时间 四季 房间 朋友 出游 娱乐',
  '5a':'校园 校园活动 冰雪 海洋 解决问题 节日'}},
 pep:{name:'PEP（人教版 · 2024 版）',short:'PEP',terms:{
  '3a':'交朋友 家人 动物 植物 颜色 数字','3b':'初次见面 表达感受 学习 营养 玩具 数量',
  '4a':'家务 朋友 住所 社区 天气 四季','4b':'班规 家规 作息 购物 农场 食材'}},
 classic:{name:'PEP（人教版 · 经典版）',short:'PEP 经典',terms:{
  '3a':'问候 颜色 身体 动物 美食 生日','3b':'初次见面 家人 动物 位置 水果 数量',
  '4a':'教室 文具 朋友 住所 美食 家人','4b':'校园 时间 天气 农场 穿搭 购物',
  '5a':'性格 星期 美食 本领 房间 公园','5b':'作息 四季 日历 日期 宠物 班规',
  '6a':'问路 交通 周末 笔友 职业 心情','6b':'比较 上周末 出游 变化'}},
 valley:{name:'乐享奇境（原创生活英语）',short:'奇境',terms:{
  '1a':'问候 颜色 数字 家人','1b':'动物 水果 玩具 身体',
  '2a':'文具 天气 穿搭 朋友','2b':'宠物 生日 美食 形状',
  '3a':'交朋友 教室 运动 位置','3b':'植物 农场 房间 星期',
  '4a':'作息 社区 购物 交通','4b':'营养 旅行计划 娱乐 四季',
  '5a':'本领 职业 问路 海洋','5b':'校园活动 日历 解决问题 节日',
  '6a':'比较 性格 笔友 表达感受','6b':'上周末 变化 周末 旅行计划'}}
}
// [question, meaning, short replies, sentence models]
const topics={
 问候:['What can we say when we meet?','见面时怎么打招呼？','hello 你好|hi 嗨','Hello, my friend!|Hi there!'],
 颜色:['What color should we paint the gate?','想把大门涂成什么颜色？','red 红色|blue 蓝色','I like red.|Let’s paint it blue.'],
 数字:['How many stars can you draw?','你会画几颗星星？','two 两颗|three 三颗','I can draw two stars.|I can draw three stars.'],
 文具:['What do you need for your drawing?','画画时你需要什么？','pencil 铅笔|eraser 橡皮','I need a pencil.|I need an eraser.'],
 教室:['What can you see in the classroom?','教室里有什么？','desk 书桌|chair 椅子','I see a desk.|I see a chair.'],
 家人:['Who is coming for tea?','谁会来喝茶？','mother 妈妈|father 爸爸','My mother is coming.|My father is coming.'],
 心情:['How do you feel today?','今天心情怎么样？','happy 开心|sad 难过','I feel happy.|I feel a little sad.'],
 身体:['What can you point to?','你能指一指哪个身体部位？','nose 鼻子|ear 耳朵','This is my nose.|This is my ear.'],
 穿搭:['What will you wear today?','今天想穿戴什么？','hat 帽子|coat 外套','My yellow hat.|My blue coat.'],
 天气:['What is the weather like outside?','外面天气怎么样？','sunny 晴朗|rainy 有雨','It is sunny today.|It is rainy today.'],
 星期:['When shall we meet?','我们星期几见？','Monday 星期一|Friday 星期五','Let’s meet on Monday.|See you on Friday.'],
 美食:['What would you like for lunch?','午饭想吃什么？','rice 米饭|bread 面包','Rice, please.|I would like some bread.'],
 运动:['Which sport do you play?','你会玩什么运动？','football 足球|tennis 网球','I play football.|I play tennis.'],
 城镇:['Where should we go in town?','想去镇上的哪里？','library 图书馆|park 公园','Let’s go to the library.|Let’s go to the park.'],
 职业:['What would you like to be?','你长大想做什么？','doctor 医生|teacher 老师','I want to be a doctor.|I want to be a teacher.'],
 购物:['How much is the scarf?','这条围巾卖多少钱？','five 五元|ten 十元','It costs five yuan.|It costs ten yuan.'],
 形状:['What shape is your window?','你的窗户是什么形状？','circle 圆形|square 正方形','It is a circle.|It is a square.'],
 动物:['What animal lives near the river?','河边住着什么动物？','duck 鸭子|rabbit 兔子','I see a duck.|I see a rabbit.'],
 时间:['What time does the train leave?','火车几点出发？','seven 七点|nine 九点','It leaves at seven.|It leaves at nine.'],
 四季:['Which season do you like best?','你最喜欢哪个季节？','spring 春天|winter 冬天','I love spring.|I like winter best.'],
 房间:['What shall we put by the window?','窗边放什么？','bed 床|lamp 灯','Let’s put a bed there.|A lamp would be nice.'],
 朋友:['What is your friend like?','你的朋友是什么样的人？','kind 友善|funny 有趣','My friend is kind.|My friend is funny.'],
 出游:['Where did you go on your trip?','旅行去了哪里？','beach 海滩|forest 森林','We went to the beach.|We visited a forest.'],
 娱乐:['What shall we do after lunch?','午饭后想做什么？','dance 跳舞|sing 唱歌','Let’s dance.|Let’s sing a song.'],
 校园:['Which room shall we visit at school?','想参观学校里的哪个房间？','library 图书馆|classroom 教室','Let’s visit the library.|I want to see the classroom.'],
 校园活动:['What do you do after school?','放学后做什么活动？','read 阅读|swim 游泳','I read with my friends.|I swim after school.'],
 冰雪:['Which animal likes the cold?','哪种动物喜欢寒冷的天气？','penguin 企鹅|seal 海豹','A penguin likes the cold.|A seal can swim in cold water.'],
 海洋:['What did you spot in the ocean?','你在海里看到了什么？','whale 鲸|dolphin 海豚','I saw a whale.|I saw a dolphin.'],
 解决问题:['How can we cross the river?','我们怎样过河？','boat 小船|bridge 桥','We could take a boat.|We could build a bridge.'],
 节日:['How shall we celebrate the festival?','怎样庆祝节日？','lantern 灯笼|cake 蛋糕','We can make a lantern.|Let’s bake a cake.'],
 交朋友:['How can we greet a new friend?','怎样问候新朋友？','hello 你好|hi 嗨','Hello, my friend!|Hi, nice to meet you!'],
 初次见面:['Where are you from?','你来自哪里？','China 中国|Canada 加拿大','I am from China.|I am from Canada.'],
 表达感受:['How do you feel about the trip?','这次旅行让你有什么感受？','excited 兴奋|nervous 紧张','I am really excited.|I feel a little nervous.'],
 学习:['How do you learn new words?','你怎么学新单词？','listen 听|write 写','I listen carefully.|I write them down.'],
 营养:['What fruit would you like for a snack?','加餐想吃哪种水果？','apple 苹果|banana 香蕉','An apple, please.|I would like a banana.'],
 玩具:['Which toy will you share?','想分享哪个玩具？','ball 球|kite 风筝','I can share my ball.|Let’s fly my kite.'],
 数量:['How many seeds shall we plant?','种几粒种子？','four 四粒|six 六粒','Let’s plant four seeds.|Six seeds, please.'],
 家务:['How do you help at home?','你在家帮忙做什么？','cook 做饭|clean 打扫','I help cook dinner.|I clean my room.'],
 住所:['Where do you live?','你住在哪里？','village 村庄|city 城市','I live in a village.|I live in a city.'],
 社区:['Who helps people in our town?','谁在镇上帮助大家？','nurse 护士|firefighter 消防员','A nurse helps sick people.|A firefighter puts out fires.'],
 班规:['What should we do in class?','上课时我们应该怎么做？','listen 倾听|wait 等待','We should listen carefully.|We should wait our turn.'],
 家规:['What do you do before dinner?','晚饭前要做什么？','wash 清洗|tidy 整理','I wash my hands.|I tidy my room.'],
 作息:['When do you get up?','你几点起床？','six 六点|seven 七点','I get up at six.|I get up at seven.'],
 农场:['Which animal can we feed on the farm?','在农场可以喂什么动物？','cow 奶牛|horse 马','We can feed a cow.|We can feed a horse.'],
 食材:['What comes from the farm?','哪些食物来自农场？','milk 牛奶|eggs 鸡蛋','Milk comes from cows.|Chickens give us eggs.'],
 植物:['What does a flower need?','花朵生长需要什么？','water 水|sunlight 阳光','It needs water.|It needs sunlight.'],
 生日:['What would you like for your birthday?','生日想要什么？','bike 自行车|book 书','A bike, please.|A book, please.'],
 位置:['Where is the little bird?','小鸟在哪里？','tree 树|roof 屋顶','It is in the tree.|It is on the roof.'],
 水果:['Which fruit do you like?','你喜欢哪种水果？','pear 梨|orange 橙子','I like pears.|I like oranges.'],
 性格:['What is your teacher like?','你的老师是什么样的人？','friendly 友好|patient 耐心','My teacher is friendly.|My teacher is very patient.'],
 本领:['What can you do for the party?','你能为派对做些什么？','sing 唱歌|draw 画画','I can sing a song.|I can draw a poster.'],
 公园:['What can we see in the park?','公园里能看到什么？','lake 湖|hill 小山','There is a lake.|There is a green hill.'],
 日历:['When is the school trip?','学校旅行在几月？','May 五月|June 六月','It is in May.|We will go in June.'],
 日期:['Which day is the art show?','画展在几号？','first 一号|third 三号','It is on the first.|It starts on the third.'],
 宠物:['Whose pet is this?','这是谁的宠物？','mine 我的|yours 你的','It is mine.|It is yours.'],
 问路:['Which way is the station?','去车站要往哪边走？','left 左边|right 右边','Turn left at the bridge.|Turn right at the park.'],
 交通:['How do you go to school?','你怎样去学校？','bus 公交车|bike 自行车','I go by bus.|I ride my bike.'],
 周末:['What will you do this weekend?','周末打算做什么？','visit 拜访|hike 徒步','I will visit my friends.|I will hike in the hills.'],
 笔友:['What does your pen pal enjoy?','你的笔友有什么爱好？','reading 阅读|painting 绘画','My pen pal likes reading.|My pen pal loves painting.'],
 比较:['How are you different from your friend?','你和朋友相比有什么不同？','taller 更高|older 年龄更大','I am taller than my friend.|I am a little older.'],
 上周末:['What did you do last weekend?','上周末你做了什么？','walked 散步了|played 玩了','I walked by the river.|I played with my friends.'],
 变化:['What is new in the town?','镇上多了什么？','tower 塔|station 车站','There is a new tower.|We have a new station now.'],
 旅行计划:['Where would you like to go next?','下一站想去哪儿？','mountains 山区|coast 海边','I would like to visit the mountains.|I want to go to the coast.']
}
const grades='零一二三四五六'
export const gradeName=id=>grades[id[0]]+'年级'+(id[1]==='a'?'上册':'下册')
const units=(book,term)=>books[book].terms[term].split(' ')
export function selected(data){
 const c=data.course
 return c&&Object.hasOwn(books,c.book)&&Object.hasOwn(books[c.book].terms,c.term)&&
  Number.isInteger(c.unit)&&c.unit>=0&&c.unit<=units(c.book,c.term).length?c:null
}
export function describe(c){
 return books[c.book].short+' · '+gradeName(c.term)+' · '+(c.unit?'U'+c.unit+' '+units(c.book,c.term)[c.unit-1]:'全册')
}
export const courseId=c=>[c.book,c.term,c.unit].join('-')
export function exercise(data){
 const c=selected(data),all=units(c.book,c.term),pool=c.unit?[all[c.unit-1]]:all
 const index=data.practice?.[courseId(c)]||0,topic=pool[index%pool.length],step=Math.floor(index/pool.length)%3
 const [en,zh,wordList,models]=topics[topic]
 const entries=wordList.split('|').map(s=>s.split(' ')),examples=models.split('|')
 const [word,meaning]=entries[Math.max(0,step-1)]
 const line=step?['How do you say “'+meaning+'” in English?','用英语说出“'+meaning+'”，也可以用完整的句子。',word[0]+' …',examples[step-1]]:
  [en,zh+'（'+entries.map(x=>x[1]).join(' / ')+'）',entries.map(x=>x[0]).join(' / '),+c.term[0]<3?word:examples[0]]
 return {line,topic,unit:all.indexOf(topic)+1,accept(text){
  const digits=['zero','one','two','three','four','five','six','seven','eight','nine','ten']
  const words=(text.toLowerCase().match(/[a-z]+|[0-9]+/g)||[]).map(x=>digits[Number(x)]||x)
  return entries.some(([key],i)=>(!step||i===step-1)&&words.some(x=>x===key.toLowerCase()||x===key.toLowerCase()+'s'&&/^(pear|orange|tree|pencil|flower|cow|ear|apple|horse|star|dolphin|chair|book|duck|rabbit|banana|egg|kite|lamp|bed|hat|coat|desk|whale|seal|penguin)$/.test(key)))
 }}
}
export function setupPicker(panel,data){
 const c=selected(data)||{book:'join',term:'3a',unit:0}
 const [book,term,unit]=panel.querySelectorAll('select')
 const options=(el,items,value)=>{
  el.replaceChildren(...items.map(([id,text])=>new Option(text,id)))
  if(items.some(([id])=>String(id)===String(value)))el.value=value
 }
 options(book,Object.entries(books).map(([id,b])=>[id,b.name]),c.book)
 const read=()=>({book:book.value,term:term.value,unit:Number(unit.value)})
 const preview=()=>{
  const set=read(),ex=exercise({course:set,practice:data.practice})
  panel.querySelector('.sample b').textContent='口语示例 · '+ex.topic
  panel.querySelector('.sample span').textContent=ex.line[0]
 }
 function fillUnits(value){
  const list=units(book.value,term.value)
  options(unit,[[0,'全册 · '+list.length+' 个单元 · '+list.length*3+' 题'],...list.map((t,i)=>[i+1,'Unit '+(i+1)+' · '+t+' · 3 题'])],value)
  preview()
 }
 function fillTerms(value,n){
  options(term,Object.keys(books[book.value].terms).map(id=>[id,gradeName(id)+' · '+units(book.value,id).length+' 个单元']),value)
  fillUnits(n)
 }
 book.onchange=()=>fillTerms(term.value,0)
 term.onchange=()=>fillUnits(0)
 unit.onchange=preview
 fillTerms(c.term,c.unit)
 book.focus({preventScroll:true})
 return read
}
