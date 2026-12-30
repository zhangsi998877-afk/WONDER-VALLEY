const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const bundle=require('../../../WonderValley/node_modules/esbuild').buildSync({entryPoints:['studio.js'],bundle:true,write:false,minify:true,nodePaths:[path.resolve('../../../WonderValley/node_modules')],target:'es2020'}).outputFiles[0].text
fs.writeFileSync('../../proofs/奔跑试选/四套跑姿.html',fs.readFileSync('template.html','utf8').replace('/*RUN*/',()=>bundle.replaceAll('</script','<\\/script')))
