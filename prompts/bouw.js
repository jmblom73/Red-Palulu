const fs=require('fs'),d=require('./data.js'),H=JSON.parse(fs.readFileSync(__dirname+'/honden.json','utf8'));
const EERST=new Set('vacht-zand vacht-gestroomd vacht-blauw ren-strek ren-verzamel hond-gestroomd hond-bont-gestroomd hond-bont-zwart hond-bont-rood hond-blauw hond-blauw-gestroomd vacht-zwart vacht-wit vacht-rood vacht-creme vacht-blauw-gestroomd masker-platen'.split(' '));
let n=10;const G=d.map(g=>({id:g.id,t:g.t,s:g.s,p:g.p.map(([id,t,h,p,tip])=>({id,n:++n,t,h,p,tip,e:EERST.has(id)?1:0}))}));
const voor={};for(const p of d.OUD){const[gi,v]=d.PLEK[p.id],L=G.find(g=>g.id===gi).p;let k=v?L.findIndex(x=>x.id===v):voor[gi]||0;if(k<0)throw 'plek '+p.id;if(!v)voor[gi]=k+1;L.splice(k,0,{...p,e:EERST.has(p.id)?1:0})}
n=Math.max(n,...d.OUD.map(p=>p.n));
for(const g of G)for(const p of g.p)p.st??=d.stijl(g.id,p.id);
if([...EERST].some(e=>!G.some(g=>g.p.some(p=>p.id===e))))throw 'eerst';
let md=`# Gemini-prompts voor Red Palulu\n\nKopieer één prompt per keer en lever de beelden aan in het project.\nDezelfde ${n} prompts staan met kopieerknop op de pagina "Gemini-prompts Red Palulu". Dit bestand wordt gemaakt door prompts-bron/bouw.js.\nEen ster (*) betekent: begin hiermee.\n\n## Licentie\nControleer de actuele voorwaarden van Gemini als het spel ooit geld moet opleveren.\n`;
md+='\n## Stijlen voor Gemini\nMaak ze in Gemini via Bibliotheek, Stijlen. Plak de tekst bij Richtlijnen. Typ daarna @ en de naam van de stijl voor je prompt.\n';for(const p of d.STIJL)md+=`\n### ${p.id}: ${p.t}\n${p.tip}\n\n${p.p}\n`;
for(const g of G){md+=`\n## ${g.t}\n${g.s}\n`;if(g.id==='honden')md+='\nTeef: zet "female" voor "whippet" en voeg toe: "Almost the same height as a male but a little lighter, finer narrower head, slimmer neck, lighter bones, softer outline."\nReu: zet "male" voor "whippet" en voeg toe: "Almost the same height as a female but a little stronger, stronger head, more muscular neck, shoulders and thighs, still refined."\n';for(const p of g.p)md+=`\n### ${p.n}. ${p.id}${p.e?' *':''}\n${p.t}.${p.st?' Stijl: @'+p.st+'.':''}${p.tip?' '+p.tip:''}\n\n${p.p}\n`}
fs.writeFileSync(__dirname+'/PROMPTS.md',md);
const T=fs.readFileSync(__dirname+'/sjabloon.html','utf8'),J=x=>JSON.stringify(x).replace(/</g,'\\u003c');
fs.writeFileSync(__dirname+'/index.html',T.replace('/*G*/',()=>J(G)).replace('/*S*/',()=>J(d.STIJL)).replace('/*H*/',()=>J(Object.fromEntries(Object.entries(H).map(([k,v])=>[k,v[1]])))));
console.log(n,fs.statSync(__dirname+'/index.html').size,fs.statSync(__dirname+'/PROMPTS.md').size);
