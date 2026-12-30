const fs=require('fs')
process.chdir(__dirname)
const js=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,loader:{'.mp3':'base64','.jpg':'dataurl','.webp':'dataurl'},minify:true,write:false,legalComments:'inline',target:'es2020'}).outputFiles[0].text
const css=['ui.css','storybook.css','welcome.css','sunlight.css','conversation.css','workshop.css','tutorial.css'].map(name=>fs.readFileSync(name,'utf8')).join('\n')
  .replace(/(?:illustrations|postcards|palette)\/[a-z]+\.jpg/g,name=>'data:image/jpeg;base64,'+fs.readFileSync(name).toString('base64'))
const boot=`try{${js}
}catch(error){
 console.error(error)
 const panel=document.getElementById('bootError')
 document.getElementById('welcome').hidden=true
 if(!/WebGL/i.test(error.message))panel.querySelector('p').textContent='游戏资源未能正常加载。请刷新重试，或重新解压完整游戏包。'
 panel.hidden=false
 panel.querySelector('button').onclick=()=>location.reload()
}`
const html=fs.readFileSync('screen.html','utf8').replace('/*STYLE*/',()=>css).replace('/*GAME*/',()=>boot.replaceAll('</script','<\\/script'))
fs.writeFileSync('index.html',html)
fs.copyFileSync('node_modules/three/LICENSE','Three-LICENSE.txt')
