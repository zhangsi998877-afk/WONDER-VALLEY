const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const assert=require('node:assert/strict')
const url=require('url').pathToFileURL(process.cwd()+'/index.html').href
const key='wonder-valley-1-0'
const click=(p,a)=>p.locator('[data-a="'+a+'"]:visible').first().click({timeout:8000})
const play=async p=>{await click(p,'play');await p.waitForSelector('#hud',{timeout:20000})}
const read=p=>p.evaluate(k=>JSON.parse(localStorage[k]),key)
const failures=[]
const check=(label,pass)=>{console.log(pass?'PASS':'FAIL',label);if(!pass)failures.push(label)}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const c=await b.newContext()
 const page=async setup=>{
  const p=await c.newPage()
  p.on('pageerror',err=>{console.log('ERROR',err.message.slice(0,160));failures.push(err.message)})
  p.setDefaultTimeout(12000)
  if(setup)await p.addInitScript(setup)
  await p.goto(url)
  return p
 }
 try{
 const a=await page()
 await play(a);await a.keyboard.press('e')
 await a.fill('#words','by the')
 await click(a,'hint')
 check('hint preserves typed text',(await a.inputValue('#words'))==='by the')
 await click(a,'mic')
 check('no local speech service keeps keyboard question',await a.locator('#words').isVisible())
 await a.keyboard.press('Escape')
 const p=await page()
 await play(p);await p.keyboard.press('v');await p.fill('#words','by the tree');await p.keyboard.press('Enter')
 await click(p,'confirmBird')
 assert((await read(p)).q.done)
 await a.locator('#saveConflict[open]').waitFor()
 await a.close()
 await p.waitForTimeout(500)
 check('closing old tab preserves newer birdhouse',(await read(p)).q.done)
 await click(p,'close');await p.keyboard.press('m');await click(p,'go6');await p.keyboard.press('v')
 const say=async text=>{await p.fill('#words',text);await p.keyboard.press('Enter')}
 const prev=(await read(p)).log.length
 await say('I don’t want a flower.')
 check('declined drawing does not advance',(await read(p)).log.length===prev)
 await say('a flower')
 await say("Don't paint it blue.")
 check('declined color does not commit',!(await read(p)).artwork)
 await say('red')
 check('positive choice advances',(await read(p)).artwork==='redflowerArt')
 await click(p,'close')
 await p.keyboard.press('Escape')
 await p.evaluate(k=>{
  const original=Storage.prototype.setItem
  Storage.prototype.setItem=function(name,value){if(name===k)throw new DOMException('quota','QuotaExceededError');return original.call(this,name,value)}
  window.enableWrites=()=>Storage.prototype.setItem=original
 },key)
 const old=await read(p)
 await click(p,'slow')
 check('failed save is visible and leaves old progress',await p.isVisible('#storageNotice')&&(await read(p)).slow===old.slow)
 await p.evaluate(()=>enableWrites());await click(p,'save')
 check('retry persists and dismisses warning',(await read(p)).slow!==old.slow&&!(await p.isVisible('#storageNotice')))
 await p.keyboard.press('Escape');await click(p,'title')
 await p.evaluate(k=>{localStorage[k+'.bak']=localStorage[k];localStorage[k]='{'},key)
 await p.reload();await play(p)
 check('backup restores damaged main save',(await read(p)).artwork==='redflowerArt')
 await p.close()
 const q=await page(()=>{const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='wv-slot')throw new DOMException('quota','QuotaExceededError');return put.call(this,k,v)}})
 await play(q)
 await q.keyboard.press('m');await click(q,'go0')
 await q.keyboard.press('v')
 check('slot quota error does not stop game',await q.isVisible('.exchange')&&(await read(q)).artwork==='redflowerArt')
 await q.close()
 const denied=await page(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('disabled','SecurityError')}}))
 check('blocked storage has working controls or explanation',await denied.locator('#bootError:visible,#storageNotice:visible').count()>0)
 await play(denied)
 await denied.keyboard.press('v')
 check('temporary play is usable',await denied.isVisible('#words'))
 await denied.close()
 const noGL=await page(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind.startsWith('webgl')?null:get.call(this,kind,...args)}})
 check('missing WebGL shows recovery instructions',await noGL.locator('#bootError:visible').count()>0)
 await noGL.close()
 }finally{await b.close()}
 assert.deepEqual(failures,[])
})().catch(e=>{console.error(e.message);process.exitCode=1})
