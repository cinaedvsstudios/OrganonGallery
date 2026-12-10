/* Shared top-bar heading promotion. Original page renderers keep their controls. */
(()=>{"use strict";
const main=document.getElementById("main"),title=document.getElementById("page-title"),bar=document.querySelector(".main-shell>.topbar"),actions=bar?.querySelector(".topbar-actions");
if(!main||!title||!bar||!actions)return;
// Keep sticky preview controls below the actual (possibly wrapped) header.
const measureHeader=()=>document.documentElement.style.setProperty("--gallery-header-height",bar.getBoundingClientRect().height+"px");measureHeader();if(window.ResizeObserver)new ResizeObserver(measureHeader).observe(bar);window.addEventListener("resize",measureHeader);
const copy=document.createElement("div");copy.className="gallery-header-copy";const kicker=document.createElement("div");kicker.className="gallery-header-kicker";const desc=document.createElement("p");desc.className="gallery-header-description";kicker.hidden=true;desc.hidden=true;title.before(copy);copy.append(kicker,title,desc);
const themeButton=document.createElement("button");themeButton.type="button";themeButton.className="button";themeButton.id="ai-theme";actions.insertBefore(themeButton,actions.querySelector("#help-button"));
function updateThemeButton(){const dark=window.OrganonAIResources.getDark();themeButton.textContent=dark?"☀ Light mode":"☾ Dark mode";themeButton.setAttribute("aria-pressed",String(dark));themeButton.title=dark?"Switch the Gallery to light mode":"Switch the Gallery to dark mode"}
themeButton.onclick=()=>{window.OrganonAIResources.setDark(!window.OrganonAIResources.getDark());updateThemeButton()};updateThemeButton();
window.addEventListener("storage",e=>{if(e.key==="organon-ai-dark"){let dark=false;try{dark=JSON.parse(e.newValue||"false")}catch{}if(!!dark!==window.OrganonAIResources.getDark())window.OrganonAIResources.setDark(dark);updateThemeButton()}});
function syncCollectionIcons(){const dark=window.OrganonAIResources.getDark();for(const link of main.querySelectorAll(".all-icon-preview")){const id=link.getAttribute("href")?.split("/")[1];if(id)link.innerHTML=window.OrganonIcons.make(id,{theme:dark?"dark":"light",animated:true})}}
new MutationObserver(syncCollectionIcons).observe(document.documentElement,{attributes:true,attributeFilter:["data-ai-dark"]});
const text=(el)=>el?.textContent?.trim()||"";
function promote(){
 const page=main.querySelector(":scope > .ai-page"),icons=main.querySelector(":scope > .icon-library"),basket=main.querySelector(":scope > .ob-page");
 const toolbar=page?.querySelector(":scope > .ai-toolbar");
 const routeTitle=text(toolbar?.querySelector("h2"))||text(title);
 const hero=page?.querySelector(":scope > .ai-hero")||icons?.querySelector(":scope > .il-hero")||basket?.querySelector(":scope > .ob-hero");
 let head="",lead="",section="";
 if(hero){head=text(hero.querySelector("h1,h2"));lead=text(hero.querySelector("p"));section=text(hero.querySelector(".ai-kicker,small"));if(hero.matches(".ai-hero")&&hero.querySelector(":scope > .ai-row")){for(const child of hero.children)if(!child.matches(".ai-row"))child.classList.add("gallery-header-moved");hero.classList.add("gallery-hero-actions")}else hero.classList.add("gallery-header-moved")}
 if(toolbar)toolbar.classList.add("gallery-header-moved");
 title.textContent=head||routeTitle;
 kicker.textContent=[section,head&&routeTitle!==head?routeTitle:""].filter(Boolean).join(" · ");kicker.hidden=!kicker.textContent;
 desc.textContent=lead;desc.hidden=!lead;
}
new MutationObserver(promote).observe(main,{childList:true});
if(main.firstElementChild)promote();
})();

/* Mobile navigation uses the existing sidebar and route handlers. */
(()=>{
"use strict";
const sidebar=document.querySelector("body>.sidebar"),shell=document.querySelector(".main-shell");
if(!sidebar||!shell||!window.matchMedia)return;
const html=document.documentElement,mobile=matchMedia("(max-width:760px)");
sidebar.id=sidebar.id||"gallery-sidebar";
const handle=document.createElement("button");handle.type="button";handle.className="gallery-drawer-handle";handle.setAttribute("aria-controls",sidebar.id);
const backdrop=document.createElement("div");backdrop.className="gallery-drawer-backdrop";backdrop.setAttribute("aria-hidden","true");
document.body.append(backdrop,handle);
let open=false;
function setOpen(value,returnFocus=false){
 open=mobile.matches&&value;
 html.classList.toggle("gallery-drawer-open",open);
 handle.setAttribute("aria-expanded",String(open));handle.setAttribute("aria-label",open?"Close navigation":"Open navigation");handle.title=open?"Close navigation":"Open navigation";
 sidebar.inert=mobile.matches&&!open;
 if(returnFocus&&mobile.matches)handle.focus({preventScroll:true});
}
handle.addEventListener("click",()=>setOpen(!open));
backdrop.addEventListener("click",()=>setOpen(false,true));
sidebar.addEventListener("click",e=>{if(e.target.closest(".nav-item,.brand"))setOpen(false,true)});
window.addEventListener("hashchange",()=>{if(open)setOpen(false,true)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&open)setOpen(false,true)});
mobile.addEventListener("change",()=>setOpen(false));
setOpen(false);html.classList.add("gallery-drawer-ready");
})();
