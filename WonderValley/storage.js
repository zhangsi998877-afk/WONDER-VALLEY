// Keep a working session when browser settings prohibit persistent storage.
const notice=document.getElementById('storageNotice')
export function reportStorage(text){
 notice.textContent=text
 notice.hidden=!text
}
function openStorage(){
 try{
  const store=window.localStorage
  store.getItem('wv-slot')
  return store
 }catch{
  const memory=new Map()
  reportStorage('临时试玩 · 浏览器已禁用本地存储，刷新或关闭页面会丢失进度')
  return {temporary:true,getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)}
 }
}
export const storage=openStorage()
export function rememberSlot(slot){
 try{storage.setItem('wv-slot',slot)}
 catch{reportStorage('无法记住当前档案，下次启动请手动选择旅行档案。')}
}
