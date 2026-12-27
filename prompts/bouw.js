const fs=require('fs'),d=require('./data.js'),H=JSON.parse(fs.readFileSync(__dirname+'/honden.json','utf8'));
let n=10;const G=d.map(g=>({id:g.id,t:g.t,s:g.s,p:g.p.map(([id,t,h,p,tip])=>({id,n:++n,t,h,p,tip}))}));
const voor={};for(const p of d.OUD){const[gi,v]=d.PLEK[p.id],L=G.find(g=>g.id===gi).p;let k=v?L.findIndex(x=>x.id===v):voor[gi]||0;if(k<0)throw 'plek '+p.id;if(!v)voor[gi]=k+1;L.splice(k,0,{id:p.id,n:p.n,t:p.t,h:p.h,p:p.p,tip:p.tip,st:p.st})}
const alle=G.flatMap(g=>g.p),nr=x=>{const p=alle.find(p=>p.n===x);if(!p)throw 'nummer '+x;return p};
n=Math.max(...alle.map(p=>p.n));if(new Set(alle.map(p=>p.n)).size!==alle.length||new Set(alle.map(p=>p.id)).size!==alle.length||alle.length!==n)throw 'dubbel of gat in de nummers';
for(const g of G)for(const p of g.p){p.st??=d.stijl(g.id,p.id);
  // op de dekken staat een cijfer, dus "no text" geldt voor al het andere
  if(/digit/.test(p.p)&&!/^(hok-|spel-)/.test(p.id))p.p=p.p.replace(/no text, no logos/,'no text except the jacket digits, no logos');
  if(!d.NAT.includes(p.id))p.p=p.p.replace(d.FIJN,d.FIJN+d.DROOG);
  if(d.LICHT[p.id]){const a='warm late afternoon light from the left';if(!p.p.includes(a))throw 'licht '+p.id;p.p=p.p.replace(a,d.LICHT[p.id]);p.licht=1}
  // welke foto's erbij: honden alleen de kleur, andere uit de tekst
  p.u=p.id in d.KLEUR?[d.KLEUR[p.id]].filter(Boolean):(p.tip?.match(/\b(?:bouw|kleur|ren|kop|hok|start|pup|galop)[a-z0-9-]*/g)||[]).filter(x=>d.OPPC.includes(x));
  for(const x of p.u)if(!d.OPPC.includes(x))throw 'niet op de pc: '+x;
  if(p.id in d.KLEUR){p.tip='';p.b=1}else if(p.u.length)p.tip=(p.tip.match(/(?:alleen|voor) [^.]*\./)||[''])[0].replace(/^./,c=>c.toUpperCase());
  if(/^hond-/.test(p.id))p.v=['teef','reu'];else if(/^grey-(ges|zw|bo)/.test(p.id))p.v=['reu'];if(p.v&&!p.p.includes(' Coat: '))throw 'coat '+p.id}
d.RONDES.forEach((r,i)=>r.l.forEach(x=>{const p=nr(x);if(p.r)throw 'dubbel in ronde '+x;p.r=i+1}));
for(const x in d.OVER){const p=nr(+x);if(p.r)throw 'over en ronde '+x;p.x=d.OVER[x]}
for(const x of d.BINNEN){const p=nr(x);if(p.r||p.x)throw 'binnen en ronde '+x;p.k=1}
for(const x of d.HULP)nr(x).hulp=1;
for(const x in d.LICHT)if(!alle.some(p=>p.id===x&&p.licht))throw 'licht onbekend '+x;alle.forEach(p=>delete p.licht);
const los=alle.filter(p=>!p.r&&!p.x&&!p.k&&!p.hulp);if(los.length)throw 'nergens ingedeeld: '+los.map(p=>p.n);
const R=d.RONDES.map(r=>({t:r.t,s:r.s,l:r.l.map(x=>nr(x).id)}));
let md=`# Gemini-prompts voor Red Palulu\n\nDezelfde ${n} prompts staan met kopieerknoppen en een werklijst op de pagina "Gemini-prompts Red Palulu". Dit bestand wordt gemaakt door prompts-bron/bouw.js.\nLever beelden, filmpjes en muziek aan in de map "Gemini klaar" (in Red Palulu op de pc), het liefst met het nummer als naam, zoals 67 of 11 teef.\n\n## Volgorde\n${d.RONDES.map((r,i)=>`${i+1}. ${r.t}: ${r.l.join(', ')}`).join('\n')}\n\nAl binnen: ${d.BINNEN.join(', ')}\nOverslaan: ${Object.keys(d.OVER).join(', ')}\n\n## Licentie\nControleer de actuele voorwaarden van Gemini als het spel ooit geld moet opleveren.\n`;
md+='\n## Stijlen voor Gemini\nMaak ze in Gemini via Bibliotheek, Stijlen. Plak de tekst bij Richtlijnen. Typ daarna @ en de naam van de stijl voor je prompt.\n';for(const p of d.STIJL)md+=`\n### ${p.id}: ${p.t}\n${p.tip}\n\n${p.p}\n`;
for(const g of G){md+=`\n## ${g.t}\n${g.s}\n`;if(g.id==='honden')md+='\nTeef: zet "female" voor "whippet" en voeg toe: "Almost the same height as a male but a little lighter, finer narrower head, slimmer neck, lighter bones, softer outline."\nReu: zet "male" voor "whippet" en voeg toe: "Almost the same height as a female but a little stronger, stronger head, more muscular neck, shoulders and thighs, still refined."\n';for(const p of g.p)md+=`\n### ${p.n}. ${p.id}\n${p.t}. ${p.x||(p.k?'Al binnen.':p.r?'Ronde '+p.r+'.':'Hulpprompt.')}${p.st?' Stijl: @'+p.st+'.':''}${p.u.length?' Foto uploaden: '+p.u.join(', ')+'.':''}${p.tip?' '+p.tip:''}\n\n${p.p}\n`}
fs.writeFileSync(__dirname+'/PROMPTS.md',md);
const T=fs.readFileSync(__dirname+'/sjabloon.html','utf8'),J=x=>JSON.stringify(x).replace(/</g,'\\u003c');
fs.writeFileSync(__dirname+'/index.html',T.replace('/*G*/',()=>J(G)).replace('/*S*/',()=>J(d.STIJL)).replace('/*R*/',()=>J(R)).replace('/*B*/',()=>J(d.BOUW)).replace('/*H*/',()=>J(Object.fromEntries(Object.entries(H).map(([k,v])=>[k,v[1]])))));
const U=l=>l.reduce((a,x)=>a+(nr(x).v?.length||1),0);
console.log(n,'prompts; beelden per ronde',d.RONDES.map(r=>U(r.l)).join(' '),'samen',d.RONDES.reduce((a,r)=>a+U(r.l),0),'; over',Object.keys(d.OVER).length,'; binnen',d.BINNEN.length,fs.statSync(__dirname+'/index.html').size);
