const icons = {grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',website:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',app:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',extension:'<path d="M9 3h6v5c5-3 6 4 2 4h-2v8H9v-4c-5 3-7-4-3-4h3z"/>',desktop:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M8 21h8M12 16v5"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',spark:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',fullscreen:'<path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>',mobile:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',tablet:'<rect x="3" y="2" width="18" height="20" rx="2"/><path d="M11 18h2"/>',back:'<path d="m14 6-6 6 6 6"/>',check:'<path d="m5 12 4 4 10-10"/>'};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.grid}</svg>`;
const themes = window.ORGANON_PALETTES;
const templates = window.ORGANON_CATALOG;
const categories=[['all','grid','All templates'],['website','website','Websites & Web apps'],['database','database','Databases'],['extension','extension','Chrome extensions'],['dashboard','desktop','Dashboards'],['elements','extension','Elements'],['saved','heart','Saved templates']];
let saved;try{saved=new Set(JSON.parse(localStorage.getItem('organon-saved')||'[]'))}catch{saved=new Set()}
let category='all',search='',sort='featured',selectedTheme='original',device='desktop';
let galleryPaletteState;
const main=document.querySelector('#main');
let selectedStyle={...window.ORGANON_STYLES.default};
const elementSettings=new Map();
function elementSettingsFor(t){
 if(!window.OrganonElementConfig.schema(t.kind).length)return null;
 if(!elementSettings.has(t.id))elementSettings.set(t.id,window.OrganonElementConfig.normalize(t.kind));
 return elementSettings.get(t.id);
}
function previewUrl(t){
 const params=new URLSearchParams({kind:t.kind,theme:selectedTheme,template:t.id,appearance:JSON.stringify(selectedStyle)});
 const settings=elementSettingsFor(t);if(settings)params.set('element_config',JSON.stringify(settings));
 return './previews/demo.html?'+params;
}
function elementConfigMarkup(t){
 const settings=elementSettingsFor(t);if(!settings)return '';
 return '<details class="element-config" id="element-config" hidden><summary>Element configuration</summary><div class="element-config-fields">'+window.OrganonElementConfig.schema(t.kind).map(f=>{
  const id='element-option-'+f.key,v=settings[f.key];
  if(f.type==='checkbox')return '<label class="element-config-check" for="'+id+'"><input id="'+id+'" data-element-setting="'+f.key+'" type="checkbox" '+(v?'checked':'')+'>'+f.label+'</label>';
  if(f.type==='range')return '<label for="'+id+'">'+f.label+' <output id="'+id+'-value">'+v+'</output><input id="'+id+'" data-element-setting="'+f.key+'" type="range" min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" value="'+v+'"></label>';
  if(f.type==='text')return '<label for="'+id+'">'+f.label+'<input id="'+id+'" data-element-setting="'+f.key+'" type="url" placeholder="https://…" value="'+String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'"></label>';
  return '<label for="'+id+'">'+f.label+'<select id="'+id+'" data-element-setting="'+f.key+'">'+f.choices.map(([value,label])=>'<option value="'+value+'" '+(String(value)===String(v)?'selected':'')+'>'+label+'</option>').join('')+'</select></label>';
 }).join('')+'</div></details>';
}
function bindElementConfig(t,frame){
 const box=document.querySelector('#element-config');if(!box)return;
 box.querySelectorAll('[data-element-setting]').forEach(input=>{
  if(input.type==='range')input.oninput=()=>document.querySelector('#'+input.id+'-value').textContent=input.value;
  input.onchange=()=>{
   const value=input.type==='checkbox'?input.checked:input.type==='range'?Number(input.value):input.value;
   elementSettings.set(t.id,window.OrganonElementConfig.normalize(t.kind,{...elementSettingsFor(t),[input.dataset.elementSetting]:value}));
   if(input.type==='url')input.value=elementSettingsFor(t)[input.dataset.elementSetting];
   frame.src=previewUrl(t);
  };
 });
}
function syncElementFullscreen(){
 const panel=document.querySelector('#preview-panel'),config=document.querySelector('#element-config'),btn=document.querySelector('#fullscreen span');
 const active=!!panel&&(document.fullscreenElement===panel||panel.classList.contains('element-fullscreen'));
 if(config)config.hidden=!active;if(btn)btn.textContent=active?'Exit fullscreen':'Fullscreen';
}
function syncPreview(){const frame=document.querySelector('#preview');if(!frame)return;frame.contentWindow.postMessage({type:'organon-theme',theme:selectedTheme},location.protocol==='file:'?'*':location.origin);frame.contentWindow.postMessage({type:'organon-style',settings:selectedStyle},location.protocol==='file:'?'*':location.origin)}
function persist(){try{localStorage.setItem('organon-saved',JSON.stringify([...saved]))}catch{}}
function toggleSaved(id){if(saved.has(id))saved.delete(id);else saved.add(id);persist();nav();return saved.has(id)}
window.OrganonSaved={has:id=>saved.has(id),toggle:toggleSaved};
function notify(message){const el=document.querySelector('#toast');el.textContent=message;el.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.classList.remove('show'),3000)}
const galleryNavOpen={design:true,ai:false,learning:false};
function nav(){
 const id=location.hash.slice(1),activeAI=id.startsWith("ai-template/")?"ai-templates":id.startsWith("ai-course/")?"ai-courses":id==="ai-google-workspace"?"ai-workspace":id;
 const aiIds=["ai-templates","ai-wizard","ai-solutions","ai-workflows"],learningIds=["ai-method","ai-courses","ai-recommendations"],prompt=id==="project-prompt"||id==="ai-prompt",iconPage=id==="template-icons";
 const isDesign=!id||id==="design-templates"||iconPage||templates.some(t=>t.id===id);
 if(isDesign)galleryNavOpen.design=true;if(aiIds.includes(activeAI))galleryNavOpen.ai=true;if(learningIds.includes(activeAI))galleryNavOpen.learning=true;
 const categoryButton=([key,ico,label])=>`<button class="nav-item ${(key==='saved'?id==='saved-templates':isDesign&&!iconPage&&category===key)?'active':''}" data-category="${key}" ${(key==='saved'?id==='saved-templates':isDesign&&!iconPage&&category===key)?'aria-current="page"':''}>${icon(ico)}<span>${label}</span><span class="count">${key==='all'?templates.length:key==='saved'?saved.size:templates.filter(t=>t.category===key).length}</span></button>`;
 const routeButton=(key,ico,label,active=activeAI===key,count="")=>`<button class="nav-item ${active?'active':''}" data-route="${key}" ${active?'aria-current="page"':''}>${icon(ico)}<span>${label}</span>${count?'<span class="count">'+count+'</span>':''}</button>`;
 const resources=window.OrganonAIResources?.links||[];
 const group=(key,label,contents)=>`<details class="gallery-nav-group" data-nav-group="${key}" ${galleryNavOpen[key]?'open':''}><summary>${label}</summary><div>${contents}</div></details>`;
 const resourceGroup=ids=>ids.map(key=>resources.find(r=>r[0]===key)).filter(Boolean).map(r=>routeButton(...r)).join('');
 const design=categories.filter(r=>r[0]!=="saved").map(categoryButton).join("")+routeButton("template-icons","grid","Template Icons",iconPage,String(window.OrganonIcons?.all?.length||70));
 document.querySelector('#navigation').innerHTML=routeButton("ai-start","spark","Getting started")+categoryButton(categories.find(r=>r[0]==="saved"))+'<div class="nav-divider"></div>'+group("design","DESIGN TEMPLATES",design)+'<div class="nav-divider"></div>'+group("ai","AI TEMPLATES",resourceGroup(aiIds))+'<div class="nav-divider"></div>'+group("learning","LEARNING RESOURCES",resourceGroup(learningIds))+routeButton("ai-workspace","desktop","Organon Workspace")+routeButton("project-prompt","app","Project prompt",prompt);
 document.querySelectorAll('[data-nav-group]').forEach(d=>d.addEventListener('toggle',()=>galleryNavOpen[d.dataset.navGroup]=d.open));
 document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{category=b.dataset.category;search='';location.hash=category==='saved'?'saved-templates':'design-templates';delete document.documentElement.dataset.aiSection;delete document.documentElement.dataset.iconSection;delete document.documentElement.dataset.basketSection;renderGallery()});
 document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.route});
 window.OrganonBasket?.updateCount();
}

const lines='<div class="mini-line"></div><div class="mini-line short"></div>';
function newDesignMiniature(t){
 const k=t.kind;
 const tile=(n,cls='')=>Array.from({length:n},(_,i)=>'<i class="'+cls+'"></i>').join('');
 let shape='';
 switch(k){
 case 'commandPalette':shape='<div class="og2-mini command"><div class="og2-mini-search">⌕ Search commands</div><b>Open dashboard</b><span>Search records</span><span>Create note</span></div>';break;
 case 'floatingWindowManager':shape='<div class="og2-mini windows"><section><b>Notes　− □ ×</b>'+tile(3,'line')+'</section><section><b>Inspector　− □ ×</b>'+tile(2,'line')+'</section></div>';break;
 case 'resizableSplitWorkspace':shape='<div class="og2-mini split"><section><b>SOURCE</b>'+tile(4,'line')+'</section><em>↔</em><section><b>PREVIEW</b>'+tile(3,'line')+'</section></div>';break;
 case 'dataRulesBuilder':shape='<div class="og2-mini rules"><b>Match ALL rules</b><div>Field　=　Value　×</div><div>Field　≠　Value　×</div><span>✓ 2 of 4 records match</span></div>';break;
 case 'interactiveFeatureTour':shape='<div class="og2-mini tour"><div>Home　Records　＋</div><section>'+tile(4,'line')+'</section><aside><b>2 / 4 · Search</b><span>Back　 Next →</span></aside></div>';break;
 case 'notificationCentre':shape='<div class="og2-mini notices"><section><b>✓ Success</b><span>Changes saved</span></section><section><b>! Warning</b><span>Review record</span></section><section><b>ⓘ Information</b></section></div>';break;
 case 'imageCarousel':shape='<div class="og2-mini carousel"><div><em>‹</em><section>◇</section><em>›</em></div><b>● ○ ○ ○</b></div>';break;
 case 'storyboardPlanner':shape='<div class="ogx-mini-strip">'+tile(4,'shot')+'</div><div class="ogx-mini-foot">'+tile(3,'line')+'</div>';break;
 case 'visualWorkflow':shape='<div class="ogx-mini-nodes"><b>START</b><em>⟶</em><b>ACT</b><em>⟶</em><b>END</b></div><div class="ogx-mini-foot">'+tile(2,'line')+'</div>';break;
 case 'knowledgePortal':shape='<div class="ogx-mini-doc"><aside>'+tile(6,'line')+'</aside><main><b>DOCUMENTATION</b>'+tile(6,'line')+'</main><aside>'+tile(4,'line')+'</aside></div>';break;
 case 'multiStepWizard':shape='<div class="ogx-mini-stepper"><i>1</i><span></span><i>2</i><span></span><i>3</i></div><div class="ogx-mini-form">'+tile(3,'field')+'</div>';break;
 case 'mapResultsExplorer':shape='<div class="ogx-mini-map"><aside>'+tile(3,'result')+'</aside><main><i class="pin p1">●</i><i class="pin p2">●</i><i class="pin p3">●</i></main></div>';break;
 case 'dataFieldMapper':shape='<div class="ogx-mini-mapcols"><aside>'+tile(4,'field')+'</aside><span>➜<br>➜<br>➜</span><aside>'+tile(4,'field')+'</aside></div>';break;
 case 'assetLibraryReview':shape='<div class="ogx-mini-library"><aside>'+tile(6,'shot')+'</aside><main>'+tile(3,'line')+'</main></div>';break;
 case 'smartFileUpload':shape='<div class="ogx-mini-drop"><strong>⇧</strong><span>DROP FILES</span></div><div class="ogx-mini-foot">'+tile(3,'line')+'</div>';break;
 case 'bottomSheetDrawer':shape='<div class="ogx-mini-device"><div class="ogx-mini-sheet"><b>≡</b>'+tile(2,'line')+'</div></div>';break;
 case 'contextualFloatingToolbar':shape='<div class="ogx-mini-editor">'+tile(5,'line')+'<div class="ogx-mini-toolbar">B　<i>I</i>　▣　⛓</div>'+tile(3,'line')+'</div>';break;
 case 'comparisonSlider':shape='<div class="ogx-mini-compare"><div></div><div></div><span>↔</span></div>';break;
 }
 return '<div class="mini ogx-mini"><div class="mini-bar"><i></i><i></i><i></i><span></span></div><div class="ogx-mini-stage ogx-mini-'+k+'">'+shape+'</div></div>';
}

function miniature(t){if(t.newUi)return newDesignMiniature(t);if(t.source||t.kind==='editorial')return `<img class="template-thumbnail" src="./thumbnails/${t.id}.png" alt="${t.name} layout" loading="lazy">`;const bar='<div class="mini-bar"><i></i><i></i><i></i><span></span></div>';
if(t.kind==='site')return `<div class="mini">${bar}<div class="mini-site-nav"><span class="mini-logo">◈ logo</span><span>Home &nbsp; About &nbsp; Services &nbsp; Contact</span></div><div class="mini-site-hero"><div><div class="mini-tag">LOREM IPSUM</div><div class="mini-title">Lorem ipsum<br>dolor sit amet.</div>${lines}<i class="mini-cta"></i></div><div class="mini-shape"></div></div><div class="mini-bottom"><i></i><i></i><i></i></div></div>`;
if(t.kind==='editorial')return `<div class="mini">${bar}<div class="mini-site-nav"><span class="mini-logo">◈ logo</span><span>Pages &nbsp; About &nbsp; Contact</span></div><div class="mini-editorial"><div><div class="mini-serif">Lorem ipsum.<br>Dolor sit amet.</div>${lines}<i class="mini-cta"></i></div><div class="mini-photo tall"><span>◇</span></div><div><div class="mini-serif small">Lorem ipsum.</div>${lines}<div class="mini-photo short-photo"><span>◇</span></div></div></div></div>`;
if(t.kind==='panorama')return `<div class="mini">${bar}<div class="mini-panorama"><div class="mini-float-nav">◈ logo <span>Projects &nbsp; Company &nbsp; News</span></div><div class="mini-panorama-title">Lorem ipsum dolor.<br>Consectetur adipiscing.</div><div class="mini-panorama-lines">Lorem ipsum dolor sit amet.</div><i class="mini-cta"></i></div></div>`;
if(t.kind==='navigation')return `<div class="mini">${bar}<div class="mini-app-body"><div class="mini-rail" style="width:65px;background:#344e7d">${'<i></i>'.repeat(6)}</div><div class="mini-work"><h3>Overview</h3>${lines.repeat(2)}<div style="height:65px;margin-top:14px;background:#f0f3f8;border:1px dashed #c3ccdc"></div></div></div></div>`;
if(t.kind==='gallery')return `<div class="mini">${bar}<div class="mini-element-grid">${'<i>◇</i>'.repeat(6)}</div></div>`;
if(t.kind==='controls')return `<div class="mini">${bar}<div class="mini-element-controls"><div class="mini-tabs">Overview &nbsp; Details &nbsp; Settings</div>${lines}<div class="mini-accordion">Lorem ipsum dolor?</div><div class="mini-accordion">Consectetur adipiscing?</div><div class="mini-accordion">Sed do eiusmod?</div></div></div>`;let content='';if(t.kind==='dashboard')content=`<h3>Your overview</h3><div class="mini-stats"><i></i><i></i><i></i></div><div class="mini-chart">${[35,60,45,80,65,90,70,100].map(h=>`<i style="height:${h}%"></i>`).join('')}</div>`;
if(t.kind==='board')content=`<h3>Project workspace</h3><div class="mini-kanban">${['TO DO','IN PROGRESS','DONE'].map((l,i)=>`<div><b>${l}</b>${'<i></i>'.repeat(i===1?2:3)}</div>`).join('')}</div>`;
if(t.kind==='table')content=`<h3>All records <span style="float:right;color:#8ab1a4">+ New</span></h3><table class="mini-table"><tr><td>NAME</td><td>STATUS</td><td>DATE</td></tr>${['Lorem ipsum','Dolor sit amet','Consectetur','Adipiscing'].map(l=>`<tr><td>${l}</td><td>● Active</td><td>Nov 20</td></tr>`).join('')}</table>`;
if(t.kind==='extension')return `<div class="mini" style="background:#faf8fc">${bar}<div class="mini-popup"><b>◈ Pocket Panel</b><p>Lorem ipsum dolor sit.</p>${['Enable extension','Show highlights','Quick actions'].map(l=>`<div class="mini-switch">${l}</div>`).join('')}<i class="mini-cta"></i>${lines}</div></div>`;
if(t.kind==='editor')content=`<h3>Untitled document</h3><div class="mini-editor"><aside></aside><div class="mini-document"><div style="font-size:9px;margin-bottom:10px;color:#696e86">Lorem ipsum dolor.</div>${lines.repeat(3)}</div></div>`;
return `<div class="mini">${bar}<div class="mini-app-body"><div class="mini-rail">${'<i></i>'.repeat(6)}</div><div class="mini-work">${content}</div></div></div>`}
function dots(){return `<span class="palette-dots" aria-label="${themes.length} color schemes">${themes.slice(0,4).map(th=>`<i style="background:${th.colors[0]}"></i>`).join('')}<span>+${themes.length-4}</span></span>`}
function card(t){return `<article class="card"><button class="card-art ${t.art}" data-open="${t.id}" aria-label="Preview ${t.name}">${miniature(t)}</button><div class="card-content"><div class="card-title-row"><button class="card-title" data-open="${t.id}">${t.name}</button><button class="favorite ${saved.has(t.id)?'saved':''}" data-save="${t.id}" aria-label="${saved.has(t.id)?'Unsave':'Save'} ${t.name}" aria-pressed="${saved.has(t.id)}">${saved.has(t.id)?'♥':'♡'}</button></div><p class="card-description">${t.description}</p><div class="card-meta"><span class="tag">${t.label}${t.ready?' · Ready':' · Study'}</span>${dots()}</div>${t.ready&&window.OrganonBasket?`<button type="button" class="button ob-add-card" data-add-design="${t.id}">＋ Add to basket</button>`:""}</div></article>`}
function filtered(){let list=templates.filter(t=>(category==='all'||(category==='saved'?saved.has(t.id):t.category===category))&&`${t.name} ${t.description} ${t.label}`.toLowerCase().includes(search.toLowerCase()));if(sort==='az')list.sort((a,b)=>a.name.localeCompare(b.name));if(sort==='ready')list.sort((a,b)=>Number(!!b.ready)-Number(!!a.ready));return list}
function bindCards(){document.querySelectorAll("[data-add-design]").forEach(b=>b.onclick=()=>{const t=templates.find(x=>x.id===b.dataset.addDesign);try{const r=window.OrganonBasket.addDesign(t,selectedTheme,selectedStyle,elementSettingsFor(t));notify(r.message)}catch(e){notify(e.message)}});document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>location.hash=b.dataset.open);document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{const id=b.dataset.save;toggleSaved(id);updateGrid()})}
function savedAiModules(){return (window.OrganonAIData?.catalogue?.modules||[]).filter(m=>saved.has('ai-template/'+m.id)&&`${m.title} ${m.purpose}`.toLowerCase().includes(search.toLowerCase()))}
const savedEscape=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function savedAiCard(m){const key='ai-template/'+m.id;return `<article class="card saved-ai-card"><div class="card-content"><div class="card-title-row"><button class="card-title" data-open="${savedEscape(key)}">${savedEscape(m.title)}</button><button type="button" class="favorite saved" data-save="${savedEscape(key)}" aria-label="Unsave ${savedEscape(m.title)}" aria-pressed="true">♥</button></div><p class="card-description">${savedEscape(m.purpose)}</p><div class="card-meta"><span class="tag">AI template · ${m.kind==='core'?'Core':'Optional'}</span></div><div class="saved-ai-actions"><a class="button" href="#${savedEscape(key)}">Read</a><a class="button" href="./ai-resources/templates/${savedEscape(m.file)}" download>Download MD</a><button type="button" class="button" data-add-saved-ai="${savedEscape(m.id)}">＋ Add to basket</button></div></div></article>`}
function updateGrid(){const list=filtered(),ai=category==='saved'?savedAiModules():[];const entries=[...list.map(t=>({name:t.name,html:card(t)})),...ai.map(m=>({name:m.title,html:savedAiCard(m)}))];if(sort==='az')entries.sort((a,b)=>a.name.localeCompare(b.name));document.querySelector('#template-grid').innerHTML=entries.length?entries.map(e=>e.html).join(''):'<div class="empty"><h2>No templates here yet.</h2><p>Try a different search or save a template using the heart.</p><button class="button" id="reset-filter">Show all templates</button></div>';document.querySelector('#result-count').textContent=`${entries.length} template${entries.length===1?'':'s'}`;document.querySelector('#reset-filter')?.addEventListener('click',()=>{category='all';search='';location.hash='design-templates';renderGallery()});bindCards();document.querySelectorAll('[data-add-saved-ai]').forEach(b=>b.onclick=()=>{const m=ai.find(v=>v.id===b.dataset.addSavedAi);if(!m)return;try{notify(window.OrganonBasket.addTemplate(m,window.OrganonAIData.sources[m.file]).message)}catch(e){notify(e.message)}})}
function renderGallery(){nav();const title=categories.find(c=>c[0]===category)[2];document.querySelector('#page-title').textContent=title==='All templates'?'Templates':title;document.querySelector('#top-download').hidden=true;main.innerHTML=`<div class="toolbar"><label class="search">${icon('search')}<input id="search" type="search" placeholder="Search templates…" aria-label="Search templates" value=""><kbd>/</kbd></label><div class="toolbar-end"><span class="result-count" id="result-count"></span><label class="sort-control"><select id="sort" aria-label="Sort templates"><option value="featured">Featured first</option><option value="az">Name: A–Z</option><option value="ready">Downloadable first</option></select></label></div></div><div class="grid" id="template-grid"></div>`;document.querySelector('#search').value=search;document.querySelector('#search').oninput=e=>{search=e.target.value;updateGrid()};document.querySelector('#sort').value=sort;document.querySelector('#sort').onchange=e=>{sort=e.target.value;updateGrid()};updateGrid()}
function downloadStem(t){return (t.category==='elements'?'additional-element-':'')+t.id}
function renderDetail(t){
 nav();document.querySelector('#page-title').textContent=t.name;
 const download=document.querySelector('#top-download');download.hidden=!t.ready;download.onclick=async e=>{e.preventDefault();download.disabled=true;download.textContent='Preparing ZIP…';try{const blob=await window.createStyledDownload(t.id,selectedTheme,selectedStyle,elementSettingsFor(t));const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=downloadStem(t)+'-'+selectedTheme+'.zip';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('ZIP includes build instructions, palette and style.')}catch(error){notify(error.message)}finally{download.disabled=false;download.textContent='Download ZIP'}};
 main.innerHTML=`<button class="back-button" id="back">${icon('back')} Back to collection</button>${t.ready&&window.OrganonBasket?'<button class="button primary" id="add-detail-basket">＋ Add customised template to basket</button>':t.ready?'':'<p class="study-caption">Interactive layout study. Download not available yet.</p>'}<section class="preview-panel" id="preview-panel" aria-label="Interactive template preview"><div class="preview-toolbar"><span class="preview-title">Live preview</span><div class="device-controls">${[['desktop','desktop','100%'],['tablet','tablet','768px'],['mobile','mobile','375px']].map(([id,ico,width])=>`<button class="device-button ${device===id?'active':''}" data-device="${id}" data-width="${width}" aria-label="${id} preview" aria-pressed="${device===id}" title="${id} preview">${icon(ico)}</button>`).join('')}</div><button class="button" id="fullscreen">${icon('fullscreen')} <span>Fullscreen</span></button></div><div class="preview-viewport"><iframe id="preview" title="${t.name} interactive preview" src="${previewUrl(t)}" allow="geolocation" sandbox="allow-scripts allow-same-origin allow-modals allow-downloads allow-forms${window.OrganonElementConfig.schema(t.kind).some(f=>f.key==='imageLink')?' allow-popups':''}"></iframe></div>${elementConfigMarkup(t)}</section>`;
 document.querySelector('#back').onclick=()=>{location.hash=''};
 const addButton=document.querySelector('#add-detail-basket');if(addButton)addButton.onclick=()=>{try{notify(window.OrganonBasket.addDesign(t,selectedTheme,selectedStyle,elementSettingsFor(t)).message)}catch(e){notify(e.message)}};
 const frame=document.querySelector('#preview');frame.style.width=device==='mobile'?'375px':device==='tablet'?'768px':'100%';frame.onload=syncPreview;bindElementConfig(t,frame);
 document.querySelectorAll('[data-device]').forEach(b=>b.onclick=()=>{device=b.dataset.device;frame.style.width=b.dataset.width;document.querySelectorAll('[data-device]').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',el===b)})});
 document.querySelector('#fullscreen').onclick=async()=>{const panel=document.querySelector('#preview-panel');if(panel.classList.contains('element-fullscreen')){panel.classList.remove('element-fullscreen');syncElementFullscreen();return}if(document.fullscreenElement){await document.exitFullscreen();return}try{if(!panel.requestFullscreen)throw Error('Unsupported');await panel.requestFullscreen()}catch{if(elementSettingsFor(t)){panel.classList.add('element-fullscreen');syncElementFullscreen()}else window.open(`${previewUrl(t)}`,'_blank','noopener')}};
 document.onfullscreenchange=syncElementFullscreen;
}
function renderPaletteMenu(){
 applyGalleryPalette();
 document.querySelector('#palette-name').textContent=themes.find(th=>th.id===selectedTheme).name;
 document.querySelector('#palette-options').innerHTML=themes.map(th=>`<button class="theme-option ${th.id===selectedTheme?'active':''}" data-theme="${th.id}" aria-pressed="${th.id===selectedTheme}" title="${th.colors.join(' · ')}"><span class="swatches">${th.colors.slice(0,4).map(c=>`<i style="background:${c}"></i>`).join('')}</span><span>${th.name}</span><span class="check">${th.id===selectedTheme?'✓':''}</span></button>`).join('');
 document.querySelectorAll('#palette-options [data-theme]').forEach(b=>b.onclick=()=>{selectedTheme=b.dataset.theme;const t=templates.find(t=>t.id===location.hash.slice(1));const frame=document.querySelector('#preview');if(frame){if(location.protocol==='file:')frame.src=previewUrl(t);else frame.contentWindow.postMessage({type:'organon-theme',theme:selectedTheme},location.origin)}renderPaletteMenu();document.querySelector('#palette-menu').open=false});
}
function renderProjectPrompt(){
 nav();document.querySelector('#page-title').textContent='Project prompt';document.querySelector('#top-download').hidden=true;
 main.innerHTML=`<section class="project-prompt-panel" aria-label="Start a project"><p>Download a template and any additional elements. Upload the ZIPs and your content to a new chat, then paste this prompt.</p><label for="project-prompt-text">Copy this prompt</label><textarea id="project-prompt-text" readonly spellcheck="false"></textarea><button class="button primary" id="copy-project-prompt">Copy project prompt</button><p class="prompt-note">You can give your project name, headings and content directly in the chat. Filling in PROJECT-BRIEF.md is optional. Answer “I'll provide it later” for details you do not have yet.</p></section>`;
 const field=document.querySelector('#project-prompt-text');
 field.value=`Please inspect the files I have uploaded. Open each ZIP and read BUILD-INSTRUCTIONS.md, any completed PROJECT-BRIEF.md, and its package manifest. These explain what to build and which questions apply.

Use my selected template as the foundation and integrate any additional-element packages. Preserve the supplied layout, styling and interactions, replacing placeholders with my headings and content.

Ask only necessary unanswered questions, including element placement or conflicting palettes/styles. I can provide missing details later. If you have enough information, start building the project without another confirmation. Clearly record anything still awaiting content or a connection.`;
 document.querySelector('#copy-project-prompt').onclick=async()=>{
  try{await navigator.clipboard.writeText(field.value);notify('Project prompt copied.');}
  catch{field.focus();field.select();let copied=false;try{copied=document.execCommand('copy')}catch{}notify(copied?'Project prompt copied.':'Prompt selected. Press Ctrl+C or use Copy.');}
 };
}
function route(){const id=location.hash.slice(1);if(id==='saved-templates')category='saved';else if(category==='saved'&&(id==='design-templates'||!id))category='all';const t=templates.find(t=>t.id===id);delete document.documentElement.dataset.iconSection;delete document.documentElement.dataset.basketSection;if((id==='basket'||id==='project-prompt'||id==='ai-prompt')&&window.OrganonBasket?.mount){delete document.documentElement.dataset.aiSection;document.documentElement.dataset.basketSection='true';nav();document.querySelector('#page-title').textContent=id==='basket'?'Basket':'Project prompt';document.querySelector('#top-download').hidden=true;window.OrganonBasket.mount(main,id==='basket'?'basket':'prompt')}else if(id==='template-icons'){delete document.documentElement.dataset.aiSection;document.documentElement.dataset.iconSection='true';nav();document.querySelector('#page-title').textContent='Template Icons';document.querySelector('#top-download').hidden=true;if(window.OrganonIconGallery)window.OrganonIconGallery.mount(main);else main.textContent='Template Icons could not be loaded. Refresh the page to try again.'}else if(window.OrganonAIResources?.match(id)){document.documentElement.dataset.aiSection='true';nav();document.querySelector('#page-title').textContent=window.OrganonAIResources.title(id);document.querySelector('#top-download').hidden=true;window.OrganonAIResources.render(id,main)}else{delete document.documentElement.dataset.aiSection;if(id==='project-prompt')renderProjectPrompt();else if(t)renderDetail(t);else renderGallery()}window.scrollTo(0,0)}
initializeGalleryPalette();renderPaletteMenu();document.addEventListener('click',e=>{const menu=document.querySelector('#palette-menu');if(!menu.contains(e.target))menu.open=false;const styleMenu=document.querySelector('#style-menu');if(!styleMenu.contains(e.target))styleMenu.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('#palette-menu').open=false;document.querySelector('#style-menu').open=false}});document.querySelector('#palette-menu').addEventListener('toggle',e=>{if(e.target.open)document.querySelector('#style-menu').open=false});document.querySelector('#style-menu').addEventListener('toggle',e=>{if(e.target.open)document.querySelector('#palette-menu').open=false});renderStyleMenu();window.addEventListener('hashchange',route);document.querySelector('#help-button').onclick=()=>document.querySelector('#about-dialog').showModal();document.querySelectorAll('.dialog-close').forEach(b=>b.onclick=()=>document.querySelector('#about-dialog').close());document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&document.querySelector('#search')){e.preventDefault();document.querySelector('#search').focus()}});route();

