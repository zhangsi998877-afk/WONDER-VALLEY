const strokes={
 speaker:'M5 17h9l11-9v32l-11-9H5zM32 17a10 10 0 0 1 0 14M37 10a19 19 0 0 1 0 28',
 sun:'M24 3v5m0 32v5M3 24h5m32 0h5M9 9l4 4m22 22 4 4M9 39l4-4m22-22 4-4 M35 24a11 11 0 1 1-22 0 11 11 0 0 1 22 0',
 cube:'M5 13 24 3l19 10v22L24 45 5 35zM5 13l19 11 19-11M24 24v21M14 8l20 11',
 map:'M4 10l14-5 13 5 13-5v33l-13 5-13-5-14 5zM18 5v33m13 5V10',
 book:'M24 12Q14 5 4 8v30q12-2 20 4 8-6 20-4V8Q34 5 24 12v30',
 camera:'M5 14h10l4-7h10l4 7h10v26H5zM33 26a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
 settings:'M20 4h8l2 6 4 2 6-1 4 8-5 5 1 4 4 4-5 7-6-2-4 2-1 6h-8l-2-6-4-2-6 2-4-7 5-5v-5l-5-4 5-8 6 2 3-2zM31 24a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
 mic:'M17 11a7 7 0 0 1 14 0v11a7 7 0 0 1-14 0zM10 21a14 14 0 0 0 28 0M24 36v8m-7 0h14',
 spark:'M18 6Q17 23 3 25q14 2 15 18 2-16 16-18Q20 23 18 6zM36 4v14m-7-7h14m-6 20v10m-5-5h10',
 build:'M4 23 24 5l20 18M9 20v22h30V20M19 42V28h10v14',
 grid:'M5 5h14v14H5zM29 5h14v14H29zM5 29h14v14H5zM29 29h14v14H29z'
}
const symbols={
 book:'<path fill="#e68a4b" d="M6 7h13l5 4 5-4h13v32H28l-4 3-4-3H6z"/><path fill="#fff8db" d="M9 5l15 4 15-4v29l-15 4-15-4z"/><path d="M24 9v29M14 16l5 1m-5 6 5 1m10-7 5-1m-5 8 5-1"/>',
 camera:'<path fill="#589e95" d="M4 14h9l4-6h14l4 6h9v25H4z"/><circle cx="24" cy="26" r="10" fill="#ffe8ac"/><circle cx="24" cy="26" r="6" fill="#4c839a"/><path stroke="#fff" d="M10 19h2"/>',
 settings:'<path fill="#99b8b4" d="M19 4h10l1 6 4 2 6-1 5 9-5 4v3l4 5-6 8-6-2-3 2-1 5h-9l-2-6-4-2-5 1-5-8 5-5v-3l-5-4 5-9 7 2 3-2z"/><circle cx="24" cy="24" r="8" fill="#fff4dc"/>',
 hammer:'<g transform="rotate(39 24 24)"><rect x="20" y="11" width="8" height="35" rx="3" fill="#b36524"/><path fill="#738a98" d="M6 5h22q9 0 15 11l-13-2-3 5H17l-2-4-9 1z"/><path stroke="#fff" d="M9 8h16"/></g>',
 wood:'<g transform="rotate(-26 24 24)"><rect x="7" y="12" width="38" height="23" rx="7" fill="#b86b31"/><path d="M15 18h23M17 29h18" stroke="#e69445"/><ellipse cx="12" cy="23" rx="8" ry="11" fill="#ffcb75"/><ellipse cx="12" cy="23" rx="4" ry="6" fill="#ffe1a0"/></g>',
 chair:'<path fill="#ba6b34" d="M7 6h20v19l11 5v13h-4V33H15v10h-5z"/><path fill="#47b4a1" d="M10 9h14v11H10zM9 23h18l12 6H13z"/>',
 pot:'<path fill="#bf6133" d="M11 27h26l-4 16H15z"/><rect x="9" y="22" width="30" height="7" rx="2" fill="#f49945"/><path fill="#70b532" d="M24 24Q3 24 6 11q12 0 18 13Q30 9 43 12q-2 14-19 12"/><g fill="#f75a70" stroke="#a14638"><circle cx="15" cy="11" r="6"/><circle cx="31" cy="13" r="6"/><circle cx="24" cy="7" r="6"/></g><circle fill="gold" cx="24" cy="7" r="3" stroke="none"/>',
 lamp:'<circle cx="24" cy="10" r="7" fill="none"/><path fill="#ffbe38" d="M14 14h20l4 24H10z"/><path fill="#fffbb3" d="M17 34q-1-7 7-14 8 6 7 14" stroke="#f69617"/><path fill="#935634" d="M9 16l7-7h16l7 7zM9 37h30v5H9z"/>',
 house:'<path fill="#ffc05b" d="M9 19h30v23H9z"/><path fill="#cf4028" d="M3 20L24 4l21 16-4 5-17-13L7 25z"/><circle cx="24" cy="27" r="6" fill="#563322"/><path d="M20 37h8"/>'
}
export const icon=k=>strokes[k]?'<svg viewBox="0 0 48 48" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+strokes[k]+'"/></svg>':'<svg viewBox="0 0 48 48" stroke="#64381e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="none">'+symbols[k]+'</svg>'
export function icons(){
 document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon))
 document.querySelector('#hot').innerHTML=['hammer','wood','chair','pot','lamp','house'].map((k,i)=>'<button data-a="hot'+i+'" title="'+['建造工具','木墙','橡木椅','盆栽','小提灯','鸟屋委托'][i]+'">'+icon(k)+'<i>'+(i+1)+'</i></button>').join('')
}
