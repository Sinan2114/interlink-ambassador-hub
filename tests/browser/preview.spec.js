import {test,expect} from '@playwright/test';
import {once} from 'node:events';
import {createPreviewServer} from '../../scripts/mock-preview.mjs';

test('contributor preview starts in a synthetic member session without network requests',async({page})=>{
  const server=await createPreviewServer({role:'member'});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  const external=[];
  page.on('request',request=>{if(new URL(request.url()).origin!==origin)external.push(new URL(request.url()).origin);});
  try {
    await page.goto(origin);
    await expect(page.locator('#mock-preview-banner')).toContainText('MEMBER role');
    await expect(page.locator('#nav button[data-page="Dashboard"]')).toBeAttached();
    await expect(page.locator('#nav button[data-page="Admin"]')).toHaveCount(0);
    const key=await page.evaluate(async()=> (await import('/config.js')).publishableKey);
    expect(key).toBe('mock-only');
    expect(await page.evaluate(()=>window.__authCalls.length)).toBe(0);
    expect(external).toEqual([]);
  } finally {await page.goto('about:blank');server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});
