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

 // R08/R09/R11/B09: real Gallery navigation, framework and combined ZIP.
 await page.goto(origin+'/#ai-templates');
 await page.locator('.ai-module-family').first().waitFor();
 assert.equal(await page.locator('.ai-module-family').count(),4);
 assert.equal(await page.locator('[data-basket-template]').count(),17);
 await page.evaluate(()=>window.OrganonBasket.clear());
 await page.locator('[data-basket-template="CORE-MANIFEST"]').click();
 await page.goto(origin+'/#ai-template/CORE-MANIFEST');
 await page.locator('.ai-module-detail').waitFor();
 await page.goto(origin+'/#design-templates');
 await page.locator('[data-add-design="basic-site"]').click();
 await page.locator('[data-add-design="image-carousel"]').click();
 await page.goto(origin+'/#template-icons/analytics');
 await page.locator('#il-add-basket').click();
 assert.equal(await page.locator('.il-theme-btn,#il-global-theme').count(),0);
 const initialIconTheme=await page.locator('.icon-library').getAttribute('data-theme');
 await page.locator('#ai-theme').click();
 await page.locator('.icon-library[data-theme="'+(initialIconTheme==='dark'?'light':'dark')+'"]').waitFor();
 assert.equal(await page.locator('#ai-theme').count(),1);
 await page.locator('#il-add-basket').click();
 await page.goto(origin+'/#ai-wizard');
 await page.evaluate(()=>localStorage.removeItem('organon-framework-wizard-v1'));
 await page.reload();
 await page.locator('.ai-environment-provider[data-stage="current"]').waitFor();
 for(const [name,value] of [['provider','chatgpt'],['account','free'],['storage','local-manual'],['mode','native'],['outcomes','build'],['detail','guided']]){
  const input=page.locator('input[name="'+name+'"][value="'+value+'"]');
  await input.click();
 }
 await page.locator('#ai-add-framework:enabled').waitFor();
 assert.equal(await page.locator('.ai-environment[data-stage="complete"]').count(),3);
 await page.reload();
 await page.locator('#ai-add-framework:enabled').waitFor();
 assert.ok(await page.locator('input[name="detail"][value="guided"]').isChecked());
 await page.locator('#ai-add-framework').click();
 await page.goto(origin+'/#project-prompt');
 await page.locator('#ob-download:enabled').waitFor();
 assert.equal(await page.locator('.ob-asset-count').textContent(),'6');
 await page.locator('input[name="kind"][value="presentation"]').click();
 await page.locator('#ob-goal').fill('Browser acceptance example');
 await page.reload();
 await page.locator('#ob-download:enabled').waitFor();
 assert.equal(await page.locator('#ob-goal').inputValue(),'Browser acceptance example');
 await page.locator('[data-remove="analytics-2"]').click();
 await page.locator('#ob-download:enabled').waitFor();
 assert.equal(await page.locator('.ob-asset-count').textContent(),'5');
 const promptText=await page.locator('#ob-prompt').inputValue();
 assert.match(promptText,/Browser acceptance example/);
 assert.match(promptText,/visual reference for the presentation/);
 const displayedFiles=(await page.locator('#ob-files').textContent()).split('\n').sort();
 const pendingCombined=page.waitForEvent('download');await page.locator('#ob-download').click();
 const combined=await pendingCombined;assert.equal(combined.suggestedFilename(),'organon-project-package.zip');
 const combinedPath=path.join(output,'combined.zip'),combinedDir=path.join(output,'combined');
 await combined.saveAs(combinedPath);
 execFileSync('python',['-m','zipfile','-e',combinedPath,combinedDir]);
 const combinedManifest=JSON.parse(fs.readFileSync(path.join(combinedDir,'MANIFEST.json'),'utf8'));
 assert.equal(combinedManifest.items.length,5);
 assert.deepEqual(combinedManifest.items.map(x=>x.type).sort(),['ai-template','design','element','framework','icon']);
 assert.deepEqual(combinedManifest.files.slice().sort(),displayedFiles);
 assert.equal(fs.readFileSync(path.join(combinedDir,'PROJECT-PROMPT.txt'),'utf8'),promptText);
 for(const file of combinedManifest.files)assert.ok(fs.existsSync(path.join(combinedDir,file)),file);
 page.once('dialog',d=>d.accept());await page.locator('#ob-clear').click();
 await page.getByText('No assets selected.',{exact:true}).waitFor();
 assert.equal(await page.locator('.ob-asset-count').textContent(),'0');
 console.log('Passed grouped templates, wizard cascade/persistence and mixed basket ZIP/prompt checks.');
 // R17–R21: public Workspace source chooser, example progress and actual draft recovery.
 await page.goto(origin+'/ai-resources/workspace.html');
 await page.locator('[data-source-option="url"]').click();
 assert.ok(await page.locator('#source-url-panel').isVisible());
 await page.locator('[data-source-option="paste"]').click();
 assert.ok(await page.locator('#source-paste-panel').isVisible());
 assert.ok(!(await page.locator('#source-url-panel').isVisible()));
 await page.locator('#try-example').click();
 await page.locator('#project-metrics').waitFor({state:'visible'});
 assert.match(await page.locator('#project-metrics').textContent(),/1Completed phasesDiscoveryCurrent phase6Uncompleted phases1Revision/);
 await page.locator('#answer-text').fill('Draft acceptance example');
 await page.locator('input[name="answer-option"][value="volunteers"]').click();
 await page.locator('#next-question').click();
 await page.locator('input[name="answer-option"][value="agenda"]').click();
 await page.reload();
 await page.locator('#try-example').click();
 assert.equal(await page.locator('#answer-text').inputValue(),'Draft acceptance example');
 assert.ok(await page.locator('input[name="answer-option"][value="volunteers"]').isChecked());
 await page.locator('#next-question').click();
 assert.ok(await page.locator('input[name="answer-option"][value="agenda"]').isChecked());
 await page.locator('.tab[data-view="plan"]').click();
 assert.equal(await page.locator('.phase').count(),7);
 await page.locator('#source>summary').click();
 await page.locator('[data-source-option="paste"]').click();
 await page.locator('#source-json').fill('not valid JSON');
 await page.locator('#source-paste').click();
 assert.match(await page.locator('#status').textContent(),/did not return valid JSON/);
 assert.ok(await page.locator('#project').isVisible());
 console.log('Passed Workspace source selection, actual progress, draft restoration and invalid-import retention.');

 // R07/R12/R22/R23: all methodology content remains reachable and solution links work.
 await page.goto(origin+'/#ai-method');
 await page.locator('.org-method-tabs').waitFor();
 assert.equal(await page.locator('.org-method-tabs button').count(),5);
 assert.equal(await page.locator('.org-method-section section.ai-panel').count(),10);
 await page.getByRole('button',{name:'Framework comparisons',exact:true}).click();
 await page.locator('.ai-double-diamond').waitFor({state:'visible'});
 await page.getByRole('button',{name:'Education and programmes',exact:true}).click();
 await page.locator('[data-method="0"]').click();
 assert.match(await page.locator('#org-method-detail').textContent(),/4 institutions or programmes/);
 await page.getByRole('button',{name:'Startup outcomes',exact:true}).click();
 await page.getByText('Pipedrive:',{exact:true}).waitFor({state:'visible'});
 await page.goto(origin+'/#ai-wizard');
 await page.locator('.org-preparation-steps').waitFor();
 assert.equal(await page.locator('.org-preparation-steps>div').count(),3);
 await page.locator('.ai-setup-panel details summary').click();
 assert.ok(await page.locator('.ai-setup-panel details .ai-document').isVisible());
 await page.goto(origin+'/#ai-solutions');
 assert.equal(await page.locator('.ai-solution-card').count(),14);
 assert.equal(await page.locator('.ai-solution-family').count(),4);
 await page.goto(origin+'/#ai-workflows');
 assert.equal(await page.locator('.org-workflow-flow').count(),6);
 await page.locator('a[href="#ai-solutions/SOL-011"]').click();
 await page.locator('#SOL-011[open]').waitFor({state:'visible'});
 console.log('Passed methodology section access, chart, setup, 14 solutions and six linked workflows.');

 // R55 — all Personality Wizard levels, manual edits, identity, clipboard and JSON.
 await page.context().grantPermissions(['clipboard-read','clipboard-write']);
 for(const tier of [3,5,8,10]){
  await page.goto(origin+'/#ai-personality-wizard');await page.reload();
  await page.locator('input[name="pw-level"][value="'+tier+'"]').check();
  await page.locator('[data-pw-next]').click();
  for(let i=0;i<tier;i++){
   await page.locator('.pw-slider').first().waitFor();
   assert.equal(await page.locator('.pw-slider').count(),5);
   assert.match(await page.locator('.pw-heading .pw-caption').textContent(),new RegExp('Module '+(i+1)+' of '+tier));
   if(i===0){
    await page.locator('.pw-slider').first().fill('87');
    assert.equal(await page.locator('.pw-value').first().textContent(),'87%');
    await page.locator('.pw-trait-label').first().click();
    await page.locator('.pw-detail-dialog[open]').waitFor();
    assert.ok((await page.locator('.pw-detail-example').textContent()).trim());
    await page.locator('.pw-detail-dialog[open] .pw-detail-close').click();
    await page.locator('[data-pw-custom]').click();
    await page.locator('.pw-custom-text').fill('Use clear arithmetic.');
    await page.locator('[data-pw-custom-done]').click();
    await page.locator('[data-pw-back]').click();
    await page.locator('[data-pw-next]').click();
    assert.equal(await page.locator('.pw-slider').first().inputValue(),'87');
   }
   await page.locator('[data-pw-next]').click();
  }
  await page.locator('.pw-result').waitFor();
  assert.match(await page.locator('.pw-result').inputValue(),/Use clear arithmetic/);
  await page.locator('[data-pw-name]').fill('QA profile '+tier);
  await page.locator('[data-pw-age]').fill('42');
  await page.locator('[data-pw-gender]').selectOption('custom');
  await page.locator('[data-pw-custom-gender]').fill('Fictional identity');
  await page.locator('#pw-nationality').fill('Germany');
  await page.locator('#pw-nationality').press('ArrowDown');
  await page.locator('#pw-nationality').press('Enter');
  await page.locator('#pw-region').fill('Test region');
  await page.locator('#pw-region').press('Enter');
  await page.locator('[data-pw-cultural]').fill('Plain English');
  await page.locator('[data-pw-regenerate]').click();
  const basePrompt=await page.locator('.pw-result').inputValue();
  assert.match(basePrompt,/Age: 42/);assert.match(basePrompt,/Fictional identity/);assert.match(basePrompt,/Test region/);
  assert.match(basePrompt,/Plain English/);
  const edited=basePrompt+'\nQA manual edit.';
  await page.locator('.pw-result').fill(edited);
  await page.locator('[data-pw-copy]').click();
  await page.getByText('Prompt copied.',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),edited);
  const pending=page.waitForEvent('download');await page.locator('[data-pw-download]').click();
  const download=await pending;assert.equal(download.suggestedFilename(),'qa-profile-'+tier+'.json');
  const file=path.join(output,'persona-'+tier+'.json');await download.saveAs(file);
  const profile=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.equal(profile.modules.length,10);
  assert.equal(profile.questionnaire.selected_tier,tier);
  assert.equal(profile.modules.filter(m=>m.configuration==='manual').length,tier);
  assert.equal(profile.identity.age,42);assert.equal(profile.identity.nationality_code,'DE');
  assert.equal(profile.context.runtime_prompt,edited);assert.equal(profile.context.prompt_edited,true);
  assert.equal(profile.modules.find(m=>m.id==='reasoning_style').settings.analytical,87);
 }
 console.log('Personality browser: all four levels, custom text, identity, clipboard and JSON passed.');
 await require('./gallery-audit.cjs')(page,root,origin);
 assert.deepEqual(errors,[]);
 console.log('All four gallery downloads and desktop/mobile standalone controls passed. Pocket Panel native popup HTML also passed.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();server.kill();fs.rmSync(output,{recursive:true,force:true});});
