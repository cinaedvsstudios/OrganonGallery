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
const traitDetails={
 analytical:{icon:'analytics',detail:'A highly analytical character breaks complicated problems into smaller parts, compares competing explanations, looks for evidence and checks whether a conclusion follows logically. At lower intensity, this may be an occasional tool rather than the default response. Strong analytical reasoning does not necessarily mean coldness or a lack of imagination.',example:'When a plan fails, the character examines the sequence of events, identifies the likely cause and tests possible corrections.'},
 intuitive:{icon:'thinking',detail:'An intuitive character draws on familiar patterns, experience and subtle impressions to form an initial understanding, even when they cannot immediately explain every step. At high intensity, instinct is frequently the starting point for reasoning. Intuition can be combined with evidence-checking and does not guarantee that an impression is correct.',example:'When hearing an unfamiliar story, the character notices that something feels inconsistent and then considers why.'},
 creative:{icon:'idea',detail:'A creative character connects ideas across different subjects, imagines alternatives and explores possibilities beyond conventional explanations. Higher intensity encourages more original associations, analogies and experiments; lower intensity makes these less prominent. Creativity can coexist with careful logic and practical judgement.',example:'When an ordinary solution fails, the character borrows an idea from a completely different field and adapts it.'},
 reflective:{icon:'reading',detail:'A reflective character considers context, competing interpretations, past experiences and longer-term implications. Higher intensity encourages deliberate consideration before committing to an interpretation, including ethical or philosophical questions where relevant. Reflection is distinct from simply being indecisive or slow.',example:'When two people disagree, the character examines the assumptions and circumstances behind both perspectives before reaching a view.'},
 pragmatic:{icon:'objectives',detail:'A pragmatic character weighs feasible actions, available resources, costs, effort and real-world consequences. Higher intensity favours useful, achievable results over theoretical perfection. Pragmatism need not exclude idealism or imagination; it shapes how ideas are applied.',example:'When comparing several solutions, the character considers which will actually work with the available time, money and tools.'}
};
const escapeText=v=>String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function art(id,cls='pw-art'){const svg=window.OrganonIcons?.make(id,{theme:'dark',animated:true})||'';return '<span class="'+cls+'" aria-hidden="true">'+svg.replace(/<title>[\s\S]*?<\/title>/g,'')+'</span>'}
const cx=250,cy=176,r=119,angles=traits.map((_,i)=>-Math.PI/2+i*Math.PI*2/traits.length);
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
const levels=[{n:3,label:'Basic',icon:'compass'},{n:5,label:'Intermediate',icon:'puzzle'},{n:8,label:'Advanced',icon:'workflow'},{n:10,label:'Comprehensive',icon:'decision'}];
let values=traits.map(()=>50),point={x:0,y:0},manual=false,level=null;
function traitButton(t,cls,body,style=''){
 return '<button type="button" class="'+cls+'" data-pw-trait="'+t.id+'" aria-label="About '+t.label+'" aria-haspopup="dialog" title="'+escapeText(t.description)+'" '+style+'>'+body+'</button>';
}
function wheelMarkup(){
 const positions=[[50,8],[84,36],[72,89],[28,89],[16,36]];
 const buttons=traits.map((t,i)=>traitButton(t,'pw-wheel-trait',art(traitDetails[t.id].icon)+'<span>'+t.label+'</span>','style="--trait:'+t.color+';left:'+positions[i][0]+'%;top:'+positions[i][1]+'%"')).join('');
 const gradient=traits.map((t,i)=>t.color+' '+(i*100/traits.length)+'%').concat(traits[0].color+' 100%').join(',');
 return '<div class="pw-wheel-wrap"><div class="pw-wheel-colors" style="--wheel-gradient:conic-gradient(from 0deg,'+gradient+')"></div><svg class="pw-wheel" viewBox="0 0 500 352" role="img" aria-label="Reasoning style blending wheel. Independent accessible sliders below.">'+[1,2,3].map(n=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*n/3)+'" fill="none" stroke="white" stroke-opacity=".27"/>').join('')+'<circle data-handle cx="'+(cx+point.x*r)+'" cy="'+(cy+point.y*r)+'" r="10" fill="white" stroke="#181919" stroke-width="3"/></svg>'+buttons+'</div>';
}
function showLevels(container){
 container.innerHTML='<section class="personality-wizard"><div class="pw-panel"><div class="pw-heading"><h2>Level of control</h2></div><p class="pw-caption">Choose how many of the ten personality modules you want to configure yourself.</p><div class="pw-levels" role="group" aria-label="Level of control">'+levels.map(t=>'<label class="pw-level"><input type="radio" name="pw-level" value="'+t.n+'" '+(level===t.n?'checked':'')+'>'+art(t.icon,'pw-level-art')+'<span><strong>'+t.label+'</strong><span class="pw-level-detail">'+t.n+' of 10 modules · '+(t.n===10?'Full control':(10-t.n)+' automatically configured')+'</span><span class="pw-level-bars" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i'+(i<t.n?' class="selected"':'')+'></i>').join('')+'</span></span></label>').join('')+'</div><div class="pw-actions"><button type="button" class="button primary" data-pw-next '+(level===null?'disabled':'')+'>'+art('progress')+'Next →</button></div></div></section>';
 const next=container.querySelector('[data-pw-next]');
 container.querySelectorAll('input[name=pw-level]').forEach(s=>s.addEventListener('change',()=>{level=Number(s.value);next.disabled=false}));
 next.addEventListener('click',()=>{if(level!==null)showWheel(container)});
}
function showWheel(container){
 container.innerHTML='<section class="personality-wizard"><div class="pw-panel"><div class="pw-heading"><div><h2>Reasoning style</h2><p class="pw-caption">'+levels.find(t=>t.n===level).label+' · '+level+' of 10 modules selected</p></div><button class="button" type="button" data-pw-reset>'+art('iteration')+'Reset</button></div><p class="pw-caption">Drag the point to blend characteristics, or adjust each slider independently.</p>'+wheelMarkup()+'<div class="pw-mode"><span data-pw-mode></span><span>0–100 per characteristic</span></div>'+traits.map((t,i)=>'<div class="pw-row" style="--trait:'+t.color+'"><div class="pw-label"><span class="pw-dot"></span>'+traitButton(t,'pw-trait-label',art(traitDetails[t.id].icon)+'<span>'+t.label+'</span><span class="pw-info-mark" aria-hidden="true">i</span>')+'</div><input class="pw-slider" id="pw-'+t.id+'" aria-label="'+t.label+'" type="range" min="0" max="100" step="1" value="'+values[i]+'"><output class="pw-value" for="pw-'+t.id+'"></output></div>').join('')+'<div class="pw-actions"><button type="button" class="button" data-pw-back>'+art('compass')+'← Back</button></div></div><dialog class="pw-detail-dialog" aria-labelledby="pw-detail-title"><div class="pw-detail-header"><div class="pw-detail-art"></div><h2 id="pw-detail-title"></h2><button type="button" class="pw-detail-close" aria-label="Close characteristic details" title="Close">×</button></div><p class="pw-detail-short"></p><p class="pw-detail-text"></p><h3>Example behaviour</h3><p class="pw-detail-example"></p></dialog></section>';
 const root=container.querySelector('.personality-wizard'),svg=root.querySelector('.pw-wheel'),handle=svg.querySelector('[data-handle]'),sliders=[...root.querySelectorAll('input[type=range]')],outputs=[...root.querySelectorAll('output')];
 function sync(){sliders.forEach((s,i)=>{s.value=values[i];s.style.setProperty('--fill',values[i]+'%');outputs[i].textContent=values[i]+'%'});handle.setAttribute('cx',cx+point.x*r);handle.setAttribute('cy',cy+point.y*r);handle.style.opacity=manual?'.45':'1';root.querySelector('[data-pw-mode]').textContent=manual?'Custom slider configuration':'Wheel configuration';}
 function blend(x,y){const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}point={x,y};manual=false;values=angles.map(a=>clamp(50+50*(x*Math.cos(a)+y*Math.sin(a))));sync()}
 function move(e){const matrix=svg.getScreenCTM();if(!matrix)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const s=p.matrixTransform(matrix.inverse());blend((s.x-cx)/r,(s.y-cy)/r)}
 svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();svg.setPointerCapture(e.pointerId);move(e)});
 svg.addEventListener('pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))move(e)});
 sliders.forEach((s,i)=>s.addEventListener('input',()=>{values[i]=clamp(Number(s.value));manual=true;sync()}));
 const dialog=root.querySelector('.pw-detail-dialog');
 let trigger=null;
 root.querySelectorAll('[data-pw-trait]').forEach(button=>button.addEventListener('click',()=>{
  const t=traits.find(t=>t.id===button.dataset.pwTrait),d=traitDetails[t.id];trigger=button;
  dialog.querySelector('.pw-detail-art').innerHTML=art(d.icon);
  dialog.querySelector('#pw-detail-title').textContent=t.label;
  dialog.querySelector('.pw-detail-short').textContent=t.description;
  dialog.querySelector('.pw-detail-text').textContent=d.detail;
  dialog.querySelector('.pw-detail-example').textContent=d.example;
  dialog.showModal();
 }));
 dialog.querySelector('.pw-detail-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>trigger?.focus());
 root.querySelector('[data-pw-reset]').addEventListener('click',()=>blend(0,0));root.querySelector('[data-pw-back]').addEventListener('click',()=>showLevels(container));sync();
}
function mount(container){showLevels(container)}
window.OrganonPersonalityWizard={mount};
})();
