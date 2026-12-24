const fs=require('fs'),pad=n=>require('path').join(__dirname,n),d=require('./data.js'),H=JSON.parse(fs.readFileSync(pad('honden.json'),'utf8'));
const EERST=new Set('ren-strek ren-verzamel hond-gestroomd hond-bont-gestroomd hond-bont-zwart hond-bont-rood hond-blauw hond-blauw-gestroomd vacht-zwart vacht-wit vacht-rood vacht-creme vacht-blauw-gestroomd masker-platen'.split(' '));
let md=fs.readFileSync(pad('PROMPTS.md'),'utf8').replace(/\r/g,'').split('\n<!-- VERVOLG -->')[0].trimEnd();
md=md.replace(/(### (?:6|7|8|9|10)\. [^\n]*\n)([^\n]*?)( Faded 35mm)/g,(a,k,t,r)=>t.includes('refined and slim')?a:k+t+d.FIJN+r);
const oud=[...md.matchAll(/^### (\d+)\. (\S+) \((.*?)\)\n([\s\S]*?)(?=\n\n|\n#|$)/gm)].map(x=>({id:x[2],n:+x[1],t:{'vacht-zand':'Zandkleurig haar','vacht-gestroomd':'Gestroomd haar','vacht-blauw':'Blauw haar',oog:'Donker oog',neus:'Zwarte neus',titel:'Titelbeeld',fietsen:'Fietsen met de hond',duinen:'Tennisbal in de duinen',sok:'Trekken aan de sok',zandbakje:'Haas omhoog in het zandbakje'}[x[2]],h:{'vacht-zand':'zand','vacht-gestroomd':'gestroomd','vacht-blauw':'blauw'}[x[2]]||'',p:x[4].trim()+(+x[1]<6?'\nSquare 1:1 image.':+x[1]==6?' Wide 16:9 image.':' Landscape 4:3 image.')}));
if(oud.length!==10)throw 'oud '+oud.length;
let n=10;const G=d.map(g=>({id:g.id,t:g.t,s:g.s,p:g.p.map(([id,t,h,p,tip])=>({id,n:++n,t,h,p,tip,e:EERST.has(id)?1:0}))}));
G.push({id:'eerste-lijst',t:'De eerste lijst',s:'De tien prompts die je al had.',p:oud});
for(const g of G)for(const p of g.p)p.st=d.stijl(g.id,p.id);
if([...EERST].some(e=>!G.some(g=>g.p.some(p=>p.id===e))))throw 'eerst';
md+=`\n\n<!-- VERVOLG -->\n# Vervolg: prompts 11 tot en met ${n}\n\nDezelfde prompts staan met kopieerknop op de pagina "Gemini-prompts Red Palulu".\nEen ster (*) betekent: begin hiermee.\n`;
md+='\n## Stijlen voor Gemini\nMaak ze in Gemini via Bibliotheek, Stijlen. Plak de tekst bij Richtlijnen. Typ daarna @ en de naam van de stijl voor je prompt.\n';for(const p of d.STIJL)md+=`\n### ${p.id}: ${p.t}\n${p.tip}\n\n${p.p}\n`;
for(const g of G.slice(0,-1)){md+=`\n## ${g.t}\n${g.s}\n`;if(g.id==='honden')md+='\nTeef: zet "female" voor "whippet" en voeg toe: "Almost the same height as a male but a little lighter, finer narrower head, slimmer neck, lighter bones, softer outline."\nReu: zet "male" voor "whippet" en voeg toe: "Almost the same height as a female but a little stronger, stronger head, more muscular neck, shoulders and thighs, still refined."\n';for(const p of g.p)md+=`\n### ${p.n}. ${p.id}${p.e?' *':''}\n${p.t}.${p.st?' Stijl: @'+p.st+'.':''}${p.tip?' '+p.tip:''}\n\n${p.p}\n`}
fs.writeFileSync(pad('PROMPTS.md'),md);
const T=fs.readFileSync(pad('sjabloon.html'),'utf8'),J=x=>JSON.stringify(x).replace(/</g,'\\u003c');
fs.writeFileSync(pad('index.html'),T.replace('/*G*/',()=>J(G)).replace('/*S*/',()=>J(d.STIJL)).replace('/*H*/',()=>J(Object.fromEntries(Object.entries(H).map(([k,v])=>[k,v[1]])))));
console.log(n,fs.statSync(pad('index.html')).size,fs.statSync(pad('PROMPTS.md')).size);
