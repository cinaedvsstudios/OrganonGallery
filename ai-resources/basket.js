/* Free project basket: snapshots, exact file map and combined package. */
(()=>{
"use strict";
const KEY="organon-basket-v1",PROMPT_KEY="organon-basket-prompt-v1";
const clone=x=>JSON.parse(JSON.stringify(x));
const labels={design:"Design templates",element:"Additional elements",icon:"Icons","ai-template":"AI templates",framework:"AI framework packages"};
const kinds=[["","Describe in your AI"],["presentation","Presentation / slides"],["website","Website / web application"],["dashboard","Dashboard / data tool"],["document","Document / training material"],["automation","Automation / workflow"],["other","Other project"]];
let items=[],answers={kind:"",goal:"",base:"",elementUse:"adapt",iconUse:"relevant",frameworkUse:"manage"},revision=0,prepared=null,pending=null,persistError="";
try{const saved=JSON.parse(localStorage.getItem(KEY)||"[]");if(Array.isArray(saved))items=saved.filter(x=>x&&Object.hasOwn(labels,x.type)&&typeof x.key==="string"&&typeof x.title==="string")}catch{}
try{const saved=JSON.parse(localStorage.getItem(PROMPT_KEY)||"null");if(saved&&typeof saved==="object")for(const key of Object.keys(answers))if(typeof saved[key]==="string")answers[key]=saved[key]}catch{}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(items));localStorage.setItem(PROMPT_KEY,JSON.stringify(answers));persistError=""}catch{persistError="Browser storage unavailable or full. Selections remain available until this page is closed."}}
function count(){return items.length}
function updateCount(){const e=document.getElementById("basket-count");if(e)e.textContent=String(count());const b=document.getElementById("basket-link");if(b)b.setAttribute("aria-label","Basket, "+count()+" items")}
function changed(){revision++;prepared=null;pending=null;persist();updateCount();document.dispatchEvent(new CustomEvent("organon-basket-change"))}
function add(entry){const signature=JSON.stringify(entry);const old=items.find(i=>JSON.stringify(Object.fromEntries(Object.entries(i).filter(([k])=>k!=="key")))===signature);if(old)return {added:false,count:count(),message:"Already in basket."};let n=1,key=entry.id;while(items.some(i=>i.key===key))key=entry.id+"-"+(++n);items.push({...clone(entry),key});changed();return {added:true,count:count(),message:"Added to basket ("+count()+")."}}
function design(t,theme,style,config){if(!t?.ready)throw Error("This template has no downloadable package.");return add({type:t.category==="elements"?"element":"design",id:t.id,title:t.name,theme,style:clone(style),config:config?clone(config):null})}
function icon(id,title,svg,settings){return add({type:"icon",id,title,svg,settings:clone(settings)})}
function template(m,content){return add({type:"ai-template",id:m.id.toLowerCase(),title:m.title,file:m.file,content:String(content)})}
function framework(p){return add({type:"framework",id:"project-framework",title:"AI project management framework",files:clone(p.files),configuration:clone(p.configuration),selectedModuleIds:clone(p.selectedModuleIds)})}
function remove(key){items=items.filter(i=>i.key!==key);if(answers.base===key)answers.base="";changed()}
function clear(){items=[];answers={kind:"",goal:"",base:"",elementUse:"adapt",iconUse:"relevant",frameworkUse:"manage"};changed()}
function setAnswer(key,value){if(Object.hasOwn(answers,key)&&typeof value==="string"){answers[key]=value;persist()}}
const safePath=s=>typeof s==="string"&&s.length>0&&!s.startsWith("/")&&!s.includes("\\")&&!s.split("/").some(v=>!v||v==="."||v==="..");
function put(files,path,value){if(!safePath(path)||Object.prototype.hasOwnProperty.call(files,path))throw Error("Package path conflict: "+path);if(typeof value!=="string")throw Error("Unsupported file content at "+path);files[path]=value}
async function prepare(){
 if(prepared&&prepared.revision===revision)return prepared;
 if(pending&&pending.revision===revision)return pending.promise;
 const rev=revision,snapshot=clone(items);const promise=(async()=>{
  const files=Object.create(null),records=[];
  for(const i of snapshot){const paths=[],prefix=(i.type==="design"?"design/":i.type==="element"?"elements/":i.type==="framework"?"frameworks/":"ai-templates/")+i.key+"/";
   const addFile=(path,value)=>{put(files,path,value);paths.push(path)};
   if(i.type==="design"||i.type==="element"){const source=await window.createStyledFiles(i.id,i.theme,i.style,i.config);for(const [p,v] of Object.entries(source))addFile(prefix+p,v)}
   else if(i.type==="icon")addFile("icons/"+i.key+".svg",i.svg);
   else if(i.type==="ai-template")addFile(prefix+i.file.split("/").pop(),i.content);
   else if(i.type==="framework")for(const [p,v] of Object.entries(i.files))addFile(prefix+p,v);
   records.push({key:i.key,id:i.id,type:i.type,title:i.title,files:paths,...(i.theme?{palette:i.theme,style:i.style,elementConfiguration:i.config}:{}),...(i.settings?{appearance:i.settings}:{}),...(i.configuration?{configuration:i.configuration,selectedModules:i.selectedModuleIds}:{})});
  }
  if(rev!==revision)throw Error("Basket changed. Prepare the updated selection.");
  return prepared={revision:rev,files,records};
 })();pending={revision:rev,promise};try{return await promise}finally{if(pending?.promise===promise)pending=null}
}
function promptFor(p){
 const records=p.records,designs=records.filter(x=>x.type==="design"),elements=records.filter(x=>x.type==="element"),icons=records.filter(x=>x.type==="icon"),frameworks=records.filter(x=>x.type==="framework"),docs=records.filter(x=>x.type==="ai-template");
 const chosen=designs.find(x=>x.key===answers.base)||(designs.length===1?designs[0]:null),goal=String(answers.goal||"").trim(),kind=kinds.find(x=>x[0]===answers.kind)?.[1];
 const lines=[records.length?"Please use the Organon project package I have supplied. Read MANIFEST.json and the relevant files listed below. Do not assume a referenced capability works until it is verified.":"Help me create my project. Use any reference files I provide; ask about necessary missing information.","",kind&&answers.kind?"Desired result: "+kind+".":"Desired result: establish my actual goal from the information I supply.",goal?"Project details: "+goal:""];
 if(designs.length){lines.push(chosen?"Use "+chosen.title+" ("+chosen.key+") as the main "+(answers.kind==="presentation"?"visual reference for the presentation, adapting the layout to slides rather than treating the HTML as a native slide file.":"design foundation; preserve the selected appearance and relevant interactions."):"There are multiple design templates. Ask which one should be the main foundation only if that choice is not already clear. Use the other designs as references; do not combine them indiscriminately.");lines.push("Read each relevant BUILD-INSTRUCTIONS.md and package manifest. Respect the recorded palettes, styles and configuration; ask only about material conflicts.")}
 if(elements.length)lines.push(answers.elementUse==="visual"?"Use selected UI elements as visual references suitable for the requested deliverable. Do not invent working interactions.":"Integrate the selected additional elements where relevant, preserving their intended interactions when the target supports them. Ask about placement only if needed.");
 if(icons.length)lines.push(answers.iconUse==="all"?"Use all selected SVG illustrations where appropriate; discuss any that cannot fit the result.":"Use the selected SVG illustrations where they support the content. Do not substitute generic icons unnecessarily.","Preserve selected colours and transparent backgrounds. If the destination cannot use SVG directly, convert the artwork to a transparent PNG as needed.");
 if(frameworks.length)lines.push(answers.frameworkUse==="reference"?"Treat the supplied AI framework packages as optional guidance; use only relevant parts.":"Follow the supplied AI framework package for project setup and management. Read its own manifest, AI-INSTRUCTIONS.md and actual wizard selections. Verify capabilities; do not repeat already answered questions.",frameworks.length>1?"More than one framework package is included. Establish which configuration is current before using it.":"");
 if(docs.length)lines.push("Use individual AI template documents as relevant reference material. Where a selected framework contains a current record, do not overwrite it with an empty standalone template.");
 lines.push("Ask only necessary unanswered questions. Do not make up missing project content or claim unsupported tools. If enough information is available, begin the work. Allow me to provide missing material later.");
 if(records.length){lines.push("","Selected assets:");for(const i of records)lines.push("- "+i.title+" ["+labels[i.type]+"]");lines.push("","Exact files in the ZIP:","- MANIFEST.json","- PROJECT-PROMPT.txt","- START-HERE.txt",...Object.keys(p.files).map(x=>"- "+x))}
 return lines.filter((x,i,a)=>x!==""||a[i-1]!=="").join("\n")+"\n";
}
function finalFiles(p){if(p.revision!==revision)throw Error("Basket changed. Reopen it to prepare the current selection.");const files={...p.files};files["PROJECT-PROMPT.txt"]=promptFor(p);files["START-HERE.txt"]="ORGANON — SELECTED PROJECT PACKAGE\n\nRead MANIFEST.json for the selected items and exact file paths. Upload this ZIP or its extracted contents to your AI. Copy PROJECT-PROMPT.txt into the chat. The design packages and AI framework subfolders retain their own instructions.\n";files["MANIFEST.json"]=JSON.stringify({schemaVersion:1,package:"Organon selected project package",items:p.records,project:{...answers},files:[...Object.keys(p.files),"MANIFEST.json","PROJECT-PROMPT.txt","START-HERE.txt"]},null,2)+"\n";return files}
function download(p){if(!items.length)throw Error("Add an asset first.");const files=finalFiles(p),blob=window.createOrganonZip(files),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="organon-project-package.zip";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);return Object.keys(files).length}
window.OrganonBasket={count,addDesign:design,addIcon:icon,addTemplate:template,addFramework:framework,remove,clear,setAnswer,updateCount,prepare,promptFor,finalFiles,download,labels,kinds,snapshot:()=>({items:clone(items),answers:{...answers},revision,persistError})};
})();
