const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const output=fs.mkdtempSync(path.join(__dirname,'.browser-'));
const server=spawn('python',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
const origin='http://127.0.0.1:8765';
const palettes=JSON.parse(fs.readFileSync(path.join(root,'palettes.js'),'utf8').split('=').slice(1).join('=').trim().replace(/;$/,''));
const palette=palettes[1].id;
const urlFor=p=>origin+'/'+path.relative(root,p).split(path.sep).join('/');
let browser;
async function check(page,id){
 if(id==='overview'){
  const first=page.locator('.chart button').first();await first.waitFor();
  const before=await first.getAttribute('style');await page.locator('.period').selectOption('last');assert.notEqual(await first.getAttribute('style'),before);
 }else if(id==='workspace'){
  page.once('dialog',d=>d.accept('QA task'));await page.locator('#add-task').click();
  const card=page.locator('.task').filter({hasText:'QA task'});await card.waitFor();
  await card.locator('[data-move]').click();await page.locator('.column').nth(1).getByText('QA task',{exact:true}).waitFor();
 }else if(id==='data-room'){
  page.once('dialog',d=>d.accept('QA record'));await page.locator('#add-record').click();
  await page.locator('#record-search').fill('QA record');await page.getByText('QA record',{exact:true}).waitFor();
  await page.locator('[data-delete]').click();await page.getByText('No matching records.').waitFor();
  await page.locator('#schema').click();await page.locator('#info[open]').waitFor();await page.locator('#close-info').click();
 }else if(id==='pocket-panel'){
  const toggle=page.locator('[role="switch"]').first();await toggle.waitFor();const before=await toggle.isChecked();
  await toggle.click();assert.notEqual(await toggle.isChecked(),before);
  await page.locator('#quick-note').fill('QA note');await page.locator('#save-note').click();
  assert.match(await page.locator('#note-status').textContent(),/Note saved/);
 }
}
(async()=>{
 for(let i=0;i<50;i++){try{if((await fetch(origin)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1280,height:800},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 for(const id of ['overview','workspace','data-room','pocket-panel']){
  await page.goto(origin+'/#'+id);
  await page.locator('#top-download').waitFor({state:'visible'});
  await page.locator('#palette-menu summary').click();await page.locator('[data-theme="'+palette+'"]').click();
  const pending=page.waitForEvent('download');await page.locator('#top-download').click();const download=await pending;
  assert.equal(download.suggestedFilename(),id+'-'+palette+'.zip');
  const zipPath=path.join(output,id+'.zip');await download.saveAs(zipPath);
  execFileSync('python',['-m','zipfile','-e',zipPath,output]);
  const manifest=JSON.parse(fs.readFileSync(path.join(output,id,'TEMPLATE-MANIFEST.json'),'utf8'));assert.equal(manifest.selected_palette.id,palette);
  for(const width of [1280,375]){
   await page.setViewportSize({width,height:800});await page.goto(urlFor(path.join(output,id,'index.html')));await check(page,id);
  }
  if(id==='pocket-panel'){
   await page.goto(urlFor(path.join(output,id,'extension','index.html')));await check(page,id);
  }
  await page.setViewportSize({width:1280,height:800});
  console.log('Browser download and standalone interaction passed:',id);
 }

 // R51: the same dark-mode switch stays available on original template routes.
 await page.goto(origin+'/#ai-start');
 await page.locator('#ai-theme').waitFor();
 if(await page.locator('#ai-theme').getAttribute('aria-pressed')!=='true')await page.locator('#ai-theme').click();
 await page.goto(origin+'/#design-templates');
 await page.locator('#template-grid .card').first().waitFor();
 assert.equal(await page.locator('html').getAttribute('data-ai-dark'),'true');
 assert.equal(await page.locator('#main').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(16, 29, 46)');
 assert.equal(await page.locator('#template-grid .card').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(23, 40, 62)');
 await page.goto(origin+'/#basic-site');
 const frame=page.frameLocator('#preview');
 await frame.locator('html[data-theme]').waitFor();
 const chosen=await frame.locator('html').getAttribute('data-theme');
 await page.locator('#ai-theme').click();
 assert.equal(await page.locator('html').getAttribute('data-ai-dark'),'false');
 assert.equal(await frame.locator('html').getAttribute('data-theme'),chosen);
 await page.setViewportSize({width:375,height:800});
 await page.locator('#ai-theme').click();
 assert.equal(await page.locator('html').getAttribute('data-ai-dark'),'true');
 await page.goto(origin+'/#saved-templates');
 await page.locator('#ai-theme').waitFor({state:'visible'});
 assert.equal(await page.locator('html').getAttribute('data-ai-dark'),'true');
 await page.locator('#ai-theme').click();
 await page.setViewportSize({width:1280,height:800});
 // R52: restart one course without changing another course's stored progress.
 await page.evaluate(()=>localStorage.setItem('organon-ai-learning-v1',JSON.stringify({intro:{index:4,complete:true,practiceComplete:true,practiceIndex:2},templates:{index:3,complete:false,practiceComplete:false,practiceIndex:0}})));
 await page.goto(origin+'/#ai-courses');
 await page.reload();
 await page.locator('[data-restart-course="intro"]').waitFor();
 page.once('dialog',d=>d.accept());
 await page.locator('[data-restart-course="intro"]').click();
 await page.getByText('Module A · Slide 1',{exact:true}).waitFor();
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('organon-ai-learning-v1')));
 assert.deepEqual(progress.intro,{index:0,complete:false,practiceComplete:false,practiceIndex:0});
 assert.equal(progress.templates.index,3);
 await page.locator('#ai-slide-next').click();
 await page.getByText('Module A · Slide 2',{exact:true}).waitFor();
 page.once('dialog',d=>d.accept());
 await page.locator('[data-restart-course="intro"]').click();
 await page.getByText('Module A · Slide 1',{exact:true}).waitFor();
 // L02: recovered working command actions and exclusive window states.
 await page.goto(origin+'/#command-palette');
 const command=page.frameLocator('#preview');
 await command.locator('#og2-open').click();
 await command.locator('#og2-query').fill('Search records');
 await command.locator('#og2-query').press('Enter');
 await command.locator('#og2-record-query').fill('Beta');
 assert.equal(await command.locator('#og2-record-results').textContent(),'Beta');
 await command.locator('#og2-open').click();
 await command.locator('#og2-query').fill('Create note');
 await command.locator('#og2-query').press('Enter');
 await command.locator('#og2-note').fill('Recovery check');
 await page.goto(origin+'/#floating-window-manager');
 const windows=page.frameLocator('#preview');
 const first=windows.locator('.og2-window').first();
 await first.getByRole('button',{name:'Maximize',exact:true}).click();
 assert.match(await first.getAttribute('class'),/maximized/);
 await first.getByRole('button',{name:'Minimize',exact:true}).click();
 assert.match(await first.getAttribute('class'),/minimized/);
 assert.doesNotMatch(await first.getAttribute('class'),/maximized/);
 console.log('Passed Gallery dark mode, individual course restart, command actions and window-state checks.');
 assert.deepEqual(errors,[]);
 console.log('All four gallery downloads and desktop/mobile standalone controls passed. Pocket Panel native popup HTML also passed.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();server.kill();fs.rmSync(output,{recursive:true,force:true});});
