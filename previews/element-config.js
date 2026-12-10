/* Element configuration shared by the gallery and standalone starters. */
(()=>{
 const carousel=[
  {key:'layout',label:'Image layout',type:'select',choices:[['single','Single image'],['multiple','Multiple images']],default:'single'},
  {key:'transition',label:'Transition',type:'select',choices:[['slide','Slide'],['crossfade','Crossfade']],default:'slide'},
  {key:'navigation',label:'Navigation',type:'select',choices:[['dots','Dots'],['thumbnails','Thumbnails'],['none','None']],default:'dots'},
  {key:'autoplay',label:'Autoplay',type:'checkbox',default:false},
  {key:'interval',label:'Autoplay interval (seconds)',type:'range',min:1,max:15,step:.5,default:4.5},
  {key:'pauseHover',label:'Pause on hover',type:'checkbox',default:true},
  {key:'swipe',label:'Touch / swipe navigation',type:'checkbox',default:false},
  {key:'imageWidth',label:'Image width (%)',type:'range',min:25,max:100,step:5,default:100},
  {key:'aspectRatio',label:'Image aspect ratio',type:'select',choices:[['original','Original'],['1/1','1:1'],['4/3','4:3'],['3/2','3:2'],['16/9','16:9'],['9/16','9:16']],default:'original'},
  {key:'imageLink',label:'Image link URL (optional)',type:'text',default:''},
  {key:'arrows',label:'Arrows',type:'checkbox',default:true},
  {key:'loop',label:'Loop',type:'checkbox',default:true},
  {key:'captions',label:'Captions',type:'checkbox',default:true}
 ];
 const gallery=[
  {key:'columns',label:'Columns',type:'select',choices:[[1,'1'],[2,'2'],[3,'3'],[4,'4']],default:3},
  {key:'spacing',label:'Spacing',type:'range',min:4,max:28,step:2,default:14},
  {key:'lightbox',label:'Lightbox',type:'checkbox',default:true}
 ];
 const comparison=[
  {key:'orientation',label:'Orientation',type:'select',choices:[['horizontal','Horizontal'],['vertical','Vertical']],default:'horizontal'},
  {key:'start',label:'Starting position',type:'range',min:0,max:100,step:1,default:50}
 ];
 const windows=[
  {key:'placement',label:'Placement',type:'select',choices:[['bottom','Bottom sheet'],['right','Side drawer']],default:'bottom'},
  {key:'size',label:'Size',type:'select',choices:[['small','Small'],['medium','Medium'],['large','Large']],default:'medium'},
  {key:'dismissOnBackdrop',label:'Dismiss on backdrop click',type:'checkbox',default:true}
 ];
 const split=[
  {key:'orientation',label:'Orientation',type:'select',choices:[['horizontal','Side by side'],['vertical','Stacked']],default:'horizontal'},
  {key:'proportion',label:'List / map proportion',type:'select',choices:[['original','Original'],['25','25 / 75'],['50','50 / 50'],['75','75 / 25']],default:'original'}
 ];
 const floatingWindows=[{key:'windowWidth',label:'Initial window width',type:'range',min:220,max:480,step:20,default:320},{key:'draggable',label:'Draggable',type:'checkbox',default:true},{key:'resizable',label:'Resizable',type:'checkbox',default:true}];
 const resizableSplit=[{key:'orientation',label:'Orientation',type:'select',choices:[['horizontal','Side by side'],['vertical','Stacked']],default:'horizontal'},{key:'proportion',label:'Initial pane proportion (%)',type:'range',min:15,max:85,step:5,default:50}];
 const tour=[{key:'position',label:'Tooltip position',type:'select',choices:[['auto','Automatic'],['above','Above'],['below','Below']],default:'auto'}];
 const notifications=[{key:'position',label:'Position',type:'select',choices:[['top-right','Top right'],['top-left','Top left'],['bottom-right','Bottom right'],['bottom-left','Bottom left']],default:'top-right'},{key:'duration',label:'Duration (seconds; 0 = manual)',type:'range',min:0,max:15,step:1,default:4},{key:'animation',label:'Animation',type:'select',choices:[['slide','Slide'],['fade','Fade'],['none','None']],default:'slide'}];
 const schemas={editorial:carousel,studioCarousel:carousel,storyFrame:carousel,gallery,comparisonSlider:comparison,bottomSheetDrawer:windows,mapResultsExplorer:split,imageCarousel:carousel,floatingWindowManager:floatingWindows,resizableSplitWorkspace:resizableSplit,interactiveFeatureTour:tour,notificationCentre:notifications};
 function schema(kind){return schemas[kind]||[]}
 function normalize(kind,value={}){
  if(!value||typeof value!=='object')value={};
  return Object.fromEntries(schema(kind).map(field=>{
   let v=value[field.key];
   if(field.type==='checkbox')v=typeof v==='boolean'?v:field.default;
   else if(field.type==='select')v=field.choices.find(([id])=>String(id)===String(v))?.[0]??field.default;
   else if(field.type==='text'){try{const u=new URL(String(v||'').trim());v=['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:field.default}catch{v=field.default}}
   else if(typeof v!=='number'||!Number.isFinite(v))v=field.default;
   else v=Math.max(field.min,Math.min(field.max,Math.round(v/field.step)*field.step));
   return [field.key,v];
  }));
 }
 function read(kind){
  let value={};try{value=(typeof FIXED_CONFIG!=='undefined'&&FIXED_CONFIG)?FIXED_CONFIG.element_config:JSON.parse(new URLSearchParams(location.search).get('element_config')||'{}')}catch{}
  return normalize(kind,value);
 }
 function images(settings,label,variant,labels=null){
  const render=n=>{const art=cImage(labels?labels[n]:label,n).replace('<div class="c-image','<div data-demo-index="'+n+'" class="c-image');if(!settings.imageLink)return art;const href=settings.imageLink.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');return '<a class="og-carousel-image-link" href="'+href+'" target="_blank" rel="noopener noreferrer">'+art+'</a>'};
  const first=render(variant);
  if(settings.layout!=='multiple'||(labels&&!settings.loop&&variant===labels.length-1))return first;
  const second=labels?(variant+1)%labels.length:variant+1;
  return '<div class="og-carousel-images">'+first+render(second)+'</div>';
 }
 function nextIndex(current,delta,count,loop){return loop?(current+delta+count)%count:Math.max(0,Math.min(count-1,current+delta))}
 function applyCarousel(settings,{prev,next,navigation,current,count,stage,animate=false,direction=1,thumbnailOffset=0}){
  document.body.classList.toggle('og-carousel-no-captions',!settings.captions);
  if(stage){stage.classList.add('og-carousel-stage');stage.style.setProperty('--og-carousel-width',settings.imageWidth+'%');stage.classList.toggle('og-carousel-sized',settings.imageWidth!==100);stage.classList.toggle('og-carousel-ratio',settings.aspectRatio!=='original');if(settings.aspectRatio!=='original')stage.style.setProperty('--og-carousel-ratio',settings.aspectRatio);stage.classList.toggle('og-carousel-swipe',settings.swipe)}
  for(const [button,isEdge] of [[prev,current===0],[next,current===count-1]]){
   if(!button)continue;button.style.visibility=settings.arrows?'':'hidden';button.disabled=!settings.arrows||(!settings.loop&&isEdge);button.setAttribute('aria-hidden',String(!settings.arrows));button.tabIndex=settings.arrows?0:-1;
  }
  if(navigation){
   navigation.hidden=settings.navigation==='none';
   navigation.classList.toggle('og-carousel-thumbnails',settings.navigation==='thumbnails');
   if(settings.navigation==='thumbnails')Array.from(navigation.querySelectorAll('button')).forEach((button,i)=>{
    const source=window.ORGANON_DEMO_IMAGE_SRC?.(i+thumbnailOffset);
    if(source){const image=document.createElement('img');image.src=source;image.alt='';button.replaceChildren(image)}
    else{const template=document.createElement('template');template.innerHTML=cImage('Image placeholder',i+thumbnailOffset);const svg=template.content.querySelector('svg');if(svg){svg.setAttribute('aria-hidden','true');button.replaceChildren(svg)}}
   });
  }
  if(stage&&animate&&typeof stage.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   stage.getAnimations?.().forEach(a=>a.cancel());
   const frames=settings.transition==='crossfade'?[{opacity:0},{opacity:1}]:[{opacity:.4,transform:'translateX('+20*direction+'px)'},{opacity:1,transform:'translateX(0)'}];
   stage.animate(frames,{duration:260,easing:'ease-out'});
  }
 }
 function autoplay(settings,advance,stage=document.querySelector('.og-carousel-stage')){
  let hover=false,start=null,suppressClick=false;
  if(stage){stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=true});stage.addEventListener('pointerleave',()=>{hover=false});
   stage.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false}},true);
   if(settings.swipe){stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')start={id:e.pointerId,x:e.clientX,y:e.clientY}});stage.addEventListener('pointercancel',()=>{start=null});stage.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>=50&&Math.abs(dx)>Math.abs(dy)*1.5){suppressClick=true;advance(dx<0?1:-1);setTimeout(()=>{suppressClick=false},400)}})}
  }
  if(settings.autoplay)setInterval(()=>{if(!document.hidden&&!document.querySelector('dialog[open]')&&!(settings.pauseHover&&hover))advance(1)},settings.interval*1000);
 }
 window.OrganonElementConfig={schema,normalize,read,images,nextIndex,applyCarousel,autoplay};
})();
