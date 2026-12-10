/* Shared image illustrations for gallery previews only. Not packaged in downloads. */
(()=>{
 const names=['abstract','moon-surface','green-field','birthday-present','crystal-ball','goldfish-bowl','wine','coffee-cup','company-logo'];
 const labels=['Abstract artwork','Moon surface','Green field','Birthday present','Crystal ball','Goldfish bowl','Wine bottle and glass','Coffee cup','CompanyLOGO'];
 const base=new URL('./demo-images/',document.currentScript.src);
 const index=n=>((Number(n)||0)%names.length+names.length)%names.length;
 const url=n=>new URL(names[index(n)]+'.svg',base).href;
 window.ORGANON_DEMO_IMAGE_SRC=url;
 function replaceArt(svg,n){
  if(!svg||svg.dataset.demoImage)return;
  const [x,y,w,h]=(svg.getAttribute('viewBox')||'0 0 400 260').split(/\s+/).map(Number);
  if(!w||!h)return;
  const image=document.createElementNS('http://www.w3.org/2000/svg','image');
  for(const [key,value] of Object.entries({x,y,width:w,height:h,preserveAspectRatio:'xMidYMid slice',href:url(n)}))image.setAttribute(key,value);
  svg.replaceChildren(image);svg.dataset.demoImage=names[index(n)];
  svg.style.opacity='1';
  if(svg.classList.contains('photo-art'))svg.setAttribute('aria-label',labels[index(n)]);
 }
 function apply(){
  if(!document.getElementById('root'))return;
  document.querySelectorAll('.c-image > svg:not([data-demo-image])').forEach(svg=>{
   const box=svg.parentElement,label=box.getAttribute('aria-label')||'';
   const n=label.match(/(\d+)$/);
   const cx=Number(svg.querySelector('circle')?.getAttribute('cx'));
   const variant=Number.isFinite(cx)?Math.round((cx-60)/7):0;
   const explicit=box.dataset.demoIndex;
   replaceArt(svg,explicit!==undefined?Number(explicit):n?Number(n[1])-1:variant);
  });
  document.querySelectorAll('svg.photo-art:not([data-demo-image])').forEach(svg=>{
   const n=Number((svg.getAttribute('aria-label')||'').match(/(\d+)$/)?.[1]||1)-1;
   replaceArt(svg,n+3);
  });
  document.querySelectorAll('.image-placeholder:not([data-demo-image])').forEach((el,i)=>{
   const n=i===0?8:i;
   el.dataset.demoImage=names[index(n)];el.style.backgroundImage='url("'+url(n)+'")';
  });
  const panorama=document.querySelector('.panorama-backdrop:not([data-demo-image])');
  if(panorama){panorama.dataset.demoImage='green-field';panorama.style.backgroundImage='url("'+url(2)+'")';}
 }
 const style=document.createElement('style');
 style.textContent='.c-image>svg[data-demo-image]{width:100%;max-width:100%;display:block}.image-placeholder[data-demo-image],.panorama-backdrop[data-demo-image]{background-size:cover;background-position:center}.image-placeholder[data-demo-image]>svg{visibility:hidden}.image-placeholder[data-demo-image]>small{background:var(--bg);color:var(--text);padding:6px 12px;border-radius:6px}.panorama-backdrop[data-demo-image]:before,.panorama-backdrop[data-demo-image]:after{display:none}';
 document.head.append(style);
 const start=()=>{apply();new MutationObserver(apply).observe(document.body,{childList:true,subtree:true});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
