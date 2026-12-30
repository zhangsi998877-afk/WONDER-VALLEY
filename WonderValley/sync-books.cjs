/** Refresh the offline game library from the same catalog and unit rules as 乐享英语. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,process.argv.slice(2).find(s=>!s.startsWith('--'))||'../../Lexiang-English-25')
const source=path.join(root,'packages/textbook-catalog/src/index.ts')
const file=path.join(__dirname,'textbooks.json')
const catalogModule={exports:{}}
const code=require('esbuild').buildSync({entryPoints:[source],format:'cjs',bundle:true,write:false}).outputFiles[0].text
new Function('module',code)(catalogModule)
const api=catalogModule.exports
const base='http://127.0.0.1:5175/textbooks'
async function read(name){
 const response=await fetch(base+'/'+name+'.json')
 assert(response.ok,name)
 return response.json()
}
async function sync(){
 const catalog=await read('catalog')
 const editions=api.editionOptions(catalog)
 const books={}
 for(const edition of editions){
  for(const b of api.booksForEdition(catalog,edition)){
   const doc=await read('books/'+encodeURIComponent(b.id))
   assert.equal(doc.book.id,b.id)
   const choices=api.textbookUnitChoices(doc)
   const byId=new Map()
   for(const e of doc.entries)if(!byId.has(e.wordId))byId.set(e.wordId,e)
   const index=new Map()
   const words=choices[0].words.map((w,i)=>{
    index.set(w.text,i)
    const sample=byId.get(w.id)?.exampleSentence?.trim()||''
    return [w.text,w.meaning,sample.length<=100?sample:'']
   })
   const units=choices.map(c=>[c.id,c.label,c.id?c.words.map(w=>index.get(w.text)):null])
   assert(!books[b.id]&&units.every(u=>!u[2]||u[2].every(Number.isInteger)))
   books[b.id]={edition,title:b.title,grade:b.grade,term:b.term,count:b.count,words,units}
  }
 }
 assert.equal(Object.keys(books).length,catalog.books.length)
 const data={editions,books,entries:catalog.entryCount,unique:catalog.wordCount}
 const out=JSON.stringify(data)
 assert(!/[<>]/.test(out),'Check catalog markup before embedding')
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),out)
 else fs.writeFileSync(file,out)
 console.log(editions.length,'editions',Object.keys(books).length,'books',Object.values(books).reduce((n,b)=>n+b.units.length-1,0),'units',out.length,'characters')
}
sync().catch(e=>{console.error(e);process.exitCode=1})
