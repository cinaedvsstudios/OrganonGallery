/* Focused regression test for configured browser-generated ZIPs. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const ctx={console,TextEncoder,Blob,URLSearchParams,setTimeout,clearTimeout,location:{search:''}};
ctx.window=ctx;
vm.createContext(ctx);
const load=name=>vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx,{filename:name});
for(const name of ['catalog.js','palettes.js','styles.js','previews/element-config.js','zip-download.js'])load(name);
const config=ctx.OrganonElementConfig;
const clean=v=>JSON.parse(JSON.stringify(v));
const fixtures={
 'editorial-site':{layout:'multiple',transition:'crossfade',navigation:'thumbnails',autoplay:true,arrows:false,loop:false,captions:false},
 'studio-carousel':{layout:'multiple',navigation:'none',loop:false},
 'story-frame':{layout:'multiple',transition:'crossfade',captions:false},
 'photo-gallery':{columns:4,spacing:22,lightbox:false},
 'comparison-slider':{orientation:'vertical',start:73},
 'bottom-sheet-drawer':{placement:'right',size:'large',dismissOnBackdrop:false},
 'map-results-explorer':{orientation:'vertical',proportion:'50'}
};
function extract(buffer){
 const files={};let offset=0;
 while(buffer.readUInt32LE(offset)===0x04034b50){
  const length=buffer.readUInt32LE(offset+18),nameLength=buffer.readUInt16LE(offset+26),extra=buffer.readUInt16LE(offset+28);
  const name=buffer.subarray(offset+30,offset+30+nameLength).toString('utf8');
  const start=offset+30+nameLength+extra;files[name]=buffer.subarray(start,start+length).toString('utf8');offset=start+length;
 }
 return files;
}
(async()=>{
 assert.equal(ctx.ORGANON_CATALOG.length,46);
 assert.equal(ctx.ORGANON_CATALOG.filter(t=>t.ready).length,46);
 assert.equal(config.nextIndex(3,1,4,false),3);
 assert.equal(config.nextIndex(3,1,4,true),0);
 assert.equal(config.nextIndex(0,-1,4,false),0);
 assert.equal(config.nextIndex(0,-1,4,true),3);
 assert.deepEqual(clean(config.normalize('gallery',{columns:'4',spacing:23,lightbox:false})),{columns:4,spacing:24,lightbox:false});
 assert.deepEqual(clean(config.normalize('comparisonSlider',{orientation:'invalid',start:200})),{orientation:'horizontal',start:100});
 for(const t of ctx.ORGANON_CATALOG){
  load('package-data/'+t.id+'.js');
  const selected=fixtures[t.id]?clean(config.normalize(t.kind,fixtures[t.id])):null;
  const blob=await ctx.createStyledDownload(t.id,'original',ctx.ORGANON_STYLES.default,selected);
  const files=extract(Buffer.from(await blob.arrayBuffer())),names=Object.keys(files);
  assert(!names.some(n=>/demo-images(?:\/|\.js)/.test(n)),t.id+' contains preview-only assets');
  const indexes=names.filter(n=>n.endsWith('/index.html')||n.endsWith('/bootstrap.js'));
  for(const name of indexes){
   assert(!files[name].includes('src="./demo-images.js"'),t.id+' references preview-only loader');
   if(name.endsWith('/index.html')){
    const dir=name.slice(0,name.lastIndexOf('/')+1);
    assert(files[dir+'element-config.js'],t.id+' missing runtime module');
    assert(files[dir+'element-config.css'],t.id+' missing runtime stylesheet');
   }
  }
  if(selected){
   const manifestName=names.find(n=>/\/(?:TEMPLATE|ELEMENT)-MANIFEST\.json$/.test(n));
   assert.deepEqual(JSON.parse(files[manifestName]).selected_element_config,selected,t.id);
   const instructions=names.find(n=>n.endsWith('/BUILD-INSTRUCTIONS.md'));
   assert(files[instructions].includes('Selected element configuration: '+JSON.stringify(selected)),t.id);
   const bootstrap=files[indexes.find(n=>n.endsWith('/bootstrap.js'))||indexes[0]];
   const fixed=JSON.parse(bootstrap.match(/const FIXED_CONFIG = (.*?);/)[1]);
   assert.deepEqual(fixed.element_config,selected,t.id);
  }
 }
 console.log('Passed: 46 dynamic ZIPs, 7 configured ZIPs, defaults and bounds, carousel loop logic, preview-only asset exclusion.');
})().catch(error=>{console.error(error);process.exitCode=1});
