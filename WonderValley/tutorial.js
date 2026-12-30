import {storage} from './storage'
import {localVoice} from './speech'
// A browser-wide first visit belongs to the device, not the selected save.
const seenKey='wv-tutorial-seen'
const key=s=>'<kbd>'+s+'</kbd>'
const touch=matchMedia('(pointer:coarse)')

export function tutorial(node,portrait){
 const tip=node.querySelector('.tutor-tip'),count=node.querySelector('.tutor-count')
 const next=node.querySelector('[data-a="nextTutorial"]'),skip=node.querySelector('[data-a="skipTutorial"]')
 node.querySelector('.tutor-face').innerHTML=portrait
 let step=0,distance=0,last='',visited=false,practicing=false
 function start(){
  distance=0;step=1;last='';practicing=false
 }
 function firstPlay(hasHistory){
  if(visited)return
  visited=true
  if(storage.getItem(seenKey))return
  const played=hasHistory()
  try{storage.setItem(seenKey,'1')}catch{} // Full storage should not block play.
  if(!played)start()
 }
 function hide(){
  if(node.hidden)return
  node.hidden=true
  delete document.body.dataset.teach
  last=''
 }
 function stop(){step=0;hide()}
 function advance(){
  if(step===4)stop()
  else if(step)step++
 }
 function show(title,body,focus=''){
  const id=step+title+body+focus
  if(id===last)return
  last=id
  node.hidden=false
  document.body.dataset.teach=focus
  node.dataset.step=step
  count.textContent=step+' / 4'
  node.querySelectorAll('.tutor-track i').forEach((bar,i)=>bar.classList.toggle('filled',i<step))
  tip.innerHTML='<h3>'+title+'</h3><p>'+body+'</p>'
  skip.hidden=step===4
  next.textContent=step===4?'我学会了':'下一步 ›'
 }
 function update({mode,task,person,action,indoors,walked,canAnswer,busy}){
  if(!step)return
  if(step===4&&(mode==='map'||mode==='build'))return stop()
  const talking=mode==='talk'
  if(mode&&!talking||!mode&&document.getElementById('hud').hidden||busy)return hide()
  if(!mode&&!document.getElementById('fieldCue').hidden)return hide()
  if(talking&&canAnswer&&step<=3){step=3;practicing=true}
  if(!mode&&step===3&&practicing){step=2;practicing=false}
  if(talking&&!canAnswer&&step<4)return hide()
  if(step===1&&(distance+=walked)>.45)step=2
  const finger=touch.matches
  if(step===1){
   const move=finger?'推动左下角摇杆走几步。':key('W')+' 前进　'+key('S')+' 后退　'+key('A')+key('D')+' 左右走'
   const look=indoors?'靠近门口可以走出木屋。':finger?'在空白处滑动，看看四周。':'按住鼠标拖动，看看四周。'
   return show('先走几步吧',move+'<br>'+look)
  }
  if(step===2){
   const chat=action==='talk'||action==='light'?'E':'V'
   if(person)return show('和 '+person+' 打个招呼',finger?'点右下角的说话按钮。':'按 '+key(chat)+' 对话，或点右下角的按钮。<br>靠近物品时，按 '+key('E')+' 互动。','talk')
   if(action&&action!=='map')return show('试试身边的互动',finger?'点右下角的互动按钮。':'按 '+key('E')+' 互动。想找伙伴？按 '+key('M')+' 去小镇广场找 Finn。','interact')
   return show('去找一位伙伴',(finger?'点右上角的地图':('按 '+key('M')+' 打开地图'))+'，选「小镇广场」找画家 Finn 聊天。','map')
  }
  if(task==='preview'&&step===4)return show('给小鸟安个家','看看鸟屋的位置。喜欢就点「确认安放」，也可以点「我要改口」。','place')
  if(step===3){
   const reply=finger?'输入英文，点「发送」。':'点输入框，写下英文，按 '+key('Enter')+' 发送。'
   return show('用英语回答',reply+(localVoice?'<br>想练口语？点「说话」。':'')+'<br>点「小乐帮忙」听提示，再点一次听示范。',talking?'answer':'')
  }
  const explore=finger?'点地图找「探索口语」，点「建造」布置家园。':'按 '+key('M')+' 打开地图，找「探索口语」。按 '+key('B')+' 建造，按 '+key('Esc')+' 打开设置。'
  show('出发，探索小镇！',(talking?'结束对话后，':'')+explore,talking?'':'explore')
 }
 return {firstPlay,start,stop,advance,update,get active(){return !!step},answered(){if(step)step=4}}
}
