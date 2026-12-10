/* AI Personality Wizard — single reasoning-style module prototype. */
(function(){
'use strict';
const traits=[
 {id:'analytical',label:'Analytical',color:'#4b84bf',description:'Breaks problems into logical components, examines mechanisms, tests assumptions and prioritises evidence.'},
 {id:'intuitive',label:'Intuitive',color:'#9a2f4f',description:'Uses experience, impressions and pattern recognition to form conclusions, often before fully articulating the reasoning.'},
 {id:'creative',label:'Creative',color:'#e0a360',description:'Connects unrelated concepts, explores unconventional possibilities and generates imaginative interpretations.'},
 {id:'reflective',label:'Reflective',color:'#9275c7',description:'Considers competing perspectives, historical context and wider implications before reaching conclusions.'},
 {id:'pragmatic',label:'Pragmatic',color:'#449e92',description:'Prioritises achievable outcomes, practical constraints, costs and the consequences of decisions.'}
];
const cx=200,cy=176,r=124,angles=traits.map((_,i)=>-Math.PI/2+i*Math.PI*2/traits.length);
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
let values=traits.map(()=>50),point={x:0,y:0},manual=false;
function wheelMarkup(){
 const sectors=traits.map((t,i)=>{
  const a=angles[i]-Math.PI/5,b=angles[i]+Math.PI/5;
  return '<path fill="'+t.color+'" d="M'+cx+' '+cy+' L'+(cx+r*Math.cos(a))+' '+(cy+r*Math.sin(a))+' A'+r+' '+r+' 0 0 1 '+(cx+r*Math.cos(b))+' '+(cy+r*Math.sin(b))+' Z"/>';
 }).join('');
 const labels=traits.map((t,i)=>'<text x="'+(cx+155*Math.cos(angles[i]))+'" y="'+(cy+155*Math.sin(angles[i])+4)+'" text-anchor="middle">'+t.label+'</text>').join('');
 return '<svg class="pw-wheel" viewBox="0 0 400 352" role="img" aria-label="Reasoning style blending wheel. Independent accessible sliders below.">'+sectors+[1,2,3].map(n=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*n/3)+'" fill="none" stroke="white" stroke-opacity=".4"/>').join('')+labels+'<circle data-handle cx="'+(cx+point.x*r)+'" cy="'+(cy+point.y*r)+'" r="10" fill="white" stroke="#181919" stroke-width="3"/></svg>';
}
function mount(container){
 container.innerHTML='<section class="personality-wizard"><div class="pw-panel"><div class="pw-heading"><h2>Reasoning style</h2><button class="button" type="button" data-pw-reset>Reset</button></div><p class="pw-caption">Drag the point to blend characteristics, or adjust each slider independently.</p>'+wheelMarkup()+'<div class="pw-mode"><span data-pw-mode></span><span>0–100 per characteristic</span></div>'+traits.map((t,i)=>'<div class="pw-row" style="--trait:'+t.color+'"><div class="pw-label"><span class="pw-dot"></span><label for="pw-'+t.id+'">'+t.label+'</label><button type="button" class="pw-info" aria-label="About '+t.label+'" aria-expanded="false" aria-controls="pw-desc-'+t.id+'">i</button></div><output class="pw-value" for="pw-'+t.id+'"></output><input class="pw-slider" id="pw-'+t.id+'" type="range" min="0" max="100" step="1" value="'+values[i]+'"><p class="pw-description" id="pw-desc-'+t.id+'" hidden>'+t.description+'</p></div>').join('')+'</div></section>';
 const root=container.querySelector('.personality-wizard'),svg=root.querySelector('svg'),handle=svg.querySelector('[data-handle]'),sliders=[...root.querySelectorAll('input[type=range]')],outputs=[...root.querySelectorAll('output')];
 function sync(){sliders.forEach((s,i)=>{s.value=values[i];outputs[i].textContent=values[i]+'%'});handle.setAttribute('cx',cx+point.x*r);handle.setAttribute('cy',cy+point.y*r);handle.style.opacity=manual?'.45':'1';root.querySelector('[data-pw-mode]').textContent=manual?'Custom slider configuration':'Wheel configuration';}
 function blend(x,y){const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}point={x,y};manual=false;values=angles.map(a=>clamp(50+50*(x*Math.cos(a)+y*Math.sin(a))));sync()}
 function move(e){const matrix=svg.getScreenCTM();if(!matrix)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const s=p.matrixTransform(matrix.inverse());blend((s.x-cx)/r,(s.y-cy)/r)}
 svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();svg.setPointerCapture(e.pointerId);move(e)});
 svg.addEventListener('pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))move(e)});
 sliders.forEach((s,i)=>s.addEventListener('input',()=>{values[i]=clamp(Number(s.value));manual=true;sync()}));
 root.querySelectorAll('.pw-info').forEach(b=>b.addEventListener('click',()=>{const p=document.getElementById(b.getAttribute('aria-controls'));p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden))}));
 root.querySelector('[data-pw-reset]').addEventListener('click',()=>blend(0,0));sync();
}
window.OrganonPersonalityWizard={mount};
})();
