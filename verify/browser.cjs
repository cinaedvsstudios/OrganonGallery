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
 assert.deepEqual(errors,[]);
 console.log('All four gallery downloads and desktop/mobile standalone controls passed. Pocket Panel native popup HTML also passed.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();server.kill();fs.rmSync(output,{recursive:true,force:true});});
