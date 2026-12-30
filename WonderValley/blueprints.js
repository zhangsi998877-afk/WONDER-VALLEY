// IDs 0–15 are part of the original save format.
export const additions=[
 ['红枫小屋',6,5],['花园凉亭',4.5,4.5],['风车庄园',9,6.5],
 ['晨光钟楼',5,5],['星辉城堡',12,10],['石砌围墙',2,.5],['石板路',2,2],['守望塔',3.5,3.5]
]
export const structures=[16,17,23,18,19,20],parts=[13,21,22,10,11,12]
export const isOutdoor=id=>structures.includes(id)||parts.includes(id)
export const isLine=id=>parts.includes(id)||[2,7].includes(id)
export const isFloor=id=>[8,10,12,22].includes(id)
export const briefs=[
 {who:'pippa',reward:18,request:13,qty:4,topic:'选种蔬菜并答应浇水',title:'菜园护栏'},
 {who:'otto',reward:19,request:22,qty:6,topic:'选好目的地和车票数量',title:'旅人小径'},
 {who:'finn',reward:20,request:21,qty:6,topic:'选择画的内容和颜色',title:'画里的城墙'}
]
// Count surviving new pieces, including moved ones. Undo/recall cannot farm a commission.
export function progress(data,b){
 const job=data.commissions?.[b.who]
 const count=job?data.items.filter(o=>!o.f&&o.id===b.request&&!job.before.includes(o.key)).length:0
 return {started:!!job,done:!!job?.done,count:Math.min(b.qty,count),ready:count>=b.qty}
}
