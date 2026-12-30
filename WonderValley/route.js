// Grid search on a single floor. Free cells already include the character's clearance.
export function pathTo(from,to,free){
 const cell=.25, key=([x,z])=>x+','+z, snap=point=>point.map(v=>Math.round(v/cell)*cell)
 const first=snap(from),end=snap(to),queue=[first],previous=new Map([[key(first),null]])
 for(let i=0;i<queue.length;i++){
  let at=queue[i]
  if(key(at)===key(end)){
   let path=[]
   while(at){path.unshift(at);at=previous.get(key(at))}
   return path.slice(1)
  }
  for(let [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
   let next=[at[0]+dx*cell,at[1]+dz*cell]
   if(!previous.has(key(next))&&free(...next)){
    queue.push(next);previous.set(key(next),at)
   }
  }
 }
 return null
}
