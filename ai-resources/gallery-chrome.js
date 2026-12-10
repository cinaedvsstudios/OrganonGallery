/* Shared top-bar heading promotion. Original page renderers keep their controls. */
(()=>{"use strict";
const main=document.getElementById("main"),title=document.getElementById("page-title"),bar=document.querySelector(".main-shell>.topbar"),actions=bar?.querySelector(".topbar-actions");
if(!main||!title||!bar||!actions)return;
const copy=document.createElement("div");copy.className="gallery-header-copy";const kicker=document.createElement("div");kicker.className="gallery-header-kicker";const desc=document.createElement("p");desc.className="gallery-header-description";kicker.hidden=true;desc.hidden=true;title.before(copy);copy.append(kicker,title,desc);
let movedTheme=null;
const text=(el)=>el?.textContent?.trim()||"";
function promote(){
 const page=main.querySelector(":scope > .ai-page"),icons=main.querySelector(":scope > .icon-library"),basket=main.querySelector(":scope > .ob-page");
 const toolbar=page?.querySelector(":scope > .ai-toolbar"),theme=toolbar?.querySelector("#ai-theme");
 if(movedTheme&&movedTheme!==theme){movedTheme.remove();movedTheme=null}
 const routeTitle=text(toolbar?.querySelector("h2"))||text(title);
 const hero=page?.querySelector(":scope > .ai-hero")||icons?.querySelector(":scope > .il-hero")||basket?.querySelector(":scope > .ob-hero");
 let head="",lead="",section="";
 if(hero){head=text(hero.querySelector("h1,h2"));lead=text(hero.querySelector("p"));section=text(hero.querySelector(".ai-kicker,small"));if(hero.matches(".ai-hero")&&hero.querySelector(":scope > .ai-row")){for(const child of hero.children)if(!child.matches(".ai-row"))child.classList.add("gallery-header-moved");hero.classList.add("gallery-hero-actions")}else hero.classList.add("gallery-header-moved")}
 if(toolbar){toolbar.classList.add("gallery-header-moved");if(theme){actions.insertBefore(theme,actions.querySelector("#help-button"));movedTheme=theme}}
 title.textContent=head||routeTitle;
 kicker.textContent=[section,head&&routeTitle!==head?routeTitle:""].filter(Boolean).join(" · ");kicker.hidden=!kicker.textContent;
 desc.textContent=lead;desc.hidden=!lead;
}
new MutationObserver(promote).observe(main,{childList:true});
if(main.firstElementChild)promote();
})();
