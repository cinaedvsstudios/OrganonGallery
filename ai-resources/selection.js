// Organon — pure wizard selection logic, draft 0.1.
// Takes actual catalogue and rules; no network, storage or UI dependencies.
function selectFramework(rules,catalogue,input={}){
  const valid=(items,id)=>items.some(x=>x.id===id);
  const provider=valid(rules.providers,input.provider)?input.provider:null;
  const account=valid(rules.accounts,input.account)?input.account:null;
  const allowedStorage=provider&&account?(rules.storageByProvider[provider]?.[account]||[]):[];
  const storage=allowedStorage.includes(input.storage)?input.storage:null;
  const allowedModes=storage?["native","workspace-manual",...(rules.linkedCandidates.includes(storage)?["workspace-linked"]:[])]:[];
  const mode=allowedModes.includes(input.mode)?input.mode:null;
  const level=valid(rules.detailLevels,input.detail)?input.detail:null;
  const outcomeIds=Array.isArray(input.outcomes)?input.outcomes:[];
  const outcomes=rules.outcomes.filter(o=>outcomeIds.includes(o.id));
  const moduleReasons={};
  if(level)for(const o of outcomes)for(const id of o.modules[level]||[])(moduleReasons[id]??=[]).push(o.label);
  const optional=catalogue.modules.filter(m=>m.kind==="optional");
  const core=catalogue.modules.filter(m=>m.kind==="core");
  const recommended=optional.filter(m=>Object.hasOwn(moduleReasons,m.id));
  const add=Array.isArray(input.addModules)?input.addModules:[];
  const remove=Array.isArray(input.removeModules)?input.removeModules:[];
  const selected=optional.filter(m=>(Object.hasOwn(moduleReasons,m.id)||add.includes(m.id))&&!remove.includes(m.id));
  const requestedSolutions=new Set(["SOL-013"]);
  const selectedStorage=rules.storage.find(s=>s.id===storage);
  for(const id of selectedStorage?.solutions||[])requestedSolutions.add(id);
  for(const o of outcomes)for(const id of o.solutions||[])requestedSolutions.add(id);
  if(mode==="workspace-manual")requestedSolutions.add("SOL-001");
  if(mode?.startsWith("workspace-"))requestedSolutions.add("SOL-003");
  const ref=catalogue.references.find(r=>r.id==="REF-SOLUTIONS");
  const solutionIds=(ref?.entries||[]).filter(id=>requestedSolutions.has(id));
  return {configuration:{provider,account,storage,mode,detail:level,outcomes:outcomes.map(o=>o.id)},storageOptions:rules.storage.filter(s=>allowedStorage.includes(s.id)).sort((a,b)=>allowedStorage.indexOf(a.id)-allowedStorage.indexOf(b.id)),interactionOptions:rules.interactions.filter(m=>allowedModes.includes(m.id)),recommendedModuleIds:recommended.map(m=>m.id),selectedModuleIds:selected.map(m=>m.id),coreModuleIds:core.map(m=>m.id),moduleReasons,solutionIds,includeWorkspace:!!mode?.startsWith("workspace-"),linkedVerificationPending:mode==="workspace-linked",complete:!!(provider&&account&&storage&&mode&&level&&outcomes.length)};
}
window.OrganonSelectFramework=selectFramework;
