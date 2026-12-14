import {build,context} from 'esbuild';
import {existsSync, readFileSync, writeFileSync, mkdirSync, statSync, createReadStream} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import path from 'node:path';
import {portable,mime,projection} from './pack.mjs'
import {travel} from './travel.mjs'
const argv=process.argv.slice(2);
const release=argv.includes('--release');
const small=argv.includes('--folder-only');
const twin=release&&!argv.includes('--core-only')&&!argv.includes('--press-proof')&&existsSync('public/exhibit/press.json');
if(small&&!twin)throw Error('The small edition requires a release build with the full publications');
const serve=argv.includes('--dev');
const port=Number(process.env.PORT ?? 4188);
mkdirSync('dist',{recursive:true});
mkdirSync('.work',{recursive:true});

const options={
  entryPoints:['src/main.js'], outfile:'game.js', bundle:true, format:'iife', minify:release,
  target:['chrome100','safari16','firefox110'], charset:'utf8', logLevel:'warning',legalComments:'inline',
  sourcemap:!release&&serve?'linked':false, define:{__RELEASE__:release?'true':'false'}
};
const template=()=>readFileSync('src/shell.html','utf8');
function shell(){
  const route=twin||existsSync('dist/MidnightTavern/MidnightTavern.html')?'dist/MidnightTavern/MidnightTavern.html':'dist/MidnightTavern.html'
  const hint=release||existsSync(route)?'<script>if(location.protocol==="file:")location.replace("./'+route+'"+location.search+location.hash)</script>':'';
  const html=template().replace('<!--css-->',hint+'<link rel="stylesheet" href="game.css">'+projection()).replace('<!--js-->','<script src="game.js"></script>');
  return html;
}
if(release&&!argv.includes('--keep-fonts'))execFileSync(process.execPath,['tools/fonts.mjs'],{stdio:'inherit'});
if(serve){
  // A live development server must never overwrite the two release bundles.
  const memory=new Map();
  const ctx=await context({...options,write:false,plugins:[{
    name:'preview',setup(b){b.onEnd(out=>{for(const f of out.outputFiles||[])memory.set(path.basename(f.path),f.contents)})}
  }]});
  await ctx.rebuild();
  await ctx.watch();
  const server=createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    let name;
    try{name=decodeURIComponent(url.pathname).slice(1)||'index.html'}catch{res.writeHead(400);res.end();return}
    if(name==='index.html'||memory.has(name)){
      res.setHeader('Content-Type',mime(name));
      res.setHeader('Cache-Control','no-cache');
      res.end(name==='index.html'?shell():memory.get(name));return;
    }
    if(!/^(?:index\.html|game\.(?:css|js)(?:\.map)?|(?:public|dist|film|docs|tests)\/[A-Za-z0-9._\-\/]+)$/.test(name)||name.includes('..')||!existsSync(name)||!statSync(name).isFile()){
      res.writeHead(404);res.end();return;
    }
    res.setHeader('Content-Type',mime(name));
    res.setHeader('Cache-Control','no-cache');
    // Use real byte ranges when a player scrubs the film or opens a PDF.
    // Avoid reading a complete video into Node for each seek.
    const size=statSync(name).size
    res.setHeader('Accept-Ranges','bytes')
    let start=0,end=size-1
    const range=req.headers.range
    if(req.method==='GET'&&range?.startsWith('bytes=')){
      const m=/^bytes=(\d*)-(\d*)$/.exec(range)
      if(m&&(m[1]||m[2])){
         if(m[1]){
            start=Number(m[1])
            if(m[2])end=Math.min(end,Number(m[2]))
         }else start=Math.max(0,size-Number(m[2]))
      }else start=size
      if(start>end||start>=size){
         res.writeHead(416,{'Content-Range':'bytes */'+size})
         res.end()
         return
      }
      res.statusCode=206
      res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
    }
    res.setHeader('Content-Length',String(end-start+1))
    if(req.method==='HEAD'||!size){res.end();return}
    const input=createReadStream(name,{start,end})
    res.once('close',()=>input.destroy())
    input.on('error',e=>res.destroy(e))
    input.pipe(res)
  }).listen(port,'127.0.0.1',()=>console.log('MidnightTavern on http://127.0.0.1:'+server.address().port));
}else{
  await build(options);
  writeFileSync('index.html',shell());
  if(release&&!small)portable(argv)
  if(twin){
     const inventory=travel()
     writeFileSync('dist/travel-manifest.json',JSON.stringify(inventory,null,2)+'\n')
  }
}

