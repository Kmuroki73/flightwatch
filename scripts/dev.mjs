import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 5173);
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8' };
const map = {
  '/':'src/index.html','/index.html':'src/index.html','/assets/app.js':'src/app.js','/assets/app.css':'src/styles.css','/config.js':'public/config.js',
  '/robots.txt':'public/robots.txt','/sitemap.xml':'public/sitemap.xml','/manifest.webmanifest':'public/manifest.webmanifest','/songa-logo.svg':'public/songa-logo.svg','/songa-logo-64.png':'public/songa-logo-64.png','/songa-logo-192.png':'public/songa-logo-192.png','/songa-og.png':'public/songa-og.png'
};
http.createServer(async (req,res)=>{
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(url.pathname);
    const relative = map[pathname] || (pathname.startsWith('/assets/') ? null : (pathname.startsWith('/') && !pathname.includes('..') ? `public${pathname}` : null));
    let file;
    if (relative) file = path.join(ROOT,relative);
    else if (pathname === '/favicon.ico') file = path.join(ROOT,'public/songa-logo-64.png');
    else file = path.join(ROOT,'src/index.html');
    const data = await readFile(file);
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(data);
  } catch {
    res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');
  }
}).listen(port,()=>console.log(`Songa V40 development server: http://localhost:${port}`));
