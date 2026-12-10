const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const sandbox = {window:{}, Blob, TextEncoder, Uint8Array, DataView, Map, Promise, JSON, Object, Array, Error, setTimeout};
vm.createContext(sandbox);
for (const file of ['catalog.js','palettes.js','styles.js','zip-download.js']) vm.runInContext(read(file),sandbox,{filename:file});
const w=sandbox.window, catalog=w.ORGANON_CATALOG, palettes=w.ORGANON_PALETTES;
const style=JSON.parse(read('styles.js').split('=').slice(1).join('=').trim().replace(/;$/,'')).default;
const ids=fs.readdirSync(path.join(root,'package-data')).filter(x=>x.endsWith('.js')).sort();
assert.equal(catalog.length,53);assert.equal(catalog.filter(x=>x.ready).length,53);assert.equal(palettes.length,21);
assert.deepEqual(ids,Array.from(catalog,t=>t.id+'.js').sort());
function unpack(buffer){
  const files={};let offset=0;
  while(buffer.readUInt32LE(offset)===0x04034b50){
    assert.equal(buffer.readUInt16LE(offset+8),0);
    const size=buffer.readUInt32LE(offset+18), nameSize=buffer.readUInt16LE(offset+26), extra=buffer.readUInt16LE(offset+28);
    const start=offset+30+nameSize+extra;
    files[buffer.toString('utf8',offset+30,offset+30+nameSize)]=buffer.toString('utf8',start,start+size);
    offset=start+size;
  }
  assert.equal(buffer.readUInt32LE(offset),0x02014b50);
  assert.equal(buffer.readUInt32LE(buffer.length-22),0x06054b50);
  assert.equal(buffer.readUInt16LE(buffer.length-12),Object.keys(files).length);
  return files;
}
function checkHtml(files, entry, kind, palette, native=false){
  const html=files[entry];assert.ok(html,entry);
  const dir=entry.slice(0,entry.lastIndexOf('/')+1);
  for(const m of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="\.\/([^"]+)"/g))assert.ok(files[dir+m[1]],entry+' missing '+m[1]);
  const inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const code=native?files[dir+'bootstrap.js']:inline.join('\n');
  if(native)assert.equal(inline.length,0);
  new vm.Script(code,{filename:entry});
  const config=JSON.parse(code.match(/const FIXED_CONFIG = (.*?);/)[1]);
  assert.equal(config.theme,palette);assert.equal(config.kind,kind);
  assert.ok(code.includes(kind+'();'));
  if(['dashboard','board','table','extension'].includes(kind))assert.ok(code.includes('function '+kind+'('));
}
(async()=>{
 for(const t of catalog){
  vm.runInContext(read('package-data/'+t.id+'.js'),sandbox,{filename:t.id});
  const folder=(t.category==='elements'?'additional-element-':'')+t.id;
  const theme=palettes[1].id;
  const settings={...style,preset:'qa-custom',borderThickness:3};
  const files=unpack(Buffer.from(await (await w.createStyledDownload(t.id,theme,settings)).arrayBuffer()));
  const m=JSON.parse(files[folder+'/'+(t.category==='elements'?'ELEMENT':'TEMPLATE')+'-MANIFEST.json']);
  assert.equal(m.template_id,t.id);assert.equal(m.selected_palette.id,theme);assert.equal(m.selected_style.preset,'qa-custom');
  assert.ok(files[folder+'/BUILD-INSTRUCTIONS.md'].includes('Selected palette: '+palettes[1].name));
  assert.ok(files[folder+'/PROJECT-BRIEF.md']);
  assert.ok(files[folder+'/style-config.js'].includes('qa-custom'));
  assert.equal(files[folder+'/element-config.css'],read('previews/element-config.css'),t.id+' shared configuration stylesheet drift');
  if(files[folder+'/elements-v2.js'])assert.equal(files[folder+'/elements-v2.js'],read('previews/elements-v2.js'),t.id+' recovered renderer drift');
  if(t.category==='extension')assert.equal(files[folder+'/extension/element-config.css'],read('previews/element-config.css'),t.id+' native configuration stylesheet drift');
  checkHtml(files,folder+'/index.html',t.kind,theme);
  if(t.category==='extension'){
   const manifest=JSON.parse(files[folder+'/extension/manifest.json']);assert.equal(manifest.manifest_version,3);
   checkHtml(files,folder+'/extension/index.html',t.kind,theme,true);
   assert.ok(files[folder+'/extension/style-config.js'].includes('qa-custom'));
   if(t.id==='pocket-panel'){assert.equal(manifest.action.default_popup,'index.html');assert.equal(manifest.permissions,undefined);}
  }
 }
 for(const p of palettes){const files=unpack(Buffer.from(await (await w.createStyledDownload('overview',p.id,style)).arrayBuffer()));assert.equal(JSON.parse(files['overview/TEMPLATE-MANIFEST.json']).selected_palette.id,p.id);}
 console.log('Verified 53 dynamic ZIPs, all 21 palettes, package instructions, manifests, bootstrap syntax and assets.');
})().catch(e=>{console.error(e);process.exitCode=1;});
