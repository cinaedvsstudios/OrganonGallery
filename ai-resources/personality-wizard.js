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
const levels=[{n:3,label:'Basic'},{n:5,label:'Intermediate'},{n:8,label:'Advanced'},{n:10,label:'Comprehensive'}];
let values=traits.map(()=>50),point={x:0,y:0},manual=false,level=null;
function wheelMarkup(){
 const labels=traits.map((t,i)=>'<text x="'+(cx+155*Math.cos(angles[i]))+'" y="'+(cy+155*Math.sin(angles[i])+4)+'" text-anchor="middle">'+t.label+'</text>').join('');
 const gradient=traits.map((t,i)=>t.color+' '+(i*100/traits.length)+'%').concat(traits[0].color+' 100%').join(',');
 return '<div class="pw-wheel-wrap"><div class="pw-wheel-colors" style="--wheel-gradient:conic-gradient(from 0deg,'+gradient+')"></div><svg class="pw-wheel" viewBox="0 0 400 352" role="img" aria-label="Reasoning style blending wheel. Independent accessible sliders below.">'+[1,2,3].map(n=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*n/3)+'" fill="none" stroke="white" stroke-opacity=".27"/>').join('')+labels+'<circle data-handle cx="'+(cx+point.x*r)+'" cy="'+(cy+point.y*r)+'" r="10" fill="white" stroke="#181919" stroke-width="3"/></svg></div>';
}
function showLevels(container){
 container.innerHTML='<section class="personality-wizard"><div class="pw-panel"><div class="pw-heading"><h2>Level of control</h2></div><p class="pw-caption">Choose how many of the ten personality modules you want to configure yourself.</p><div class="pw-levels" role="group" aria-label="Level of control">'+levels.map(t=>'<label class="pw-level"><input type="radio" name="pw-level" value="'+t.n+'" '+(level===t.n?'checked':'')+'><span><strong>'+t.label+'</strong><span class="pw-level-detail">'+t.n+' of 10 modules · '+(t.n===10?'Full control':(10-t.n)+' automatically configured')+'</span><span class="pw-level-bars" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i'+(i<t.n?' class="selected"':'')+'></i>').join('')+'</span></span></label>').join('')+'</div><div class="pw-actions"><button type="button" class="button primary" data-pw-next '+(level===null?'disabled':'')+'>Next →</button></div></div></section>';
 const next=container.querySelector('[data-pw-next]');
 container.querySelectorAll('input[name=pw-level]').forEach(s=>s.addEventListener('change',()=>{level=Number(s.value);next.disabled=false}));
 next.addEventListener('click',()=>{if(level!==null)showWheel(container)});
}
function showWheel(container){
 container.innerHTML='<section class="personality-wizard"><div class="pw-panel"><div class="pw-heading"><div><h2>Reasoning style</h2><p class="pw-caption">'+levels.find(t=>t.n===level).label+' · '+level+' of 10 modules selected</p></div><button class="button" type="button" data-pw-reset>Reset</button></div><p class="pw-caption">Drag the point to blend characteristics, or adjust each slider independently.</p>'+wheelMarkup()+'<div class="pw-mode"><span data-pw-mode></span><span>0–100 per characteristic</span></div>'+traits.map((t,i)=>'<div class="pw-row" style="--trait:'+t.color+'"><div class="pw-label"><span class="pw-dot"></span><label for="pw-'+t.id+'">'+t.label+'</label><button type="button" class="pw-info" aria-label="About '+t.label+'" aria-expanded="false" aria-controls="pw-desc-'+t.id+'">i</button><p class="pw-description" id="pw-desc-'+t.id+'" hidden>'+t.description+'</p></div><input class="pw-slider" id="pw-'+t.id+'" type="range" min="0" max="100" step="1" value="'+values[i]+'"><output class="pw-value" for="pw-'+t.id+'"></output></div>').join('')+'<div class="pw-actions"><button type="button" class="button" data-pw-back>← Back</button></div></div></section>';
 const root=container.querySelector('.personality-wizard'),svg=root.querySelector('svg'),handle=svg.querySelector('[data-handle]'),sliders=[...root.querySelectorAll('input[type=range]')],outputs=[...root.querySelectorAll('output')];
 function sync(){sliders.forEach((s,i)=>{s.value=values[i];s.style.setProperty('--fill',values[i]+'%');outputs[i].textContent=values[i]+'%'});handle.setAttribute('cx',cx+point.x*r);handle.setAttribute('cy',cy+point.y*r);handle.style.opacity=manual?'.45':'1';root.querySelector('[data-pw-mode]').textContent=manual?'Custom slider configuration':'Wheel configuration';}
 function blend(x,y){const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}point={x,y};manual=false;values=angles.map(a=>clamp(50+50*(x*Math.cos(a)+y*Math.sin(a))));sync()}
 function move(e){const matrix=svg.getScreenCTM();if(!matrix)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const s=p.matrixTransform(matrix.inverse());blend((s.x-cx)/r,(s.y-cy)/r)}
 svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();svg.setPointerCapture(e.pointerId);move(e)});
 svg.addEventListener('pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))move(e)});
 sliders.forEach((s,i)=>s.addEventListener('input',()=>{values[i]=clamp(Number(s.value));manual=true;sync()}));
 const infos=[...root.querySelectorAll('.pw-info')];
 function closeInfo(){infos.forEach(b=>{root.querySelector('#'+b.getAttribute('aria-controls')).hidden=true;b.setAttribute('aria-expanded','false')})}
 infos.forEach(b=>b.addEventListener('click',()=>{const p=root.querySelector('#'+b.getAttribute('aria-controls')),open=p.hidden;closeInfo();if(open){p.hidden=false;b.setAttribute('aria-expanded','true')}}));
 root.addEventListener('click',e=>{if(!e.target.closest('.pw-info,.pw-description'))closeInfo()});
 root.addEventListener('keydown',e=>{if(e.key==='Escape')closeInfo()});
 root.querySelector('[data-pw-reset]').addEventListener('click',()=>blend(0,0));root.querySelector('[data-pw-back]').addEventListener('click',()=>showLevels(container));sync();
}
function mount(container){showLevels(container)}
window.OrganonPersonalityWizard={mount};
})();
