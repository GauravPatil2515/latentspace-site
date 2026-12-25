import http from 'node:http';
import {homedir} from 'node:os';
import {join,resolve,extname} from 'node:path';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import book from '../api/book.js';
const storage = join(homedir(),'.latentspace','ml-2027');
const root = resolve('dist-site');
const mime = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
http.createServer(async (req,res)=>{
  try {
    let path = new URL(req.url,'http://localhost').pathname;
    if(path==='/api/book'){
      const origin=req.headers.origin;
      if (/^http:\/\/(localhost|127\.0\.0\.1):(4173|8714)$/.test(origin)) {
        res.setHeader('Access-Control-Allow-Origin',origin);
        res.setHeader('Vary','Origin');
        res.setHeader('Access-Control-Allow-Headers','Content-Type');
        res.setHeader('Access-Control-Allow-Methods','POST');
        if(req.method==='OPTIONS') return res.writeHead(204).end();
      }
      let raw='';
      for await (const part of req) {
        raw+=part;
        if(raw.length>1024) return res.writeHead(413).end();
      }
      try {req.body=JSON.parse(raw || '{}')} catch {return res.writeHead(400).end()}
      req.localSave=async(id,data)=>{
        await mkdir(storage,{recursive:true,mode:0o700});
        await writeFile(join(storage,id+'.json'),data,{mode:0o600});
      };
      return await book(req,res);
    }
    if(path==='/book') path='/book/';
    if(path.endsWith('/')) path+='index.html';
    const file=resolve(root,'.'+decodeURIComponent(path));
    if(!file.startsWith(root+'/')) return res.writeHead(404).end();
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(data);
  } catch {res.writeHead(404).end()}
}).listen(8715,'127.0.0.1',()=>console.log('http://127.0.0.1:8715/book/'));
