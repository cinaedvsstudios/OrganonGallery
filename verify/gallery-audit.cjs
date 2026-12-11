const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');

module.exports=async function auditGallery(page,root,origin){
 const catalogue=JSON.parse(fs.readFileSync(path.join(root,'ai-resources/catalogue.json'),'utf8'));
 const routeOf=url=>new URL(url).hash.slice(1);
 const routes=[...new Set([...Object.values(catalogue.routes).map(routeOf),...catalogue.designsAndElements.map(x=>routeOf(x.page)),...catalogue.modules.map(x=>'ai-template/'+x.id),...catalogue.courses.map(x=>routeOf(x.page)),'saved-templates','template-icons/analytics'])];
 const missingFiles=new Set(),unknownRoutes=new Set(),overflow=[],missingTitles=[],genericTitles=[],emptyPages=[];
 const known=new Set([...routes,...catalogue.illustrations.map(x=>routeOf(x.page)),'ai-prompt']);
 const checkLocalLink=h=>{
  if(!h||h==='#')return;
  const u=new URL(h,origin+'/');if(u.origin!==origin)return;
  if(u.hash&&u.pathname==='/'){const id=u.hash.slice(1);if(!known.has(id)&&!id.startsWith('ai-course/')&&!id.startsWith('ai-solutions/'))unknownRoutes.add(id);}
  if(u.pathname!=='/'&&!fs.existsSync(path.join(root,decodeURIComponent(u.pathname))))missingFiles.add(u.pathname);
 };
 for(const width of [1280,375]){
  await page.setViewportSize({width,height:800});
  for(const route of routes){
   await page.goto(origin+'/#'+route);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const result=await page.evaluate(()=>{
    const visible=e=>e.getClientRects().length>0&&!e.closest('[inert]');
    const controls=[...document.querySelectorAll('button,a[href],summary,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=tab],[role=checkbox],[role=radio]')].filter(visible);
    const describe=e=>e.id||e.getAttribute('aria-label')||e.textContent.trim().slice(0,70)||e.tagName;
    return {scrollWidth:document.documentElement.scrollWidth,mainText:document.querySelector('#main')?.textContent.trim().length||0,links:[...document.querySelectorAll('a[href]')].map(e=>e.getAttribute('href')),missing:controls.filter(e=>!e.getAttribute('title')?.trim()&&!e.querySelector('title')?.textContent.trim()).map(describe),generic:controls.filter(e=>e.title==='Activate this control.').map(describe)};
   });
   if(result.scrollWidth>width+2)overflow.push({route,width,scrollWidth:result.scrollWidth});
   if(!result.mainText)emptyPages.push(route);
   if(result.missing.length)missingTitles.push({route,width,controls:[...new Set(result.missing)]});
   if(result.generic.length)genericTitles.push({route,width,controls:[...new Set(result.generic)]});
   result.links.forEach(checkLocalLink);
  }
 }
 console.log('Gallery route audit:',JSON.stringify({routes:routes.length,viewports:2,missingFiles:[...missingFiles],unknownRoutes:[...unknownRoutes],overflow,missingTitles,genericTitles,emptyPages}));
 assert.deepEqual(emptyPages,[]);
 assert.deepEqual(overflow,[],'Page-level horizontal overflow');
 assert.deepEqual([...missingFiles],[],'Missing local link destinations');
 assert.deepEqual([...unknownRoutes],[],'Unknown Gallery routes');
 assert.deepEqual(missingTitles,[],'Missing hover descriptions on visible controls');
 await page.goto(origin+'/#ai-start');
 await page.locator('.gallery-drawer-handle').click();
 assert.equal(await page.locator('.gallery-drawer-handle').getAttribute('aria-expanded'),'true');
 await page.locator('[data-route="ai-start"]').click();
 assert.equal(await page.locator('.gallery-drawer-handle').getAttribute('aria-expanded'),'false');
 await page.setViewportSize({width:1280,height:800});
};
