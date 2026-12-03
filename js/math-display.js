// Presentation only: do not modify bank values or canonical hash.
// Numeric fractions and parenthesized arithmetic operands, not units/URLs.
const pattern=/(?<![\p{L}\d/])(?:(\d+)[ \u00a0]+)?(\d+|\([\d\s×·*+−–\-:.,]+\))[ \u00a0]*\/[ \u00a0]*(\d+|\([\d\s×·*+−–\-:.,]+\))(?![\p{L}\d/])/gu;
export function fractionParts(value){
 const text=String(value??'');const out=[];let end=0;
 for(const m of text.matchAll(pattern)){
  if(m.index>end)out.push({text:text.slice(end,m.index)});
  const strip=x=>x.startsWith('(')&&x.endsWith(')')?x.slice(1,-1):x;
  out.push({raw:m[0],whole:m[1]??'',numerator:strip(m[2]),denominator:strip(m[3])});
  end=m.index+m[0].length;
 }
 if(end<text.length)out.push({text:text.slice(end)});
 return out;
}
export function hasFraction(text){return fractionParts(text).some(p=>'raw' in p)}
export function renderMath(target,value){
 const doc=target.ownerDocument,frag=doc.createDocumentFragment();
 for(const p of fractionParts(value)){
  if(!('raw' in p)){frag.append(doc.createTextNode(p.text));continue}
  const group=doc.createElement('span');group.className='math-number';group.setAttribute('role','math');group.setAttribute('aria-label',(p.whole?p.whole+' целых, ':'')+'дробь: '+p.numerator+' / '+p.denominator);
  if(p.whole){const whole=doc.createElement('span');whole.className='math-whole';whole.textContent=p.whole;whole.setAttribute('aria-hidden','true');group.append(whole)}
  const f=doc.createElement('span');f.className='math-fraction';f.setAttribute('aria-hidden','true');
  for(const [cls,text] of [['math-numerator',p.numerator],['math-denominator',p.denominator]]){const s=doc.createElement('span');s.className=cls;s.textContent=text;f.append(s)}
  group.append(f);frag.append(group);
 }
 target.replaceChildren(frag);return target;
}
