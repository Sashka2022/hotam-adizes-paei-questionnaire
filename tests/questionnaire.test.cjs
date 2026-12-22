const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const files=process.argv[2]||'.';
const source=fs.readFileSync(files+'/js/data.js','utf8')+'\n'+fs.readFileSync(files+'/js/app.js','utf8');
function element(){
 const classes=new Set();return {children:[],style:{},hidden:false,value:'',disabled:false,textContent:'',className:'',get innerHTML(){return this.html||''},set innerHTML(x){this.html=x;this.children=[]},classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},contains(x){return classes.has(x)}},appendChild(x){this.children.push(x)},addEventListener(e,f){this[e]=f},getContext(){return {}},offsetWidth:1}
}
function run(rows,{chart=true,edit=false}={}){
 const elements={};const el=id=>elements[id]??=element();
 const context=vm.createContext({document:{getElementById:el,createElement:element},window:{scrollTo(){},print(){}},setTimeout(){},clearTimeout(){},Chart:chart?class{constructor(ctx,cfg){el('chart-data').data=cfg.data.datasets[0].data}destroy(){}}:undefined,Date});
 vm.runInContext(source,context);
 const q=vm.runInContext('QUESTIONS',context);
 const letters=['P','A','E','I'];
 el('btn-start').click();
 function click(i,l,v){const row=el('options-grid').children.find(r=>r.children[0].textContent===q[i].options[l]);assert.ok(row);const b=row.children[1].children.find(b=>b.textContent===v);assert.ok(b);b.click()}
 assert.equal(el('btn-next').disabled,true);
 for(let i=0;i<20;i++){const a=rows[i];if(i===0&&edit){click(i,'P',8);click(i,'A',8);assert.equal(el('btn-next').disabled,true);click(i,'A',8)}for(let j=0;j<4;j++)click(i,letters[j],a[j]);assert.equal(el('btn-next').disabled,false);if(i===1&&edit){el('btn-prev').click();assert.equal(el('btn-next').disabled,false);el('btn-next').click();assert.equal(el('btn-next').disabled,false)}el('btn-next').click()}
 const scores=letters.map((_,j)=>rows.reduce((s,r)=>s+r[j],0));const max=Math.max(...scores);const winners=letters.filter((_,i)=>scores[i]===max);assert.equal(el('screen-results').classList.contains('hidden'),false);
 assert.ok(el('raw-leader').textContent.includes(max+' נקודות'));
 for(let l of winners)assert.ok(el('raw-leader').textContent.includes(l+' -'));
 assert.equal(el('badges-wrap').children.length,4);assert.equal(el('highlight-styles').children.length,4);
 assert.equal(el('badges-wrap').children.filter(x=>x.className.includes('raw-highest')).length,winners.length);
 assert.equal(el('highlight-styles').children.filter(x=>x.className.includes('raw-highest')).length,winners.length);
 const order=letters.slice().sort((a,b)=>scores[letters.indexOf(b)]-scores[letters.indexOf(a)]);
 for(let i=0;i<4;i++){let l=order[i],pts=scores[letters.indexOf(l)];let badge=el('badges-wrap').children[i].innerHTML;let detail=el('highlight-styles').children[i].innerHTML;assert.ok(badge.includes(l+' -'));assert.ok(badge.includes(pts+' נק׳'));assert.ok(detail.includes(pts+' מתוך 160'));assert.ok(detail.includes('מה כדאי לתרגל'));assert.ok(detail.includes('ההישגים')||detail.includes('התרומה')); }
 assert.ok(el('total-check').textContent.includes('300 נקודות מתוך 300'));if(chart)assert.deepEqual(Array.from(el('chart-data').data),scores);else assert.equal(el('paei-chart').hidden,true);
 if(winners.length>1)assert.ok(el('rank-summary').textContent.includes('אין סגנון מוביל יחיד'));
 el('btn-restart').click();el('btn-start').click();assert.equal(el('btn-next').disabled,true);
 return {scores,winners};
}
const perms=[];for(const a of [8,4,2,1])for(const b of [8,4,2,1])for(const c of [8,4,2,1])for(const d of [8,4,2,1])if(new Set([a,b,c,d]).size===4)perms.push([a,b,c,d]);
const constant=r=>Array.from({length:20},()=>r);
for(const r of perms)run(constant(r)); // every high/low extreme
const tie=run([...constant([8,1,4,2]).slice(0,10),...constant([1,8,2,4]).slice(0,10)],{edit:true});
assert.deepEqual(tie.scores,[90,90,60,60]);
let seed=19;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
let mismatch;
for(let i=0;i<100;i++){const test=Array.from({length:20},()=>perms[Math.floor(rand()*24)]);const result=run(test,{chart:i%2===0});if(result.winners.join('')==='A'&&result.scores[1]<97&&result.scores[3]>=70)mismatch=result;}
assert.ok(mismatch,'must test raw A leader with I principal norm');
console.log('125 profiles passed (including ties, reassignment, revisits, norm mismatch, reset, unavailable chart). Example mismatch:',mismatch);
