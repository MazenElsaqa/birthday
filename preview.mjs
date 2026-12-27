// Local-only preview. Range requests let mobile Safari seek within the H.264 clip.
import {createServer} from 'node:http';
import {createReadStream, statSync} from 'node:fs';
import {extname} from 'node:path';
const types = {'.m4a':'audio/mp4','.png':'image/png','.woff2':'font/woff2','.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mp4':'video/mp4','.jpg':'image/jpeg','.ttf':'font/ttf'};
const port=Number(process.env.PORT || 8188);
createServer((req,res)=>{
  const path = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html';
  const file = new URL(path,import.meta.url);
  const type = types[extname(path)];
  if(!type || !/^(assets\/[a-z0-9./-]+|index\.html|style\.css|birthday\.js|story\.js)$/.test(path) || path.includes('..') || !statSync(file,{throwIfNoEntry:false})?.isFile()){
    res.writeHead(404).end(); return;
  }
  const {size}=statSync(file);
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
  const start=Number(range?.[1]||0), end=Math.min(size-1,Number(range?.[2]||size-1));
  if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return}
  if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
  res.writeHead(range?206:200,{'Content-Type':type,'Content-Length':end-start+1,'Accept-Ranges':'bytes'});
  if(req.method==='HEAD')return res.end();
  const stream=createReadStream(file,{start,end});
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
