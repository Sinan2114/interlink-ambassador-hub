import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createPreviewServer } from '../scripts/mock-preview.mjs';

test('isolated local mock preview replaces the network client and protects private paths',async()=>{
  const server=await createPreviewServer({role:'member'});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port;
  try {
    const index=await fetch(base);
    assert.equal(index.status,200);
    assert.match(index.headers.get('content-security-policy'),/connect-src 'none'/);
    assert.match(index.headers.get('content-security-policy'),/worker-src 'none'/);
    const html=await index.text();
    assert.match(html,/LOCAL MOCK PREVIEW — MEMBER/);
    assert.ok(html.indexOf('/__preview__/bootstrap.js') < html.indexOf('src="app.js"'));
    const config=await (await fetch(base+'/config.js')).text();
    assert.match(config,/example\.invalid/);assert.match(config,/mock-only/);
    const app=await (await fetch(base+'/app.js')).text();
    assert.match(app,/\.\/__preview__\/mock-supabase\.js/);
    assert.doesNotMatch(app,/https:\/\/esm\.sh\/\@supabase\/supabase-js/);
    assert.match(await (await fetch(base+'/__preview__/bootstrap.js')).text(),/"role":"member"/);
    assert.match(await (await fetch(base+'/__preview__/mock-supabase.js')).text(),/createClient/);
    for (const path of ['/.git/config','/package.json','/LICENSE','/tests/browser/mock-supabase.js','/schema.sql','/sw.js','/recovery.js']) {
      assert.equal((await fetch(base+path)).status,404,path);
    }
    assert.equal((await fetch(base,{method:'POST'})).status,405);
    assert.equal((await fetch(base,{headers:{Origin:'https://example.invalid'}})).status,403);
  } finally {server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});
test('invalid preview roles fail closed',async()=>{await assert.rejects(createPreviewServer({role:'root'}),/Role must be/);});
