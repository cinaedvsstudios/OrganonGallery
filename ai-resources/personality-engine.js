/* Organon Personality Wizard: pure local generation, no API. */
(function install(g){
"use strict";
const order=["core_values","reasoning_style","worldview","motivations","temperament","empathy","social_behaviour","flaws_biases","communication_humour","knowledge_interests"];
const titles={3:"Basic",5:"Intermediate",8:"Advanced",10:"Comprehensive"};
const priority=["reasoning_style","temperament","communication_humour","core_values","empathy","worldview","motivations","social_behaviour","flaws_biases","knowledge_interests"];
const colors=["#4b84bf","#9a2f4f","#e0a360","#9275c7","#449e92"];
const iconAliases={heart:"one-to-one",support:"team"};
const groups=id=>order.indexOf(id)<4?"intellectual":order.indexOf(id)<8?"psychological":"conversational";
const clamp=n=>Math.max(0,Math.min(100,Math.round(Number.isFinite(Number(n))?Number(n):50)));
const modules=()=>order.map(id=>(g.OrganonPersonalityBank||[]).find(m=>m.module_id===id)).filter(Boolean);
function validate(){
 const bank=modules(),all=new Set(),duplicates=[],errors=[],missingIcons=[];
 if(bank.length!==10||(g.OrganonPersonalityBank||[]).length!==10)errors.push("Expected ten unique modules");
 for(const m of bank){
 if(m.traits.length!==5)errors.push(m.module_id+": expected five traits");
 const ids=new Set();
 for(const t of m.traits){
 const key=m.module_id+"/"+t.id;if(ids.has(t.id))errors.push(key+": duplicate trait");ids.add(t.id);
 if(!t.short||!t.detail||!t.example||t.instructions.filter(x=>x.foundation).length!==1)errors.push(key+": incomplete definition");
 const icon=iconAliases[t.icon]||t.icon;
 if(g.OrganonIcons?.all&&!g.OrganonIcons.all.some(i=>i.id===icon))missingIcons.push(key+":"+icon);
 const local=new Set();
 for(const x of t.instructions){if(local.has(x.id)||!x.text||!Number.isInteger(x.min_intensity)||x.min_intensity<1||x.max_intensity<x.min_intensity||x.max_intensity>100)errors.push(key+"/"+x.id+": invalid record");local.add(x.id);const s=x.text.trim().toLowerCase();if(all.has(s))duplicates.push(key+"/"+x.id);all.add(s)}
 }}
 return {ok:errors.length===0&&missingIcons.length===0,errors,missingIcons,duplicates,uniqueInstructions:all.size,moduleCount:bank.length};
}
function random(seed){let a=Number(seed)>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function seed(){const a=new Uint32Array(1);if(g.crypto?.getRandomValues){g.crypto.getRandomValues(a);return a[0]}return Math.floor(Math.random()*4294967296)}
function manualIds(tier){if(!Object.hasOwn(titles,tier))throw Error("Invalid control level");return priority.slice(0,Number(tier))}
function autoValues(rng){return Array.from({length:5},()=>Math.round(15+rng()*75))}
function fillSettings(tier,manual,autoSeed,previous={}){
 const chosen=new Set(manualIds(tier)),rng=random(autoSeed),out={};
 for(const m of modules()){const id=m.module_id,automatic=autoValues(rng),values=chosen.has(id)?manual[id]:previous[id];out[id]=Array.isArray(values)&&values.length===5?values.map(clamp):chosen.has(id)?[50,50,50,50,50]:automatic}
 return out
}
function band(v){return v<=20?"Occasional":v<=40?"Secondary":v<=60?"Moderate":v<=80?"Strong":"Dominant"}
function count(v){return v===0?0:v<40?1:v<80?2:3}
function choose(items,n,rng){const pool=items.slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,n)}
const baseline="Apply these as context-dependent conversational tendencies, not rigid catchphrases. Follow the user's actual request; adapt to the situation. Maintain factual accuracy, distinguish uncertainty from fact, respect boundaries, and do not invent personal experiences, capabilities or credentials. If traits pull in different directions, balance them according to context and relative intensity; never force every trait into each reply.";
function normalizeIdentity(identity={}){
 const out={},age=identity.age;
 if(age!==undefined&&age!==null&&String(age).trim()!==''&&Number.isSafeInteger(Number(age))&&Number(age)>=0)out.age=Number(age);
 if(typeof identity.gender==="string"&&identity.gender.trim())out.gender=identity.gender.trim().replace(/\s+/g," ");
 for(const key of ["nationality","nationality_code","regional_background","cultural_expression"]){if(typeof identity[key]==="string"&&identity[key].trim())out[key]=identity[key].trim()}
 return out;
}
function identityBlock(identity){
 const i=normalizeIdentity(identity),parts=[];
 if(i.age!==undefined)parts.push("Age: "+i.age);
 if(i.gender)parts.push("Gender: "+i.gender);
 if(i.nationality)parts.push("Nationality: "+i.nationality);
 if(i.regional_background)parts.push("Regional background: "+i.regional_background);
 const context=parts.length?"Persona identity: "+parts.join("; ")+". Use this as character context, not a basis for stereotyped behaviour or claims of real lived experience.\n":"";
 const cultural=i.cultural_expression?"Language and cultural expression: "+i.cultural_expression+"\n":"";
 return context||cultural?context+cultural+"\n":"";
}
function generate({tier,settings,seed:variationSeed,auto_seed,display_name="Custom personality",custom_text={},identity={}}){
 const validation=validate();if(!validation.ok)throw Error(validation.errors.concat(validation.missingIcons).join("; "));
 const chosen=new Set(manualIds(tier)),rng=random(variationSeed),seen=new Set(),result=[];
 for(const m of modules()){
 const vals=settings[m.module_id];if(!Array.isArray(vals)||vals.length!==5)throw Error("Missing settings for "+m.module_id);
 const selected=[],blocks=[];
 m.traits.forEach((t,i)=>{
 const v=clamp(vals[i]);if(v===0)return;
 const eligible=t.instructions.filter(x=>v>=x.min_intensity&&v<=x.max_intensity),foundation=eligible.find(x=>x.foundation);
 const candidates=[...(foundation?[foundation]:[]),...choose(eligible.filter(x=>!x.foundation),Math.max(0,count(v)-(foundation?1:0)),rng)];
 const lines=[];for(const x of candidates){const key=x.text.trim().toLowerCase();if(seen.has(key))continue;seen.add(key);lines.push(x.text);selected.push({trait_id:t.id,instruction_id:x.id,intensity:v,text:x.text})}
 if(lines.length)blocks.push(band(v)+" "+t.label.toLowerCase()+": "+lines.join(" "));
 });
 const custom=chosen.has(m.module_id)&&typeof custom_text[m.module_id]==="string"?custom_text[m.module_id].trim():"";
 if(custom)blocks.push("Custom instructions: "+custom);
 const definition=blocks.length?blocks.join("\n"):"No explicit additional tendency; adapt naturally to the conversation.";
 result.push({id:m.module_id,group:groups(m.module_id),status:"defined",definition,evidence:"Organon personality bank 0.1.0; "+m.source_ids.join(", "),gap:"",settings:Object.fromEntries(m.traits.map((t,i)=>[t.id,clamp(vals[i])])),configuration:chosen.has(m.module_id)?"manual":"automatic",selected_instructions:selected,custom_text:custom});
 }
 const name=String(display_name||"Custom personality").trim().slice(0,100)||"Custom personality";
 const normalizedIdentity=normalizeIdentity(identity);
 const prompt="AI personality: "+name+"\n\n"+identityBlock(normalizedIdentity)+baseline+"\n\n"+result.map(m=>modules().find(x=>x.module_id===m.id).title+"\n"+m.definition).join("\n\n");
 return {schema_version:"draft-1",revision:1,visibility:"private",release_eligible:false,status:"generated_for_review",source:{type:"organon_personality_wizard",bank_version:"0.1.0",generator_version:"0.1.3",note:"Original conversational instructions informed by psychological constructs; not a psychological assessment."},questionnaire:{tiers:[3,5,8,10],selected_tier:Number(tier),choices_per_module:5,custom_allowed:true,manual_modules:[...chosen],custom_text:Object.fromEntries(result.filter(m=>m.custom_text).map(m=>[m.id,m.custom_text])),settings:JSON.parse(JSON.stringify(settings)),seed:Number(variationSeed)>>>0,auto_seed:Number(auto_seed)>>>0},character_id:"generated-"+(Number(variationSeed)>>>0).toString(16).padStart(8,"0"),display_name:name,identity:normalizedIdentity,modules:result,example_dialogue:{},context:{scope:"standalone conversational personality",group_reference:null,runtime_prompt:prompt,prompt_edited:false,note:"The runtime_prompt is the final authoritative text, including any manual edits. Module definitions and selected instructions record the generated basis. User-provided custom text is retained."}};
}
g.OrganonPersonalityEngine={order,priority,titles,colors,iconAliases,modules,validate,random,seed,manualIds,fillSettings,generate,clamp,normalizeIdentity,identityBlock};
})(window);
