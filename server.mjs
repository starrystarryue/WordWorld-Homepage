import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.argv[2] || 4173);
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
createServer(async (req,res) => {
  try {
    const route = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file = resolve(root,route === '/' ? 'index.html' : '.'+route);
    const type = types[extname(file).toLowerCase()];
    if (!file.startsWith(resolve(root)+sep) || !type) throw Error();
    const data = await readFile(file);
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'});
    res.end(data);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port,'127.0.0.1',()=>console.log('WordWorld   http://127.0.0.1:'+port));