function renderStyleMenu(){const presets=window.ORGANON_STYLES.presets;const choices=(label,id,options)=>`<label>${label}<select id="${id}">${options.map(([value,name])=>`<option value="${value}">${name}</option>`).join('')}</select></label>`;document.querySelector('#style-options').innerHTML=`${choices('Style preset','style-preset',[...presets.map(p=>[p.id,p.name]),['custom','Custom']])}<div class="style-control-grid">${choices('Shape','style-shape',[['original','Original'],['square','Square'],['rounded','Rounded'],['circular','Circular / pill']])}${choices('Buttons','style-fill',[['solid','Solid colors'],['gradient','Gradients']])}${choices('Panels','style-panels',[['solid','Solid'],['translucent','Translucent']])}${choices('Icons','style-icons',[['colored','Colored emojis'],['outline','Outline symbols'],['none','No icons']])}</div><label>Border thickness <span id="border-label"></span><input id="style-border" type="range" min="1" max="4" step="1"></label><button class="button" id="reset-style">Reset style</button>`;function values(){for(const key of ['preset','shape','fill','panels','icons','border'])document.querySelector('#style-'+key).value=selectedStyle[key];document.querySelector('#style-name').textContent=presets.find(p=>p.id===selectedStyle.preset)?.name||'Custom';document.querySelector('#border-label').textContent=selectedStyle.border+'px'}function apply(){const t=templates.find(t=>t.id===location.hash.slice(1));const frame=document.querySelector('#preview');if(frame){if(location.protocol==='file:')frame.src=previewUrl(t);else syncPreview()}values()}document.querySelector('#style-preset').onchange=e=>{if(e.target.value==='custom')return;const p=presets.find(p=>p.id===e.target.value);selectedStyle={preset:p.id,shape:p.shape,fill:p.fill,panels:p.panels,border:p.border,icons:p.icons};apply()};for(const key of ['shape','fill','panels','icons','border'])document.querySelector('#style-'+key).addEventListener(key==='border'?'input':'change',e=>{selectedStyle[key]=key==='border'?+e.target.value:e.target.value;selectedStyle.preset='custom';apply()});document.querySelector('#reset-style').onclick=()=>{selectedStyle={...window.ORGANON_STYLES.default};apply()};values()}

