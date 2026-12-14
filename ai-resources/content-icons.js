/* Reuse the canonical Template Icons artwork in informational pages and lessons.
   Decorations are separate from prose, controls, chart data and project records. */
(()=>{
"use strict";
const lib=window.OrganonIcons;if(!lib)return;
const valid=new Set(lib.all.map(i=>i.id));
const routes={"ai-start":"idea","ai-method":"workflow","ai-templates":"local-files","ai-template":"reading","ai-wizard":"compass","ai-solutions":"puzzle","ai-workflows":"automation","ai-workspace":"progress","ai-google-workspace":"cloud-storage","ai-courses":"learning","ai-course":"learning","ai-recommendations":"reading","ai-personality-wizard":"user-profile","project-prompt":"prompt","ai-prompt":"prompt","basket":"delivery"};
const groups={
 "idea":["What would you like to do?","Start a project","Turn an idea into a project.","AI as your project partner","You can start small","Start with a working example","What would you like to achieve?","Ready to begin"],
 "workflow":["Organon in practice — this Gallery","The methodology","One flexible lifecycle","Hybrid by design","A flexible hybrid method","Workflow and process","Workflow gallery","Framework that adapts","A framework that adapts"],
 "project-plan":["HERMES","Project planning","Detailed project plan","Project management methods used","Project plan","Main design","Plan a small project"],
 "research":["The origins of the methodology","Double Diamond","Double Diamond — exploration and delivery","Research and comparison","Research and discovery","Research, then choose","Research changes the plan","Research","Understand before building","Examples from higher education and startup programmes"],
 "iteration":["Lean and agile","Why iterate?","Review & iteration","Check the real result","Reviewable versions and real acceptance","Reviewed"],
 "growth":["Hybrid approaches","What can we learn from startup outcomes?"],
 "bar-chart":["Individual methodologies","Data collection and analysis"],
 "compass":["Choose your working environment","Choose an environment","Framework wizard","Pre-planning first","Choose the right level","Choose how to interact","Setup selections","One-time preparation","How much guidance?"],
 "local-files":["Project templates","Package manifest","Canonical project folder and manual fallback","Where your project lives","Documents and retrieval","Why persistent records help","Project state source","Download only your package","Understand the download"],
 "ai-assistant":["AI operating instructions","AI as your project partner","What AI can help with","Compare environments, not just model names","Agentic AI and AI Agents: A Primer for Leaders","OpenAI GPTs: Creating Your Own Custom AI Assistants","Generative AI Assistants","Agentic AI and AI Agents for Leaders","ChatGPT: Master Free AI Tools to Supercharge Productivity"],
 "ai-model":["Models and tools are different","Your message is only part of the input","Generative AI and Model Selection","The History and Relevance of the Rise of Generative AI","Introduction to Generative AI Learning Path","Understanding AI behind the scenes"],
 "connector":["Connectors and MCP","Tools make actions possible","Model Context Protocol for Leaders: Generative AI Agents","AI Agents with Model Context Protocol","Google Workspace with Gemini","Authorized intermediate transfer"],
 "cloud-storage":["Google Workspace edition","Persistent cloud/native document route","Use the same Workspace inside your organisation"],
 "checkpoint":["Progress and checkpoint","Continuation prompt","Continue in a new conversation","A practical way to continue","Resume a project","Continuation and coordinated work","Create a compact handoff","Previous step","Earlier answer group"],
 "objectives":["Project overview","Desired result","Select outcomes, not paperwork"],
 "requirements":["Requirements and scope","Different sources of instructions","Selected assets","A framework that adapts"],
 "data-model":["Data model","Organise a dataset","Static JSON-driven interface","Incremental structured data and deterministic processing","Canonical content plus generated indexes"],
 "analytics":["ChatGPT Advanced Data Analysis","Data collection and analysis"],
 "automation":["Repeatable automation","Generative AI Automation","External job identity and recovery","Workflow gallery"],
 "design":["Create something","Creative production","Exact template and reference preservation","Using Organon design templates","Browse the design gallery","Choose colour and style","Add useful elements","Select a base design","Add one element","Additional elements","Illustrations"],
 "code":["Build a small tool","Simple web tool and local state","Build Anything with AI — No Code Required","Chat versus execution"],
 "team":["Parallel workstreams","Worker coordination"],
 "decision":["Decision register","Decisions","Choose the right level"],
 "validation":["Core principles","Capability assessment","Validation and feedback","Verify the result","Optional knowledge check","Trustworthy Generative AI","Reviewable versions and real acceptance","Completed"],
 "handover":["Completion and handover","From first version to completion","Create a compact handoff"],
 "progress":["Workspace","Organon Workspace","Keep your project moving.","Current step","Next step","Project state source"],
 "prompt":["Prompt Engineering for ChatGPT","Advanced Prompt Engineering for Everyone","Prompt Engineering","Google Prompting Essentials","Give the AI a precise request","Start the conversation","Your generated prompt","Prompt engineering"],
 "questioning":["Answer progressively","Optional knowledge check","Current step"],
 "context-window":["The context window","What changes as a conversation grows?","Inspect the context simulator"],
 "memory":["Conversation history and memory"],
 "database":["Humans and AI can use the same catalogue"],
 "puzzle":["An adaptable approach","Proven solutions","Add modules without starting over","Staged migration and compatible formats","AI project framework","Included solution patterns"],
 "security":["Private and public separation","Trustworthy Generative AI"],
 "delivery":["Your package is ready. What next?","Your selected package","Package summary","Download package","Build your package","Completion and handover"],
 "learning":["Learn about AI","Learn with Organon","Further learning","Build your skills beyond Organon.","Alternative specializations and Google learning","Become a more capable AI project partner.","Using Organon project management templates","AI project management — from idea to result","ChatGPT for Project Management — Leveraging AI for Success","Try the Workspace example"],
 "trophy":["Module A complete","Practice module complete"],
 "looking":["GPT Vision: Seeing the World through Generative AI"],
 "balance":["Use a separate project framework when useful"],
 "data-transfer":["Authorized intermediate transfer"],
 "calendar":["Next step"]
};
const headingIds=new Map();for(const [id,labels] of Object.entries(groups))for(const label of labels)headingIds.set(label,id);
const phaseIds=["compass","idea","research","project-plan","code","validation","delivery"];
const moduleIds={"CORE-MANIFEST":"local-files","CORE-SETUP":"compass","CORE-AI":"ai-assistant","CORE-OVERVIEW":"objectives","CORE-CAPABILITY":"validation","CORE-PROGRESS":"progress","CORE-CONTINUATION":"checkpoint","MOD-REQ":"requirements","MOD-RESEARCH":"research","MOD-ANALYSIS":"analytics","MOD-DATA":"data-model","MOD-PLAN":"project-plan","MOD-WORKFLOW":"workflow","MOD-WORKERS":"team","MOD-DECISIONS":"decision","MOD-VALIDATION":"validation","MOD-HANDOVER":"handover"};
const outcomeIds={create:"note-taking",research:"research",data:"analytics",build:"code",automate:"automation",creative:"design",coordinate:"team",handover:"handover",other:"idea"};
const flowIds={
 "Your idea":"idea","AI support":"ai-assistant","Useful result":"objectives","Ask":"questioning","Record":"note-taking","Continue":"checkpoint","Content":"note-taking","Analysis":"analytics","Research":"research","Software":"code","Creative work":"design","Automation":"automation","Model":"ai-model","Available tools":"connector","Actual result":"delivery","Chat and guidance":"one-to-one","Work or coding tools":"code","Verified deliverable":"validation","AI":"ai-assistant","Connector / MCP":"connector","Authorised resource":"security","Local folder":"local-files","Cloud documents":"cloud-storage","Manual ZIP":"delivery","AI & account":"user-profile","Storage":"local-files","Interaction":"one-to-one","Discover":"idea","Refine":"iteration","Evidence":"reading","Options":"balance","Decision":"decision","Build":"code","Review":"looking","Improve":"iteration","Created":"delivery","Checked":"validation","Accepted":"validation","Current chat":"one-to-one","Project state":"checkpoint","New chat":"one-to-one","Start":"idea","Select":"decision","Create":"rocket","Core records":"requirements","Optional modules":"puzzle","Selected ZIP":"delivery","Outcome":"objectives","Relevant module":"puzzle","Selected files":"local-files","Wizard":"compass","ZIP":"delivery","Your AI":"ai-assistant","Upload":"data-transfer","Prompt":"prompt","First question":"questioning","Question":"questioning","Answer":"speaking","Save":"checkpoint","Compare":"balance","Decide":"decision","Native":"one-to-one","Manual":"note-taking","Linked":"connector","Current project":"project-plan","New module":"puzzle","First version":"code","Feedback":"feedback","Handover":"handover","Idea":"idea","Reference":"design","Adapt":"iteration","Browse":"reading","Preview":"looking","Palette":"design","Shape":"design","Style":"design","Base":"design","Element":"puzzle","Packages":"delivery","Instructions":"requirements","Editable source":"code","Your content":"note-taking","Design":"design","Management":"project-plan","Project":"workflow","Test":"validation","Application":"automation","Your request":"prompt","Earlier messages":"memory","Selection":"research","Current model":"ai-model","Document":"local-files","Relevant passage":"reading","Current record":"checkpoint","Retrieve relevant parts":"research","Next action":"workflow","Tool request":"connector","Tool result":"delivery","Checkpoint":"checkpoint","Resume":"checkpoint","Shared Organon catalogue":"database","Human interface":"user-profile","AI interface":"ai-assistant"
};
const labelOf=e=>Array.from(e.childNodes).filter(n=>!(n.nodeType===1&&(n.matches("[data-org-content-icon],.ai-symbol")||n.tagName==="B"&&e.classList.contains("ai-node")))).map(n=>n.textContent).join(" ").replace(/\s+/g," ").trim();
function themeOf(e){return e.closest('[data-dark="true"]')||document.documentElement.dataset.dark==="true"||e.closest(".topbar")&&document.documentElement.dataset.aiDark==="true"?"dark":"light"}
function art(holder,id,animated=false,theme=null){
 animated=true; // All on-site canonical illustrations use their existing internal motion.
 if(!valid.has(id))return;const useTheme=theme||themeOf(holder),key=id+"|"+useTheme+"|"+animated;if(holder.dataset.orgContentIcon===key)return;
 holder.dataset.orgContentIcon=key;holder.classList.add("org-content-icon");holder.setAttribute("aria-hidden","true");holder.innerHTML=lib.make(id,{theme:useTheme,animated}).replace(/<title>[\s\S]*?<\/title>/g,"");
}
function add(e,id,animated=false,theme=null){if(!e||!valid.has(id))return;let holder=e.querySelector(":scope > [data-org-content-icon]");if(!holder){holder=document.createElement("span");e.prepend(holder)}art(holder,id,animated,theme)}
function decorateMain(){
 const main=document.getElementById("main");if(!main)return;
 const page=main.querySelector(".ai-page"),basket=main.querySelector(".ob-page"),route=location.hash.slice(1).split("/")[0],animated=route==="ai-course";
 const bar=document.querySelector(".gallery-header-copy");let headerIcon=bar?.querySelector(":scope > [data-org-content-icon]");
 if(routes[route]&&bar){if(!headerIcon){headerIcon=document.createElement("span");bar.prepend(headerIcon)}art(headerIcon,routes[route],false,"dark");bar.classList.add("org-has-header-icon")}else if(headerIcon){headerIcon.remove();bar.classList.remove("org-has-header-icon")}
 if(page){
  for(const card of page.querySelectorAll(".ai-card")){const h=card.querySelector("h3");if(!h)continue;const symbol=card.querySelector(":scope > .ai-symbol"),id=headingIds.get(labelOf(h))||(route==="ai-courses"||route==="ai-recommendations"?"learning":symbol?"workflow":null);if(!id)continue;if(symbol)art(symbol,id,false);else add(h,id,false)}
  for(const h of page.querySelectorAll(".ai-panel>h3,.ai-slide>h2,.ai-document h1,.ai-document h2,.ai-document h3,.ai-page>h3")){const title=labelOf(h),id=headingIds.get(title);if(id)add(h,id,animated);else if(h.matches(".ai-slide>h2"))add(h,"learning",animated);else if(h.matches(".ai-document h1,.ai-document h2"))add(h,"reading")}
  for(const summary of page.querySelectorAll(".ai-details>summary")){const title=labelOf(summary).replace(/ \(\d+\)$/,"");add(summary,headingIds.get(title)||"puzzle")}
  for(const [i,phase] of [...page.querySelectorAll(".ai-lifecycle .ai-phase")].entries())add(phase,phaseIds[i%phaseIds.length],animated);
  for(const node of page.querySelectorAll(".ai-node")){const label=labelOf(node),id=flowIds[label]||Object.entries(flowIds).find(([name])=>label.startsWith(name+" "))?.[1];const symbol=node.querySelector(":scope > b"),chosen=id||(symbol&&animated?"workflow":null);if(chosen&&symbol)art(symbol,chosen,animated);else if(chosen)add(node,chosen,animated)}
  for(const input of page.querySelectorAll(".ai-option input[name=outcomes],.ai-option input[name=module]")){const label=input.closest("label")?.querySelector(":scope > span");const id=input.name==="outcomes"?outcomeIds[input.value]:moduleIds[input.value];if(label&&id){if(!label.querySelector(":scope > [data-org-content-icon]")&&input.name==="outcomes"&&label.firstChild?.nodeType===3)label.firstChild.nodeValue=label.firstChild.nodeValue.replace(/^\S+\s+/,"");add(label,id)}}
 }
 if(basket){for(const h of basket.querySelectorAll(".ob-panel h3"))add(h,headingIds.get(labelOf(h))||"local-files");for(const group of basket.querySelectorAll(".ob-group")){const id={"Design templates":"design","Additional elements":"puzzle","Icons":"design","AI templates":"ai-assistant","AI framework packages":"project-plan"}[labelOf(group.querySelector("h3")).replace(/\s+\d+$/,"")];if(id)for(const symbol of group.querySelectorAll(".ob-type"))art(symbol,id)}}
}
function decorateHelp(){const dialog=document.getElementById("about-dialog");if(!dialog)return;const ids=["local-files","design","user-profile","delivery","workflow"];dialog.querySelectorAll("p>strong").forEach((e,i)=>add(e,ids[i]||"reading"));add(dialog.querySelector("h2"),"learning")}
function decorateWorkspace(){const ws=document.querySelector(".workspace");if(!ws)return;add(ws.querySelector(".head h1"),"progress");add(ws.querySelector("#source>summary"),"local-files");add(ws.querySelector("#empty h2"),"idea");add(ws.querySelector("#old-draft h3"),"checkpoint");for(const [selector,id] of [['[data-source-option="url"]', "data-transfer"],["#source-local","local-files"],['[data-source-option="paste"]',"note-taking"],["#try-example","idea"]]){const holder=ws.querySelector(selector+">span");if(holder)art(holder,id)}for(const b of ws.querySelectorAll(".tabs .tab")){const id={previous:"checkpoint",current:"questioning",next:"workflow",plan:"project-plan"}[b.dataset.view];const sym=b.querySelector(".ico");if(id&&sym)art(sym,id)}for(const h of ws.querySelectorAll("#view h2,#view .section-list h3"))add(h,headingIds.get(labelOf(h))||"note-taking");for(const h of ws.querySelectorAll(".question-title h3"))add(h,"questioning")}
let queued=false;const refresh=()=>{queued=false;decorateMain();decorateHelp();decorateWorkspace()};const schedule=()=>{if(!queued){queued=true;queueMicrotask(refresh)}};
const main=document.getElementById("main")||document.querySelector(".workspace"),dialog=document.getElementById("about-dialog");
const observer=new MutationObserver(schedule);if(main)observer.observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:["data-dark"]});if(dialog)observer.observe(dialog,{childList:true,subtree:true});observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-dark","data-ai-dark"]});window.addEventListener("hashchange",schedule);refresh();
})();
