const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const window={};
const run=rel=>vm.runInNewContext(fs.readFileSync(path.join(root,rel),'utf8'),{window,Intl,Math,Uint32Array,JSON,Object,Array,Number,String,Set,Map,Error},{filename:rel});
run('ai-resources/personality-engine.js');
const E=window.OrganonPersonalityEngine;
for(const id of E.order)run('ai-resources/personality-bank/'+id+'.js');
const check=E.validate();assert.ok(check.ok,JSON.stringify(check));assert.equal(check.moduleCount,10);
let cases=0;
for(const tier of [3,5,8,10])for(const v of [0,1,20,39,40,60,79,80,100])for(const seed of [1,42,20261211]){
 const manual=Object.fromEntries(E.manualIds(tier).map(id=>[id,Array(5).fill(v)]));
 const settings=E.fillSettings(tier,manual,seed);
 const args={tier,settings,seed,auto_seed:seed,display_name:'QA persona',custom_text:{reasoning_style:'Use clear arithmetic.'},identity:{age:42,gender:'custom example',nationality:'fictional',regional_background:'Harbour',cultural_expression:'Plain English'}};
 const p=E.generate(args);
 assert.equal(p.modules.length,10);
 assert.equal(p.modules.filter(m=>m.configuration==='manual').length,tier);
 assert.equal(p.modules.filter(m=>m.configuration==='automatic').length,10-tier);
 assert.ok(p.context.runtime_prompt.includes('Use clear arithmetic.'));
 assert.ok(p.context.runtime_prompt.includes('Age: 42'));
 assert.equal(p.context.runtime_prompt,E.generate(args).context.runtime_prompt);
 assert.equal(p.release_eligible,false);
 const instructions=p.modules.flatMap(m=>m.selected_instructions);
 assert.equal(new Set(instructions.map(i=>i.text.trim().toLowerCase())).size,instructions.length);
 for(const m of p.modules){
  const bank=E.modules().find(b=>b.module_id===m.id);
  for(const i of m.selected_instructions){const entry=bank.traits.find(t=>t.id===i.trait_id).instructions.find(x=>x.id===i.instruction_id);assert.ok(entry);assert.ok(i.intensity>=entry.min_intensity&&i.intensity<=entry.max_intensity);assert.equal(i.intensity,m.settings[i.trait_id]);}
  if(m.configuration==='manual'){assert.ok(Object.values(m.settings).every(n=>n===v));if(v===0)assert.equal(m.selected_instructions.length,0);}
 }
 assert.equal(JSON.stringify(p),JSON.stringify(JSON.parse(JSON.stringify(p))));
 cases++;
}
console.log('Personality engine:',cases,'deterministic generation cases passed;',check.uniqueInstructions,'unique bank instructions.');