// The gallery and template follow one palette unless the gallery is explicitly locked.

function initializeGalleryPalette(){
 galleryPaletteState={locked:false,palette:'original'};
 try{const saved=JSON.parse(localStorage.getItem('organon-gallery-palette')||'null');if(saved&&typeof saved.locked==='boolean'&&themes.some(p=>p.id===saved.palette))galleryPaletteState=saved}catch{}
 const checkbox=document.querySelector('#lock-site-theme');checkbox.checked=galleryPaletteState.locked;
 checkbox.addEventListener('change',()=>{if(checkbox.checked)galleryPaletteState.palette=document.documentElement.dataset.galleryPalette||selectedTheme;galleryPaletteState.locked=checkbox.checked;applyGalleryPalette();try{localStorage.setItem('organon-gallery-palette',JSON.stringify(galleryPaletteState))}catch{}});
}
function applyGalleryPalette(){
 if(!galleryPaletteState)return;
 const id=galleryPaletteState.locked?galleryPaletteState.palette:selectedTheme;
 const p=themes.find(t=>t.id===id)||themes[0],r=p.roles,html=document.documentElement;
 const mix=(a,b,weight)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*weight+parseInt(b.slice(i,i+2),16)*(1-weight)).toString(16).padStart(2,'0')).join('');
 const lum=color=>{const c=color.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
 const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 const ink=color=>contrast(color,'#111827')>contrast(color,'#ffffff')?'#111827':'#ffffff';
 const readable=(color,bg)=>{let result=color;for(let i=0;i<12&&contrast(result,bg)<4.5;i++)result=mix(result,ink(bg),.8);return result};
 const side=readable(r.primary,'#ffffff'),top=mix(r.secondary,'#111827',.2),bg=mix(p.tokens[1],p.tokens[2],.6),surface=p.tokens[1],soft=mix(r.secondary,surface,.16);
 const vars={bg,surface,field:p.tokens[1],text:p.tokens[3],muted:readable(p.tokens[4],surface),border:mix(r.tertiary,p.tokens[3],.52),primary:r.primary,'primary-ink':ink(r.primary),secondary:r.secondary,'secondary-ink':ink(r.secondary),soft,side,'side-ink':'#ffffff',top,'top-ink':ink(top),title:readable(r.tertiary,surface),link:readable(r.primary,surface),preview:p.tokens[2],hover:mix(r.secondary,surface,.24)};
 for(const [key,value] of Object.entries(vars))html.style.setProperty('--g-'+key,value);
 html.dataset.galleryPalette=p.id;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',side);
 if(!galleryPaletteState.locked)galleryPaletteState.palette=p.id;
}
