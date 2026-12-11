/* Read-only reference carousels; do not modify wizard slider state. */
(function install(g){
"use strict";
const data=g.OrganonCharacterReferences;
const sides=["A","B"],colors={A:"#f2be4d",B:"#55d9f2"};
const profiles=new Map(data.profiles.map(p=>[p.id,p]));
const modulo=(n,m)=>(n%m+m)%m;
function initial(moduleId){
 const d=data.defaults[moduleId];
 if(!d)throw Error("Unknown character hint module");
 return {moduleId,A:data.groups.A.indexOf(d.A),B:data.groups.B.indexOf(d.B),mobile:"A"};
}
function current(state,side){return profiles.get(data.groups[side][state[side]])}
function cycle(state,side,delta){return {...state,[side]:modulo(state[side]+delta,data.groups[side].length)}}
function projection(values){
 let x=0,y=0;
 values.forEach((v,i)=>{const a=-Math.PI/2+i*Math.PI*2/5;x+=(v-50)*Math.cos(a)/125;y+=(v-50)*Math.sin(a)/125});
 const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}return {x,y};
}
function mount(root,module){
 const doc=root.ownerDocument||document, panel=root.querySelector(".pw-panel"),svg=panel?.querySelector(".pw-wheel"),handle=svg?.querySelector("[data-handle]");
 if(!panel||!svg||!handle)return;
 let state=initial(module.module_id);
 const el=(tag,cls,content)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n};
 const btn=(label,text,fn)=>{const n=el("button","pw-hint-arrow",text);n.type="button";n.setAttribute("aria-label",label);n.title=label;n.addEventListener("click",fn);return n};
 const layout=el("div","pw-hint-layout");
 root.insertBefore(layout,panel);layout.append(panel);panel.classList.add("pw-hint-main");
 root.classList.add("pw-with-hints");
 const mobileNav=el("div","pw-hint-mobile-nav");
 const mobileLabel=el("span","pw-hint-counter");
 const switchSide=btn("Next character hint","Next hint →",()=>{state={...state,mobile:state.mobile==="A"?"B":"A"};renderMobile()});
 mobileNav.append(mobileLabel,switchSide);layout.append(mobileNav);
 const ns="http://www.w3.org/2000/svg";
 const refs={};
 for(const side of sides){
  const card=el("aside","pw-hint-card pw-hint-"+side.toLowerCase());card.setAttribute("aria-label","Character hints "+side);card.style.setProperty("--pw-hint-color",colors[side]);
  const top=el("div","pw-hint-head");
  const prev=btn("Previous character in list "+side,"‹",()=>{state=cycle(state,side,-1);render(side)});
  const counter=el("span","pw-hint-counter");
  const next=btn("Next character in list "+side,"›",()=>{state=cycle(state,side,1);render(side)});
  top.append(prev,counter,next);
  const content=el("div","pw-hint-content");content.setAttribute("aria-live","polite");content.setAttribute("aria-atomic","true");
  card.append(top,content);layout.append(card);
  const mark=doc.createElementNS(ns,"g");mark.setAttribute("pointer-events","none");mark.setAttribute("data-pw-reference",side);mark.setAttribute("aria-hidden","true");
  const ring=doc.createElementNS(ns,"circle");ring.setAttribute("r",side==="A"?"13":"18");ring.setAttribute("fill","none");ring.setAttribute("stroke",colors[side]);ring.setAttribute("stroke-width","3.5");
  const label=doc.createElementNS(ns,"text");label.setAttribute("fill",colors[side]);label.setAttribute("font-weight","800");label.setAttribute("font-size","15");label.setAttribute("text-anchor","middle");label.setAttribute("paint-order","stroke");label.setAttribute("stroke","#152331");label.setAttribute("stroke-width","3");label.textContent=side;
  mark.append(ring,label);svg.insertBefore(mark,handle);
  refs[side]={card,counter,content,ring,label};
 }
 function render(side){
  const {counter,content,ring,label}=refs[side],p=current(state,side),values=p.settings[module.module_id];
  counter.textContent=side+" · "+(state[side]+1)+" / 10";
  const kicker=el("div","pw-hint-kicker","HINT · "+side),dot=el("span","pw-hint-dot");kicker.prepend(dot);
  const name=el("h3","pw-hint-name",p.name),source=el("div","pw-hint-source",p.source);
  const version=el("div","pw-hint-version",p.version);
  const intro=el("p","pw-hint-intro","If this was "+p.name+", their "+module.title.toLowerCase()+" settings might look like this:");
  const list=el("div","pw-hint-values");
  module.traits.forEach((t,i)=>{
   const row=el("div","pw-hint-value"),line=el("div","pw-hint-value-label"),track=el("div","pw-hint-track"),fill=el("span");
   line.append(el("span","",t.label),el("strong","",String(values[i])));
   fill.style.width=values[i]+"%";track.append(fill);row.append(line,track);list.append(row);
  });
  const note=el("p","pw-hint-note",p.description);
  const identity=el("div","pw-hint-identity"),details=el("div","pw-hint-identity-text"),portrait=el("img","pw-hint-portrait"),portraitSource=g.OrganonCharacterPortraits?.[p.id];
  portrait.alt="";portrait.width=56;portrait.height=56;portrait.dataset.pwPortrait=p.id;
  if(portraitSource){portrait.src=portraitSource;identity.append(portrait)}
  details.append(name,source,version);identity.append(details);
  content.replaceChildren(kicker,identity,intro,list,note,el("p","pw-hint-disclaimer","Illustrative interpretation, not an official assessment."));
  const pos=projection(values),x=250+119*pos.x,y=176+119*pos.y;
  ring.setAttribute("cx",x);ring.setAttribute("cy",y);label.setAttribute("x",x+(side==="A"?-13:13));label.setAttribute("y",y-21);
 }
 function renderMobile(){
  mobileLabel.textContent="Character hint "+(state.mobile==="A"?"1":"2")+" of 2";
  for(const side of sides)refs[side].card.dataset.pwHintActive=String(side===state.mobile);
  switchSide.setAttribute("aria-label","Show character hint "+(state.mobile==="A"?"B":"A"));
 }
 render("A");render("B");renderMobile();
 return {getState:()=>({...state})};
}
g.OrganonCharacterHints={initial,current,cycle,projection,mount};
})(window);
