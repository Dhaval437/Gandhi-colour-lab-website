import {createServer} from 'node:http';
import {createReadStream,readFileSync} from 'node:fs';
import {stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {extname,resolve,sep} from 'node:path';

const root=fileURLToPath(new URL('./pages-dist/',import.meta.url));
const types={
  '.xml':'application/xml','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png',
  '.ico':'image/x-icon','.svg':'image/svg+xml','.woff2':'font/woff2',
  '.mp4':'video/mp4','.webm':'video/webm','.pdf':'application/pdf','.txt':'text/plain','.jpg':'image/jpeg'
};
const port=Number(process.argv[2]||4195);
const host='127.0.0.1';
const review=process.argv.includes('--review');
const headers=Object.fromEntries(
  readFileSync(resolve(root,'_headers'),'utf8').split('/favicon.ico')[0].trim().split(/\r?\n/).slice(1)
  .map(line=>{const colon=line.indexOf(':');return [line.slice(0,colon).trim(),line.slice(colon+1).trim()]})
);
// Local QA uses the same single-file restriction on the loopback origin.
headers['Content-Security-Policy']=headers['Content-Security-Policy'].replace(
  /connect-src [^;]+/, 'connect-src http://'+host+':'+port+'/media/reel.mp4 http://localhost:'+port+'/media/reel.mp4');
const testHeaders={'Cache-Control':'no-store','X-Robots-Tag':'noindex'};
createServer(async (req,res)=>{
  const end=(code)=>{
    res.writeHead(code,{...headers,'Content-Type':'text/html; charset=utf-8'});
    if(code===404 && req.method==='GET')return res.end(readFileSync(resolve(root,'404.html')));
    res.end();
  };
  if(req.headers.host!==host+':'+port && req.headers.host!=='localhost:'+port) return end(403);
  if(!['GET','HEAD'].includes(req.method)) return end(405);
  try{
    const url=new URL(req.url,`http://${host}:${port}`);
    let file=decodeURIComponent(url.pathname).slice(1)||'index.html';
    if(!/^[\w./-]+$/.test(file) || file.includes('..') || file.includes('/.')) return end(400);
    if (/^[a-z0-9-]+$/.test(file)) file+='.html';
    const testPage=review && /^qa\.(html|css|js)$/.test(file);
    const base=testPage?resolve(root,'../checks')+sep:root;
    const filename=resolve(base,file);
    if(!filename.startsWith(base)||!types[extname(filename)]) return end(404);
    const info=await stat(filename);
    if(!info.isFile())return end(404);
    let start=0,endAt=info.size-1;
    const wholeVideo=process.argv.includes('--whole-video') && file.endsWith('.mp4');
    const range=!wholeVideo && req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const response={...(testPage?testHeaders:headers),'Content-Type':types[extname(filename)],'Accept-Ranges':'bytes'};
    if(wholeVideo)delete response['Accept-Ranges'];
    if(range){
      start=Number(range[1]);
      if(range[2])endAt=Math.min(endAt,Number(range[2]));
      if(start>endAt){res.writeHead(416,{'Content-Range':'bytes */'+info.size});res.end();return}
      response['Content-Range']=`bytes ${start}-${endAt}/${info.size}`;
    }
    response['Content-Length']=endAt-start+1;
    res.writeHead(range?206:200,response);
    if(req.method==='HEAD'){res.end();return}
    const stream=createReadStream(filename,{start,end:endAt});
    stream.on('error',()=>res.destroy());
    res.on('close',()=>stream.destroy());
    stream.pipe(res);
  }catch{end(404)}
}).listen(port,host,()=>console.log(`Local preview  http://${host}:${port}/`));
