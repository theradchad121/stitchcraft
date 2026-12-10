// Optional local development/PWA preview. The shipped HTML does not need this server.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const dist=path.resolve(__dirname,'../dist');
const types={'.html':'text/html; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json; charset=utf-8'};
const server=http.createServer((req,res)=>{
  const requested=(req.url||'/').split('?')[0];
  const relative=requested==='/'?'StitchCraft.html':decodeURIComponent(requested).replace(/^\/+/,'');
  const file=path.resolve(dist,relative);
  if(!file.startsWith(dist+path.sep)){res.writeHead(403);res.end('Forbidden');return;}
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('Not found');return;}
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-store');
  res.end(fs.readFileSync(file));
});
server.listen(Number(process.env.PORT||8767),'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${server.address().port}/`));
