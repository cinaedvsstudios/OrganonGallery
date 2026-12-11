/* Shared action descriptions for the Gallery and standalone Workspace.
   Native title tooltips cover dynamic controls without changing their actions. */
(()=>{
"use strict";
const routes={
 "ai-start":"Learn how Organon works and choose where to begin.",
 "saved-templates":"Open your saved design and AI project management templates.",
 "design-templates":"Browse the downloadable design templates and UI elements.",
 "template-icons":"Browse, customise, copy and download the 70 Organon illustrations.",
 "ai-templates":"Read or download individual AI project management documents.",
 "ai-personality-wizard":"Create a custom conversational personality for an AI, edit its instructions and download the profile.",
 "ai-wizard":"Select your AI, account, storage and interaction method, then assemble a tailored project framework.",
 "ai-solutions":"Explore reusable solutions to common AI project challenges.",
 "ai-workflows":"Browse six example workflows and the relevant project templates.",
 "ai-method":"Understand the project management methods behind Organon.",
 "ai-courses":"Open the interactive self-paced courses and optional practical exercises.",
 "ai-recommendations":"Explore recommended external learning resources.",
 "ai-workspace":"Open the Workspace launch page for reviewing project progress and answering questions.",
 "ai-google-workspace":"View the Google Workspace edition, installation instructions and downloads.",
 "project-prompt":"Choose the intended result, tell your AI how to use the selected assets and generate the project prompt.",
 "ai-prompt":"Choose how to use your selected assets and generate a project prompt.",
 basket:"Review selected assets, remove items and download the combined project package."
};
const categories={all:"Browse all design templates, AI documents and illustrations.",website:"Browse website and web application design templates.",database:"Browse database interface templates.",extension:"Browse Chrome extension interface templates.",dashboard:"Browse dashboard design templates.",elements:"Browse individual reusable interface elements.",saved:routes["saved-templates"]};
const ids={
 "basket-link":routes.basket,"help-button":"Open the Gallery help and usage instructions.","top-download":"Download the current customised template and its instructions as a ZIP.",
 "lock-site-theme":"Keep the Gallery colours unchanged while customising a template palette.",
 search:"Filter the collection by template or illustration name.","sort":"Change the order of the displayed templates.",
 "reset-filter":"Clear the current filter and show all templates.","back":"Return to the template collection.",
 "add-detail-basket":"Add the current customised template and its configuration to the basket.",
 fullscreen:"Expand the interactive preview to fullscreen.","style-preset":"Apply a predefined visual style to the template.",
 "style-shape":"Change the shape and rounding of template controls.","style-fill":"Choose solid or gradient button backgrounds.",
 "style-panels":"Choose solid or translucent panels.","style-icons":"Change the template's icon appearance.",
 "style-border":"Adjust the border thickness of template components.","reset-style":"Restore the original template style settings.",
 "ai-theme":"Switch the entire Gallery between light and dark appearance.",
 "ai-recalculate":"Recalculate recommended modules using your current environment, goals and guidance level.",
 "ai-setup-done":"Mark the applicable one-time setup steps as completed; actual access will still be verified.",
 "ai-download-package":"Download the selected framework documents and instructions as a ZIP.",
 "ai-add-framework":"Add the configured project framework to the shared basket.",
 "ai-open-workspace":"Launch Organon Workspace in a separate tab.",
 "ai-google-download":"Download the self-contained Google Workspace edition and setup files.",
 "ai-copy-prompt":"Copy the AI project instructions to your clipboard.",
 "ai-prompt-text":"Read or select the generated project instructions.",
 "ob-goal":"Optionally describe the subject, audience, content and requirements. This text is included in your AI prompt.",
 "ob-prompt":"Read or select the generated instructions for your AI, including the exact selected package files.",
 "ob-copy":"Copy the generated project prompt to your clipboard.",
 "ob-download":"Download the selected assets, exact manifest and generated project instructions together as a ZIP.",
 "il-search":"Filter illustrations by name or category keyword.",
 "il-scale":"Resize the artwork within its transparent SVG canvas.",
 "il-soft":"Adjust the rounding of supported corners in the illustration.",
 "il-weight":"Adjust the thickness of the illustration's strokes.",
 "il-copy":"Copy a transparent PNG of the currently customised illustration to your clipboard.",
 "il-download":"Download the customised illustration as a static editable SVG file.",
 "il-reset":"Restore the original illustration colours and appearance.",
 "il-add-basket":"Add the current customised illustration to your basket.",
 "ai-context-slider":"Change the amount of conversation context in the learning example.",
 "ai-slide-prev":"Return to the previous learning slide.",
 "ai-slide-next":"Continue to the next learning slide, or complete the module at the end.",
 "ai-practice-prev":"Return to the previous practical exercise.",
 "ai-practice-next":"Continue to the next practical exercise.",
 "ai-copy-exercise":"Copy the practical exercise prompt for use with your AI.",
 "ai-quiz":"Open the optional knowledge check.","ai-quiz-close":"Close the optional knowledge check.",
 "ai-reset-learning":"Reset saved progress for the learning experience.",
 "ai-practice-yes":"Continue to the optional practical module.",
 "ai-practice-no":"Finish without starting the optional practical module.",
 "ai-review":"Review the last learning slide.",
 "source-url":"Enter the authorised raw JSON URL for your current project state.",
 "source-load-url":"Load the project state from the entered JSON URL.",
 "source-local":"Open a local project-state JSON file.","source-file":"Choose a project-state JSON file.",
 "source-json":"Paste the updated project-state JSON supplied by your AI.",
 "source-paste":"Load and display the pasted project state.","try-example":"Load a fictional example to explore Workspace.",
 "gs-load":"Read the project state configured in Google Workspace.",
 "gs-catalogue":"Read the shared public template catalogue.",
 theme:"Switch Workspace between light and dark appearance.",
 refresh:"Reload the current project state from its configured source.",
 "copy-old":"Copy the earlier unsent answer draft to your clipboard.",
 "clear-old":"Dismiss the earlier answer draft.","clear-options":"Clear selected answer options for this question.",
 "answer-text":"Type your answer or add details to the selected options.",
 mic:"Dictate your answer using the microphone where supported.",
 "prev-question":"Go to the previous project question.","next-question":"Go to the next project question.",
 "copy-answers":"Copy your collected answers to give back to your AI.",
 "answer-json":"View the structured answers to supply to your AI."
};
const account={free:"Use an existing free AI account; available capabilities will be checked.",paid:"Use an existing paid AI subscription; available capabilities will be checked.",corporate:"Use an existing company or organisation AI account, subject to its approved tools and policies."};
const views={previous:"Review the work completed and recorded by your AI.",current:"Review and answer the current project questions.",next:"See the upcoming work and next steps.",plan:"Review the recorded project plan and phases."};
const selector='button,a[href],summary,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=tab],[role=checkbox],[role=radio],[contenteditable=true],label:has(input,select,textarea),label[for],[onclick]';
const own=new WeakMap();
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
const label=e=>clean(e?.textContent);
function context(e){return label(e.closest(".ai-card,.card,.il-tile")?.querySelector("h3,.card-title,.il-item>span"))}
function routeTip(h){if(!h?.startsWith("#"))return "";const path=h.slice(1),key=path.split("/")[0];if(path.includes("/")&&key==="ai-template")return "Open the selected AI project management document.";if(path.includes("/")&&key==="template-icons")return "Open this illustration in the customisation gallery.";if(path.includes("/")&&key==="ai-course")return "Open the selected interactive course or practical exercise.";return routes[key]||""}
function fieldLabel(e){return clean(e.getAttribute("aria-label")||Array.from(e.labels||[]).map(label).join(" ")||e.closest("label")?.textContent||e.getAttribute("placeholder")||e.name||e.id).replace(/[:.]+$/,"")}
function describe(e){
 const d=e.dataset,id=e.id,t=label(e),name=fieldLabel(e),ctx=context(e),aria=clean(e.getAttribute("aria-label"));
 if(ids[id])return ids[id];
 if(d.pwNext!==undefined)return /Generate personality/i.test(t)?"Generate the personality from your selected characteristics and automatic module settings.":"Continue to the next personality module.";
 if(d.pwBack!==undefined)return "Return to the previous personality configuration step.";
 if(d.pwReset!==undefined)return "Reset the five characteristic sliders in this module to their neutral positions.";
 if(d.pwRegenerate!==undefined)return "Generate a new variation using the same settings, replacing the edited prompt.";
 if(d.pwCopy!==undefined)return "Copy the final edited personality prompt to your clipboard.";
 if(d.pwDownload!==undefined)return "Download the personality profile and final prompt as a JSON file.";
 if(d.pwName!==undefined)return "Choose the name displayed in the generated personality.";
 if(d.pwAge!==undefined)return "Set an optional fictional persona age.";
 if(d.pwGender!==undefined||d.pwCustomGender!==undefined)return "Set an optional fictional persona gender.";
 if(d.pwCustomNationality!==undefined)return "Enter an optional custom or fictional nationality.";
 if(d.pwCultural!==undefined)return "Edit the language and cultural expression instructions.";
 if(e.matches(".pw-result"))return "Review or edit the final personality prompt before copying or downloading it.";
 if(e.name==="pw-level")return "Configure "+e.value+" of the ten modules manually; the remaining modules are configured automatically.";

 if(d.route)return routes[d.route]||"Open "+t+".";
 if(d.category)return categories[d.category]||"Browse "+t+".";
 if(d.view)return views[d.view]||"Open the "+t+" view.";
 if(d.device)return "Preview the template at "+d.device+" screen width.";
 if(d.open)return "Open "+(ctx||aria||t||"the selected template")+" for preview and customisation.";
 if(d.save!==undefined||d.saveAi!==undefined)return aria?aria+".":"Save or remove this template from your favourites.";
 if(d.remove!==undefined)return aria?aria+".":"Remove this asset from the basket.";
 if(d.addDesign!==undefined||d.addSavedAi!==undefined||d.basketTemplate!==undefined||d.addIcon!==undefined)return "Add "+(ctx||"this asset")+" to the combined project basket.";
 if(d.iconPalette!==undefined||d.theme!==undefined)return e.matches(".il-theme-btn")?"Preview the illustration in "+d.theme+" mode.":"Apply "+(t||d.theme||"this")+" colour palette.";
 if(d.filter!==undefined)return "Show illustrations in "+t+".";
 if(e.matches(".il-item"))return "Select "+(t||aria)+" for customisation.";
 if(e.matches(".gallery-drawer-backdrop"))return "Close the navigation menu.";
 if(e.tagName==="SUMMARY"){
  if(e.matches(".palette-trigger"))return e.closest("#style-menu")?"Open the template style customisation controls.":"Open the colour palette menu.";
  if(e.closest(".il-palette-menu"))return "Choose a shared colour palette for the illustration.";
  if(e.closest(".gallery-nav-group"))return "Expand or collapse the "+t.toLowerCase()+" navigation group.";
  if(e.closest(".ob-file-details"))return "Expand or collapse the exact list of files in the ZIP.";
  return "Expand or collapse "+(t||"these details")+".";
 }
 if(e.tagName==="LABEL"){const input=e.control||e.querySelector("input,select,textarea");return input?describe(input):""}
 if(e.matches("input[type=radio],input[type=checkbox]")){
  if(e.name==="provider")return "Use "+(name||e.value)+" as the AI service for your project.";
  if(e.name==="account")return account[e.value]||"Select this account type.";
  const help=clean(e.closest("label")?.querySelector("small")?.textContent);
  return help?help:(e.type==="checkbox"?"Include or exclude ":"Choose ")+(name||e.value||"this option")+".";
 }
 if(e.matches("input[type=range],input[type=color]"))return "Adjust "+(name||"this setting")+".";
 if(e.matches("input,select,textarea"))return (e.readOnly?"Read or select ":e.tagName==="SELECT"?"Choose ":"Enter ")+(name||"a value")+".";
 if(e.matches(".brand"))return "Return to Getting started.";
 if(e.matches("a[href]")){
  if(e.hasAttribute("download"))return "Download "+(ctx||t||"this file")+" to your device.";
  if(t==="Read"&&ctx)return "Read "+ctx+".";
  const rt=routeTip(e.getAttribute("href"));if(rt)return rt;
  return "Open "+(aria||t||"this link")+(e.target==="_blank"?" in a new tab.":".");
 }
 if(e.matches(".dialog-close"))return "Close this dialog.";
 if(/^Open$/.test(t)&&ctx)return "Open "+ctx+".";
 if(/^Read$/.test(t)&&ctx)return "Read "+ctx+".";
 if(/add to basket/i.test(t))return "Add "+(ctx||"this asset")+" to the combined project basket.";
 return aria?aria+".":t?t.replace(/^[＋↻↓←→✓☀☾]+\s*/,"")+".":"Activate this control.";
}
function apply(e){
 if(!e.matches(selector))return;
 const prev=own.get(e),existing=e.getAttribute("title");
 if(existing&&existing!==prev)return; // Retain authored, more specific help.
 const tip=describe(e);
 if(tip&&existing!==tip){e.setAttribute("title",tip);own.set(e,tip)}
}
function scan(root){if(root.nodeType===1)apply(root);root.querySelectorAll?.(selector).forEach(apply)}
scan(document);
new MutationObserver(records=>{for(const r of records){if(r.type==="attributes")apply(r.target);else{for(const n of r.addedNodes)if(n.nodeType===1)scan(n);const target=r.target.nodeType===1?r.target:r.target.parentElement;if(target){const control=target.closest(selector);if(control)apply(control)}}}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["aria-label","aria-pressed","href","data-route","data-category","data-view","data-open","data-theme"]});
document.addEventListener("pointerover",e=>{const control=e.target.closest?.(selector);if(control)apply(control)},true);
document.addEventListener("focusin",e=>{const control=e.target.closest?.(selector);if(control)apply(control)},true);
})();
