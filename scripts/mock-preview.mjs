// Loopback-only development preview. Production files and account records are never modified.
import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { resolve, dirname, basename, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDefault = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const roles = new Set(['guest', 'member', 'admin']);
const publicFiles = new Set([
  'index.html','privacy.html','terms.html','offline.html','theme.css','manifest.webmanifest',
  'icon-192.png','icon-512.png','social-preview.png','account.js','admin.js','app.js',
  'automation.js','captcha.js','community.js','community18.js','growth.js','health.js',
  'i18n.js','launch.js','learning.js','personal20.js','program19.js','static-theme.js','ui.js'
]);
const contentTypes = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'};
const clientImport = 'https://esm.sh/@supabase/supabase-js@2.49.4';
const appTag = '<script type="module" src="app.js"></script>';
const policy = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; manifest-src 'self'; connect-src 'none'; frame-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

function replaceExactlyOnce(source, original, replacement) {
  if (source.split(original).length !== 2) throw new Error('Preview integration point changed; refusing to serve an unmocked application.');
  return source.replace(original, replacement);
}

export async function createPreviewServer({ root = rootDefault, role = 'guest' } = {}) {
  if (!roles.has(role)) throw new Error('Role must be guest, member, or admin.');
  root = await realpath(root);
  const checkedFile = async (name) => {
    const path = resolve(root, name);
    const actual = await realpath(path);
    if (actual !== path) throw new Error('Symlinked preview files are not served.');
    return readFile(path);
  };
  // Fail closed before listening if the production integration changes.
  const index = await checkedFile('index.html');
  const app = await checkedFile('app.js');
  const mock = await checkedFile('tests/browser/mock-supabase.js');
  replaceExactlyOnce(index.toString(), appTag, appTag);
  replaceExactlyOnce(app.toString(), clientImport, './__preview__/mock-supabase.js');

  return createServer(async (req, res) => {
    const finish = (status, body, type = 'text/plain; charset=utf-8') => {
      res.writeHead(status, {'Content-Type':type,'Content-Security-Policy':policy,
        'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store'});
      res.end(req.method === 'HEAD' ? undefined : body);
    };
    if (!['GET','HEAD'].includes(req.method)) return finish(405,'Read-only preview.');
    const host = req.headers.host;
    const expectedHost = '127.0.0.1:' + req.socket.localPort;
    if (host !== expectedHost || (req.headers.origin && req.headers.origin !== 'http://' + expectedHost)) return finish(403,'Local requests only.');
    try {
      const path = new URL(req.url, 'http://127.0.0.1').pathname;
      if (path === '/__preview__/bootstrap.js') {
        return finish(200,'window.__hubTest = '+JSON.stringify({role,mode:'closed',maintenance:false})+';','text/javascript; charset=utf-8');
      }
      if (path === '/__preview__/mock-supabase.js') return finish(200,mock,'text/javascript; charset=utf-8');
      if (path === '/config.js') return finish(200,"export const url = 'https://example.invalid'; export const publishableKey = 'mock-only';",'text/javascript; charset=utf-8');
      if (path === '/captcha-config.js') return finish(200,"export const turnstileSiteKey = '';",'text/javascript; charset=utf-8');
      if (path === '/pwa.js') return finish(200,'// Service worker deliberately disabled in local preview.','text/javascript; charset=utf-8');
      const name = path === '/' ? 'index.html' : path.slice(1);
      if (!publicFiles.has(name) || basename(name) !== name) return finish(404,'Not part of the preview.');
      let body = await checkedFile(name);
      if (name === 'index.html') {
        let html = replaceExactlyOnce(body.toString(), appTag, '<script src="/__preview__/bootstrap.js"></script>'+appTag);
        html = replaceExactlyOnce(html,'<body>','<body><div id="mock-preview-banner" role="status" style="padding:12px;text-align:center;background:#fff1bd;color:#291d00">LOCAL MOCK PREVIEW — '+role.toUpperCase()+' role · synthetic data only · changes are not saved</div>');
        body = html;
      }
      if (name === 'app.js') body = replaceExactlyOnce(body.toString(),clientImport,'./__preview__/mock-supabase.js');
      return finish(200,body,contentTypes[extname(name)]);
    } catch {
      return finish(404,'Preview resource unavailable; check local files.');
    }
  });
}

async function main() {
  const args = process.argv.slice(2);
  let role = 'guest', port = 4174;
  for (let i=0;i<args.length;i++) {
    if (args[i] === '--role') role = args[++i];
    else if (args[i] === '--port') port = Number(args[++i]);
    else throw new Error('Usage: npm run preview:mock -- [--role guest|member|admin] [--port 4174]');
  }
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Choose a port from 1024 to 65535.');
  const server = await createPreviewServer({role});
  server.on('error',error=>{console.error('Preview error:',error.message);process.exitCode=1;});
  server.listen(port,'127.0.0.1',()=>console.log('Local mock preview ('+role+'): http://127.0.0.1:'+port+'/ — Ctrl+C to stop'));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error=>{console.error(error.message);process.exitCode=1;});
}
