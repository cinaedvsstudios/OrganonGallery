/* AI Personality Wizard — shared ten-module interface. */
(function(){
'use strict';
const engine=window.OrganonPersonalityEngine,identityLibrary=window.OrganonPersonaIdentity;
let traits=[],traitDetails={},currentModule=null;
let step=0,level=null,manualState={},automaticSettings={},autoSeed=0,profile=null,fullSettings=null,variationSeed=0,displayName='Custom personality';
let customText={},profileSignature=null,generatedPrompt='';
let personaAge='',genderChoice='',customGender='',nationalityCode='',customNationality='',regionalBackground='',culturalExpression='',expressionDefault='',identityInitialized=false;
const nationalityLabel=()=>identityLibrary.byCode(nationalityCode)?.label||(nationalityCode==='custom'?customNationality:'');
const identityValues=()=>engine.normalizeIdentity({age:personaAge,gender:genderChoice==='custom'?customGender:genderChoice,nationality:nationalityLabel(),nationality_code:identityLibrary.byCode(nationalityCode)?.code,regional_background:regionalBackground,cultural_expression:culturalExpression});
function initializeIdentity(){
 if(identityInitialized)return;
 const i=identityLibrary.initial(engine.random(engine.seed()));
 displayName=i.name;personaAge=String(i.age);genderChoice=i.gender;nationalityCode=i.code;regionalBackground=i.region;culturalExpression=expressionDefault=i.expression;identityInitialized=true;
}
function updateExpression(){
 const next=identityLibrary.expression(nationalityCode,customNationality,regionalBackground);
 if(culturalExpression===expressionDefault)culturalExpression=next;
 else if(expressionDefault&&culturalExpression.startsWith(expressionDefault))culturalExpression=next+culturalExpression.slice(expressionDefault.length);
 expressionDefault=next;
}

const neutral=()=>({values:[50,50,50,50,50],point:{x:0,y:0},manual:false});
function chosen(){return engine.manualIds(level)}
function selectModule(){
 currentModule=engine.modules().find(m=>m.module_id===chosen()[step]);
 traits=currentModule.traits.map((t,i)=>({...t,color:engine.colors[i],description:t.short}));
 traitDetails=Object.fromEntries(traits.map(t=>[t.id,{icon:engine.iconAliases[t.icon]||t.icon,detail:t.detail,example:t.example}]));
 const state=manualState[currentModule.module_id]||(manualState[currentModule.module_id]=neutral());
 values=state.values.slice();point={...state.point};manual=state.manual;
}
function saveCurrent(){manualState[currentModule.module_id]={values:values.slice(),point:{...point},manual}}
function configurationSignature(){return JSON.stringify([level,autoSeed,chosen().map(id=>[id,manualState[id]?.values||neutral().values,customText[id]||''])])}
function buildProfile(reuseAuto){
 initializeIdentity();
 const configured=Object.fromEntries(Object.entries(manualState).map(([id,s])=>[id,s.values]));
 fullSettings=engine.fillSettings(level,configured,autoSeed,reuseAuto?automaticSettings:{});
 automaticSettings=Object.fromEntries(Object.entries(fullSettings).filter(([id])=>!chosen().includes(id)));
 variationSeed=engine.seed();
 profile=engine.generate({tier:level,settings:fullSettings,seed:variationSeed,auto_seed:autoSeed,display_name:displayName,custom_text:customText,identity:identityValues()});
 generatedPrompt=profile.context.runtime_prompt;profileSignature=configurationSignature();
}
const escapeText=v=>String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function art(id,cls='pw-art'){const svg=window.OrganonIcons?.make(id,{theme:'dark',animated:true})||'';return '<span class="'+cls+'" aria-hidden="true">'+svg.replace(/<title>[\s\S]*?<\/title>/g,'')+'</span>'}
const cx=250,cy=176,r=119,angles=Array.from({length:5},(_,i)=>-Math.PI/2+i*Math.PI*2/5);
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
const levels=[{n:3,label:'Basic',icon:'compass'},{n:5,label:'Intermediate',icon:'puzzle'},{n:8,label:'Advanced',icon:'workflow'},{n:10,label:'Comprehensive',icon:'decision'}];
let values=[50,50,50,50,50],point={x:0,y:0},manual=false;
function traitButton(t,cls,body,style=''){
 return '<button type="button" class="'+cls+'" data-pw-trait="'+t.id+'" aria-label="About '+t.label+'" aria-haspopup="dialog" title="'+escapeText(t.description)+'" '+style+'>'+body+'</button>';
}
function wheelMarkup(){
 const positions=[[50,6],[86,36],[73,92],[27,92],[14,36]];
 const buttons=traits.map((t,i)=>traitButton(t,'pw-wheel-trait',art(traitDetails[t.id].icon)+'<span>'+t.label+'</span>','style="--trait:'+t.color+';left:'+positions[i][0]+'%;top:'+positions[i][1]+'%"')).join('');
 const gradient=traits.map((t,i)=>t.color+' '+(i*100/traits.length)+'%').concat(traits[0].color+' 100%').join(',');
 return '<div class="pw-wheel-wrap"><div class="pw-wheel-colors" style="--wheel-gradient:conic-gradient(from 0deg,'+gradient+')"></div><svg class="pw-wheel" viewBox="0 0 500 352" role="img" aria-label="'+escapeText(currentModule.title)+' blending wheel. Independent accessible sliders below.">'+[1,2,3].map(n=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*n/3)+'" fill="none" stroke="white" stroke-opacity=".27"/>').join('')+'<circle data-handle cx="'+(cx+point.x*r)+'" cy="'+(cy+point.y*r)+'" r="10" fill="white" stroke="#181919" stroke-width="3"/></svg>'+buttons+'</div>';
}
function showLevels(container){
 container.innerHTML='<section class="personality-wizard"><div class="pw-panel"><div class="pw-heading"><h2>Level of control</h2></div><p class="pw-caption">Choose how many of the ten personality modules you want to configure yourself.</p><div class="pw-levels" role="group" aria-label="Level of control">'+levels.map(t=>'<label class="pw-level"><input type="radio" name="pw-level" value="'+t.n+'" '+(level===t.n?'checked':'')+'>'+art(t.icon,'pw-level-art')+'<span><strong>'+t.label+'</strong><span class="pw-level-detail">'+t.n+' of 10 modules · '+(t.n===10?'Full control':(10-t.n)+' automatically configured')+'</span><span class="pw-level-bars" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i'+(i<t.n?' class="selected"':'')+'></i>').join('')+'</span></span></label>').join('')+'</div><div class="pw-actions"><button type="button" class="button primary" data-pw-next '+(level===null?'disabled':'')+'>'+art('progress')+'Next →</button></div></div></section>';
 const next=container.querySelector('[data-pw-next]');
 container.querySelectorAll('input[name=pw-level]').forEach(s=>s.addEventListener('change',()=>{const nextLevel=Number(s.value);if(level!==nextLevel){automaticSettings={};autoSeed=engine.seed();profile=null}level=nextLevel;next.disabled=false}));
 next.addEventListener('click',()=>{if(level!==null){step=0;showWheel(container)}});
}
function showWheel(container){
 selectModule();
 container.innerHTML='<section class="personality-wizard"><div class="pw-panel"><div class="pw-heading"><div><h2>'+escapeText(currentModule.title)+'</h2><p class="pw-caption">'+levels.find(t=>t.n===level).label+' · Module '+(step+1)+' of '+level+'</p></div><button class="button" type="button" data-pw-reset>'+art('iteration')+'Reset</button></div><p class="pw-caption">Drag the point to blend characteristics, or adjust each slider independently.</p>'+wheelMarkup()+'<div class="pw-mode"><span data-pw-mode></span><span>0–100 per characteristic</span></div>'+traits.map((t,i)=>'<div class="pw-row" style="--trait:'+t.color+'"><div class="pw-label"><span class="pw-dot"></span>'+traitButton(t,'pw-trait-label',art(traitDetails[t.id].icon)+'<span>'+t.label+'</span><span class="pw-info-mark" aria-hidden="true">i</span>')+'</div><input class="pw-slider" id="pw-'+t.id+'" aria-label="'+t.label+'" type="range" min="0" max="100" step="1" value="'+values[i]+'"><output class="pw-value" for="pw-'+t.id+'"></output></div>').join('')+'<div class="pw-actions"><button type="button" class="button" data-pw-back>'+art('compass')+'← Back</button><button type="button" class="button" data-pw-custom aria-haspopup="dialog" title="Add your own conversational instructions to this module">'+art('note-taking')+'<span data-pw-custom-label></span></button><button type="button" class="button primary" data-pw-next>'+art(step===level-1?'delivery':'progress')+(step===level-1?'Generate personality':'Next →')+'</button></div></div><dialog class="pw-detail-dialog" aria-labelledby="pw-detail-title"><div class="pw-detail-header"><div class="pw-detail-art"></div><h2 id="pw-detail-title"></h2><button type="button" class="pw-detail-close" aria-label="Close characteristic details" title="Close">×</button></div><p class="pw-detail-short"></p><p class="pw-detail-text"></p><h3>Example behaviour</h3><p class="pw-detail-example"></p></dialog><dialog class="pw-detail-dialog pw-custom-dialog" aria-labelledby="pw-custom-title"><div class="pw-detail-header">'+art('note-taking')+'<h2 id="pw-custom-title">Custom text — '+escapeText(currentModule.title)+'</h2><button type="button" class="pw-detail-close" data-pw-custom-close aria-label="Close custom text">×</button></div><p class="pw-caption">Add any extra instructions for how this personality should respond.</p><textarea class="pw-custom-text" aria-label="Custom instructions for '+escapeText(currentModule.title)+'" placeholder="Type your own personality instructions here…"></textarea><div class="pw-actions"><button type="button" class="button primary" data-pw-custom-done>Done</button></div></dialog></section>';
 const root=container.querySelector('.personality-wizard'),svg=root.querySelector('.pw-wheel'),handle=svg.querySelector('[data-handle]'),sliders=[...root.querySelectorAll('input[type=range]')],outputs=[...root.querySelectorAll('output')];
 window.OrganonCharacterHints?.mount(root,currentModule);
 function sync(){sliders.forEach((s,i)=>{s.value=values[i];s.style.setProperty('--fill',values[i]+'%');outputs[i].textContent=values[i]+'%'});handle.setAttribute('cx',cx+point.x*r);handle.setAttribute('cy',cy+point.y*r);handle.style.opacity=manual?'.45':'1';root.querySelector('[data-pw-mode]').textContent=manual?'Custom slider configuration':'Wheel configuration';}
 function blend(x,y){const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}point={x,y};manual=false;values=angles.map(a=>clamp(50+50*(x*Math.cos(a)+y*Math.sin(a))));sync()}
 function move(e){const matrix=svg.getScreenCTM();if(!matrix)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const s=p.matrixTransform(matrix.inverse());blend((s.x-cx)/r,(s.y-cy)/r)}
 svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();svg.setPointerCapture(e.pointerId);move(e)});
 svg.addEventListener('pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))move(e)});
 sliders.forEach((s,i)=>s.addEventListener('input',()=>{values[i]=clamp(Number(s.value));manual=true;sync()}));
 const dialog=root.querySelector('.pw-detail-dialog:not(.pw-custom-dialog)');
 let trigger=null;
 root.querySelectorAll('[data-pw-trait]').forEach(button=>button.addEventListener('click',()=>{
  const t=traits.find(t=>t.id===button.dataset.pwTrait),d=traitDetails[t.id];trigger=button;
  dialog.querySelector('.pw-detail-art').innerHTML=art(d.icon);
  dialog.querySelector('#pw-detail-title').textContent=t.label;
  dialog.querySelector('.pw-detail-short').textContent=t.description;
  dialog.querySelector('.pw-detail-text').textContent=d.detail;
  dialog.querySelector('.pw-detail-example').textContent=d.example;
  dialog.showModal();
 }));
 dialog.querySelector('.pw-detail-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>trigger?.focus());
 const customButton=root.querySelector('[data-pw-custom]'),customDialog=root.querySelector('.pw-custom-dialog'),customField=customDialog.querySelector('.pw-custom-text'),moduleId=currentModule.module_id;
 function customLabel(){const filled=Boolean(customText[moduleId]?.trim());customButton.querySelector('[data-pw-custom-label]').textContent=filled?'Edit custom text':'Add custom text';customButton.classList.toggle('pw-has-custom',filled)}
 customLabel();
 customButton.addEventListener('click',()=>{customField.value=customText[moduleId]||'';customDialog.showModal();customField.focus()});
 customField.addEventListener('input',()=>{customText[moduleId]=customField.value;customLabel()});
 customDialog.querySelector('[data-pw-custom-close]').addEventListener('click',()=>customDialog.close());
 customDialog.querySelector('[data-pw-custom-done]').addEventListener('click',()=>customDialog.close());
 customDialog.addEventListener('close',()=>customButton.focus());
 root.querySelector('[data-pw-reset]').addEventListener('click',()=>blend(0,0));root.querySelector('[data-pw-back]').addEventListener('click',()=>{saveCurrent();if(step>0){step--;showWheel(container)}else showLevels(container)});root.querySelector('[data-pw-next]').addEventListener('click',()=>{saveCurrent();if(step<level-1){step++;showWheel(container)}else{if(!profile||profileSignature!==configurationSignature())buildProfile(true);showResult(container)}});sync();
}
function searchField(id,label,value,placeholder){
 return '<div class="pw-search-field"><label for="'+id+'">'+label+'</label><div class="pw-search-box"><input id="'+id+'" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="'+id+'-options" autocomplete="off" value="'+escapeText(value)+'" placeholder="'+placeholder+'"><button type="button" class="pw-search-toggle" aria-label="Show '+label.toLowerCase()+' options" title="Show options">▾</button><div class="pw-search-options" id="'+id+'-options" role="listbox" hidden></div></div></div>';
}
function identityMarkup(){
 const country=identityLibrary.byCode(nationalityCode);
 const label=country?country.label+(country.label===country.country?'':' ('+country.country+')'):nationalityCode==='custom'?'Custom':'';
 return '<div class="pw-location-row">'+searchField('pw-nationality','Nationality',label,'Search nationality…')+searchField('pw-region','Regional background',regionalBackground,'Search or type a region…')+'</div><label class="pw-nationality-custom" '+(nationalityCode==='custom'?'':'hidden')+'>Custom nationality <input type="text" data-pw-custom-nationality value="'+escapeText(customNationality)+'" placeholder="Specify nationality or fictional background"></label><label class="pw-cultural-label">Language and cultural expression <textarea data-pw-cultural rows="3" placeholder="Describe the language and cultural expression…">'+escapeText(culturalExpression)+'</textarea></label>';
}
function bindSearch(root,id,items,getValue,onSelect,onFreeText){
 const input=root.querySelector('#'+id),wrap=input.closest('.pw-search-box'),menu=wrap.querySelector('.pw-search-options'),toggle=wrap.querySelector('.pw-search-toggle');
 let results=[],active=-1;
 function close(){menu.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1}
 function open(query){
  results=items(query);active=-1;menu.replaceChildren();
  for(let i=0;i<results.length;i++){
   const item=results[i],button=document.createElement('button');button.type='button';button.id=id+'-opt-'+i;button.setAttribute('role','option');button.setAttribute('aria-selected','false');button.tabIndex=-1;button.textContent=item.display||item.label;
   button.addEventListener('pointerdown',e=>e.preventDefault());button.addEventListener('click',()=>select(i));menu.appendChild(button)
  }
  if(!results.length){const empty=document.createElement('div');empty.className='pw-search-empty';empty.textContent=onFreeText?'Type your own region.':'No matches.';menu.appendChild(empty)}
  menu.hidden=false;input.setAttribute('aria-expanded','true');
 }
 function select(i){const item=results[i];if(!item)return;onSelect(item);input.value=getValue();close()}
 function move(i){if(!results.length)return;active=(i+results.length)%results.length;Array.from(menu.querySelectorAll('[role=option]')).forEach((el,j)=>el.setAttribute('aria-selected',String(j===active)));const selected=menu.querySelector('#'+id+'-opt-'+active);if(selected){input.setAttribute('aria-activedescendant',selected.id);selected.scrollIntoView({block:'nearest'})}}
 input.addEventListener('focus',()=>{input.select();open('')});
 input.addEventListener('input',()=>open(input.value));
 input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(menu.hidden)open('');move(active<0?(e.key==='ArrowDown'?0:results.length-1):active+(e.key==='ArrowDown'?1:-1))}else if(e.key==='Enter'){e.preventDefault();if(active>=0)select(active);else if(onFreeText){onFreeText(input.value);input.value=getValue();close()}else if(results.length)select(0)}else if(e.key==='Escape'){input.value=getValue();close()}});
 input.addEventListener('blur',()=>{if(onFreeText&&input.value!==getValue())onFreeText(input.value);input.value=getValue();close()});
 toggle.addEventListener('pointerdown',e=>e.preventDefault());toggle.addEventListener('click',()=>{if(menu.hidden){input.focus();open('')}else close()});
 return {input,refresh(){input.value=getValue();close()}};
}
function showResult(container){
 const count=profile.modules.reduce((n,m)=>n+m.selected_instructions.length,0);
 container.innerHTML='<section class="personality-wizard"><div class="pw-panel"><div class="pw-heading"><h2>Generated personality</h2></div><p class="pw-caption">'+level+' manually configured · '+(10-level)+' automatically configured · '+count+' selected instructions</p><label class="pw-name">Personality name <input type="text" data-pw-name maxlength="100" value="'+escapeText(displayName)+'"></label><div class="pw-identity-row"><label>Age <input type="number" min="0" step="1" inputmode="numeric" data-pw-age placeholder="Optional" value="'+escapeText(personaAge)+'"></label><label>Gender <select data-pw-gender aria-label="Gender"><option value="">Not specified</option><option value="male" '+(genderChoice==='male'?'selected':'')+'>Male</option><option value="female" '+(genderChoice==='female'?'selected':'')+'>Female</option><option value="custom" '+(genderChoice==='custom'?'selected':'')+'>Custom</option></select></label><label class="pw-custom-gender" '+(genderChoice==='custom'?'':'hidden')+'>Custom gender <input type="text" data-pw-custom-gender value="'+escapeText(customGender)+'" placeholder="Specify gender"></label></div>'+identityMarkup()+'<p class="pw-caption">Edit the final personality directly below. Generating another variation replaces the text.</p><textarea class="pw-result" aria-label="Editable personality prompt"></textarea><div class="pw-actions pw-result-actions"><button type="button" class="button" data-pw-back>'+art('compass')+'← Back</button><button type="button" class="button" data-pw-regenerate>'+art('iteration')+'Generate another variation</button><button type="button" class="button primary" data-pw-copy>'+art('prompt')+'Copy prompt</button><button type="button" class="button primary" data-pw-download>'+art('delivery')+'Download JSON</button></div><p class="pw-caption" role="status" data-pw-status></p><details class="pw-generated-settings"><summary>View all ten module settings</summary><div>'+engine.modules().map(m=>{const p=profile.modules.find(x=>x.id===m.module_id);return '<div class="pw-summary-module"><strong>'+escapeText(m.title)+' · '+p.configuration+'</strong><span>'+m.traits.map(t=>escapeText(t.label)+': '+p.settings[t.id]).join(' · ')+'</span></div>'}).join('')+'</div></details><p class="pw-caption">Psychology-informed conversational preferences, not a psychological assessment.</p></div></section>';
 const root=container.querySelector('.personality-wizard'),field=root.querySelector('.pw-result'),status=root.querySelector('[data-pw-status]');
 field.value=profile.context.runtime_prompt;
 function savePrompt(){profile.context.runtime_prompt=field.value;profile.context.prompt_edited=field.value!==generatedPrompt}
 field.addEventListener('input',savePrompt);
 function rename(){
  const old=profile.display_name;displayName=root.querySelector('[data-pw-name]').value;
  const name=displayName.trim().slice(0,100)||'Custom personality',prefix='AI personality: '+old+'\n';
  const replaceHeader=text=>text.startsWith(prefix)?'AI personality: '+name+'\n'+text.slice(prefix.length):text;
  generatedPrompt=replaceHeader(generatedPrompt);
  field.value=replaceHeader(field.value);profile.display_name=name;savePrompt();
 }
 root.querySelector('[data-pw-name]').addEventListener('input',rename);
 const ageField=root.querySelector('[data-pw-age]'),genderField=root.querySelector('[data-pw-gender]'),customGenderField=root.querySelector('[data-pw-custom-gender]');
 function updateIdentity(){
  const previous=engine.identityBlock(profile.identity);
  personaAge=ageField.value;genderChoice=genderField.value;customGender=customGenderField.value;
  customGenderField.closest('label').hidden=genderChoice!=='custom';
  const identity=identityValues(),next=engine.identityBlock(identity),header='AI personality: '+profile.display_name+'\n\n';
  const oldPrefix=header+previous,newPrefix=header+next;
  const replaceIdentity=text=>text.startsWith(oldPrefix)?newPrefix+text.slice(oldPrefix.length):text;
  generatedPrompt=replaceIdentity(generatedPrompt);
  field.value=replaceIdentity(field.value);profile.identity=identity;savePrompt();
 }
 ageField.addEventListener('input',updateIdentity);
 genderField.addEventListener('change',()=>{updateIdentity();if(genderChoice==='custom')customGenderField.focus()});
 customGenderField.addEventListener('input',updateIdentity);
 const culturalField=root.querySelector('[data-pw-cultural]'),customNationalityField=root.querySelector('[data-pw-custom-nationality]');
 const countryDisplay=()=>{const c=identityLibrary.byCode(nationalityCode);return c?c.label+(c.label===c.country?'':' ('+c.country+')'):nationalityCode==='custom'?'Custom':''};
 function syncCulture(){updateExpression();culturalField.value=culturalExpression;updateIdentity()}
 function setRegion(value){regionalBackground=String(value).trim();syncCulture()}
 const regionSearch=bindSearch(root,'pw-region',q=>identityLibrary.search((identityLibrary.byCode(nationalityCode)?.regions||[]).map(label=>({label})),q),()=>regionalBackground,item=>setRegion(item.label),setRegion);
 bindSearch(root,'pw-nationality',q=>[...identityLibrary.search(identityLibrary.catalogue,q).map(c=>({...c,display:c.label+(c.label===c.country?'':' ('+c.country+')')})),{code:'custom',label:'Custom…'}],countryDisplay,item=>{
  if(item.code===nationalityCode)return;
  nationalityCode=item.code;
  customNationalityField.closest('label').hidden=nationalityCode!=='custom';
  regionalBackground=identityLibrary.byCode(nationalityCode)?.regions[0]||'';
  regionSearch.refresh();syncCulture();
  if(nationalityCode==='custom')customNationalityField.focus();
 });
 customNationalityField.addEventListener('input',()=>{customNationality=customNationalityField.value;syncCulture()});
 culturalField.addEventListener('input',()=>{culturalExpression=culturalField.value;updateIdentity()});
 root.querySelector('[data-pw-back]').addEventListener('click',()=>{savePrompt();step=level-1;showWheel(container)});
 root.querySelector('[data-pw-regenerate]').addEventListener('click',()=>{buildProfile(true);showResult(container)});
 root.querySelector('[data-pw-copy]').addEventListener('click',async()=>{savePrompt();try{await navigator.clipboard.writeText(field.value);status.textContent='Prompt copied.'}catch{field.focus();field.select();let ok=false;try{ok=document.execCommand('copy')}catch{}status.textContent=ok?'Prompt copied.':'Prompt selected. Press Ctrl+C.'}});
 root.querySelector('[data-pw-download]').addEventListener('click',()=>{savePrompt();const blob=new Blob([JSON.stringify(profile,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=(profile.display_name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'personality')+'.json';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);status.textContent='JSON download requested.'});
}
function mount(container){
 const result=engine?.validate();
 if(!result?.ok||!identityLibrary){container.textContent='The personality bank could not be loaded. Refresh the Gallery and try again.';console.error('Organon personality bank',result);return}
 showLevels(container)
}
window.OrganonPersonalityWizard={mount};
})();
