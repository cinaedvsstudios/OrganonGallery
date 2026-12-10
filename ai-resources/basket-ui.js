/* Basket and adaptive prompt presentation. */
(()=>{
"use strict";
const B=window.OrganonBasket;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const btn=(id,label,primary=false)=>'<button type="button" class="ob-button'+(primary?' primary':'')+'" id="'+id+'">'+label+'</button>';
const promptChoices={
 kind:{
 "":["Decide with my AI","Leave the final deliverable open. Explain the project in your chat and let the AI help determine the best output."],
 presentation:["Presentation / slide deck","Create a slide-based presentation. Use selected designs as visual references and adapt them to slides."],
 website:["Website / web app","Create a website or browser-based application, using selected layouts and applicable interactive features."],
 dashboard:["Dashboard / data tool","Create a dashboard, report interface or interactive tool for displaying and working with data."],
 document:["Document / training material","Create a written document, guide, reference resource or training material using the selected assets."],
 automation:["Automation / workflow","Create a repeatable process, automation or workflow using applicable selected resources."],
 other:["Another type of project","Choose this for a deliverable that does not fit the listed categories; describe it below or in the AI chat."]
 },
 base:{"":["Let my AI choose the main design","Ask the AI to identify the best main design from your selected templates if the choice is not already clear."]},
 elementUse:{
 adapt:["Include working features","Integrate the selected UI elements and their intended interactions when they are relevant and supported by your chosen output."],
 visual:["Use appearance only","Use the selected UI elements as visual references without requiring their interactive behaviour to work."]
 },
 iconUse:{
 relevant:["Use relevant illustrations only","Let the AI choose which selected illustrations support the content; preserve their chosen colours and appearance."],
 all:["Use all selected illustrations where possible","Ask the AI to include every selected illustration where appropriate and discuss any that cannot fit."]
 },
 frameworkUse:{
 manage:["Follow the project management framework","Use the selected Organon framework to guide project setup, decisions, documentation, progress and verification."],
 reference:["Use the framework as optional guidance","Let the AI use relevant framework material without requiring the full project management workflow."]
 }
};
const radio=(name,values,current)=>'<div class="ob-options">'+values.map(([id,label])=>{const [display,help]=promptChoices[name]?.[id]||[label,name==="base"?"Use this selected template as the main design foundation; use other selected designs as references.":"Select "+label+"."];return '<label class="ob-choice" title="'+esc(help)+'"><input type="radio" name="'+name+'" value="'+esc(id)+'" title="'+esc(help)+'" '+(current===id?"checked":"")+'><span>'+esc(display)+'</span></label>'}).join("")+'</div>';
function summary(items){return Object.keys(B.labels).filter(type=>items.some(i=>i.type===type)).map(type=>'<section class="ob-group"><h3>'+B.labels[type]+' <small>'+items.filter(i=>i.type===type).length+'</small></h3>'+items.filter(i=>i.type===type).map(i=>'<div class="ob-item"><span class="ob-type" aria-hidden="true">'+({design:"▣",element:"＋",icon:"◆","ai-template":"▤",framework:"▦"}[i.type])+'</span><div><strong>'+esc(i.title)+'</strong><small>'+esc(i.type==="icon"?i.settings.theme+" · "+i.settings.p+" / "+i.settings.a:i.theme?i.theme+" · "+(i.style?.preset||"Original"):i.type==="framework"?Object.keys(i.files).length+" files":i.file||"")+'</small></div><button type="button" class="ob-remove" data-remove="'+esc(i.key)+'" aria-label="Remove '+esc(i.title)+'">×</button></div>').join("")+'</section>').join("")}
function mount(host,mode="basket"){
 const wizard=mode==="prompt",{items,answers,revision,persistError}=B.snapshot();let ready=null;
 const has=t=>items.some(i=>i.type===t),designs=items.filter(i=>i.type==="design");
 if(!designs.some(i=>i.key===answers.base)){answers.base=designs.length===1?designs[0].key:"";B.setAnswer("base",answers.base)}
 host.innerHTML='<section class="ob-page"><header class="ob-hero"><div><small>ORGANON · FREE PROJECT PACKAGE</small><h2>'+(wizard?"Project prompt":"Your basket")+'</h2><p>'+(wizard?"Choose the desired result and how to use your selected assets.":"Combine templates, elements, icons and AI documents in one ZIP.")+'</p></div><div class="ob-count"><b>'+items.length+'</b> selected</div></header><div class="ob-layout"><section class="ob-panel ob-assets-panel"><div class="ob-panel-heading"><h3>Selected assets</h3><span class="ob-asset-count">'+items.length+'</span></div>'+(items.length?summary(items):'<p class="ob-empty">Your basket is empty. Add any downloadable design, icon or AI template to start.</p>')+'<div class="ob-actions ob-browse"><a class="ob-button" href="#design-templates">Browse designs</a><a class="ob-button" href="#template-icons">Browse icons</a><a class="ob-button" href="#ai-templates">AI templates</a></div></section><div class="ob-package-column">'+ (wizard?'<section class="ob-panel ob-summary-panel"><h3>Desired result</h3>'+radio("kind",B.kinds,answers.kind)+'<label for="ob-goal">Describe your project (optional)</label><textarea id="ob-goal" placeholder="Describe the subject, audience, content or other requirements…">'+esc(answers.goal)+'</textarea>'+(designs.length>1?'<h3>Main design</h3>'+radio("base",[["","Decide with my AI"],...designs.map(i=>[i.key,i.title])],answers.base):"")+(has("element")?'<h3>How should the AI use the additional elements?</h3>'+radio("elementUse",[["adapt","Integrate applicable interactions"],["visual","Use as visual references"]],answers.elementUse):"")+(has("icon")?'<h3>How should the AI use the illustrations?</h3>'+radio("iconUse",[["relevant","Use the relevant illustrations"],["all","Use all selected illustrations where appropriate"]],answers.iconUse):"")+(has("framework")?'<h3>How should the AI use the project framework?</h3>'+radio("frameworkUse",[["manage","Use the selected project management framework"],["reference","Use as optional guidance"]],answers.frameworkUse):"")+'</section>':'<section class="ob-panel ob-summary-panel"><h3>Package summary</h3><div class="ob-summary-stats"><div><strong>'+items.length+'</strong><small>Selected assets</small></div><div><strong>ZIP</strong><small>Package format</small></div><div><strong>Free</strong><small>Total cost</small></div></div><p>Includes your selected assets, their custom appearances and the project instructions.</p><a class="ob-button primary" href="#project-prompt">Customise project prompt →</a></section>')+'<section class="ob-panel ob-download-panel"><h3>'+(wizard?"Your generated prompt":"Download package")+'</h3><p id="ob-status" class="ob-status" role="status">'+esc(persistError||"Preparing exact package file list…")+'</p>'+(wizard?'<textarea id="ob-prompt" readonly spellcheck="false" aria-label="Generated project prompt"></textarea><div class="ob-actions">'+btn("ob-copy","Copy project prompt",true)+'</div>':"")+'<div class="ob-actions ob-download-action">'+btn("ob-download","↓ Download ZIP",true)+'</div><details class="ob-file-details"><summary>Exact files included</summary><pre id="ob-files"></pre></details></section></div></div></section>';
 const layout=host.querySelector(".ob-layout"),packageColumn=layout.querySelector(".ob-package-column");if(wizard){layout.classList.add("ob-prompt-layout");const desired=packageColumn.querySelector(".ob-summary-panel"),generated=packageColumn.querySelector(".ob-download-panel");layout.prepend(desired);layout.append(generated);packageColumn.remove()}else layout.prepend(packageColumn);
 const q=s=>host.querySelector(s),status=q("#ob-status"),downloadButton=q("#ob-download"),copyButton=q("#ob-copy");downloadButton.disabled=true;if(copyButton)copyButton.disabled=true;
 function refresh(){if(!ready||ready.revision!==B.snapshot().revision||!status.isConnected)return;const files=B.finalFiles(ready);q("#ob-files").textContent=items.length?Object.keys(files).join("\n"):"No package selected.";if(copyButton)q("#ob-prompt").value=files["PROJECT-PROMPT.txt"];downloadButton.disabled=!items.length;if(copyButton)copyButton.disabled=false;status.textContent=items.length?Object.keys(files).length+" files · "+items.length+" selected assets"+(persistError?" · "+persistError:""):"No assets selected."}
 host.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{B.remove(b.dataset.remove);mount(host,mode)});
 host.querySelectorAll("input[type=radio]").forEach(e=>e.onchange=()=>{B.setAnswer(e.name,e.value);refresh()});
 if(q("#ob-goal"))q("#ob-goal").oninput=e=>{B.setAnswer("goal",e.target.value);refresh()};
 downloadButton.onclick=()=>{if(!ready)return;try{status.textContent="ZIP requested · "+B.download(ready)+" files."}catch(e){status.textContent="Download failed: "+e.message}};
 if(copyButton)copyButton.onclick=async()=>{if(!ready||ready.revision!==B.snapshot().revision)return;const field=q("#ob-prompt");try{await navigator.clipboard.writeText(field.value);status.textContent="Project prompt copied."}catch{field.focus();field.select();let ok=false;try{ok=document.execCommand("copy")}catch{}status.textContent=ok?"Project prompt copied.":"Prompt selected. Press Ctrl+C."}};
 B.prepare().then(p=>{if(revision!==B.snapshot().revision||!status.isConnected)return;ready=p;refresh()}).catch(e=>{if(status.isConnected)status.textContent="Unable to prepare package: "+e.message+". Reopen the basket to retry."});
}
B.mount=mount;
})();
