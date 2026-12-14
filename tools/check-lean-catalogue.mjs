import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const data = JSON.parse(fs.readFileSync(new URL('../data/lean-projects.json', import.meta.url)));
const code = fs.readFileSync(new URL('../assets/lean-catalogue.js', import.meta.url),'utf8');
const html = fs.readFileSync(new URL('../lean/index.html', import.meta.url),'utf8');
assert.equal(data.projects.length,21);
assert.equal(data.projects.filter(p=>p.framework==='aasc').length,15);
assert.equal(data.projects.filter(p=>p.framework==='beyond-aasc').length,6);
assert(!JSON.stringify(data).includes('LeanMillenniumPrizeProblems'));
assert.equal((html.match(/data-lean-project/g)||[]).length,21);
assert(html.includes('<noscript>'));
function setup(url) {
 const listeners={};
 const element = props=>({...props,handlers:{},attrs:{},addEventListener(type,fn){this.handlers[type]=fn},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},focus(){this.focused=true}});
 const cards=data.projects.map(p=>element({id:p.id,dataset:{framework:p.framework},textContent:JSON.stringify(p),hidden:false}));
 const filters=['all','aasc','beyond-aasc'].map(f=>element({dataset:{leanFilter:f}}));
 const nodes=Object.fromEntries(['lean-search','lean-clear','lean-results','lean-empty'].map(k=>[k,element({value:'',hidden:false,textContent:''})]));
 const context={URL,URLSearchParams,location:new URL(url),history:{},document:{querySelectorAll(s){return s==='[data-lean-project]'?cards:filters},getElementById(k){return nodes[k]},documentElement:{classList:{add(){}}}},addEventListener(k,fn){listeners[k]=fn}};
 context.history.pushState=context.history.replaceState=(_,__,url)=>{context.location=new URL(url)};
 vm.runInNewContext(code,context);
 return {cards,filters,nodes,listeners,context,visible:()=>cards.filter(c=>!c.hidden).length,click:f=>filters.find(l=>l.dataset.leanFilter===f).handlers.click({preventDefault(){}})};
}
let t=setup('https://constraintsystemsinstitute.org/lean/');
assert.equal(t.visible(),21);t.click('aasc');assert.equal(t.visible(),15);t.click('beyond-aasc');assert.equal(t.visible(),6);t.click('beyond-aasc');assert.equal(t.visible(),6);t.click('all');assert.equal(t.visible(),21);
t.nodes['lean-search'].value='Dirac';t.nodes['lean-search'].handlers.input();assert.equal(t.visible(),3);assert(t.context.location.search.includes('q=Dirac'));
t.nodes['lean-search'].value='no-such-project';t.nodes['lean-search'].handlers.input();assert.equal(t.visible(),0);assert.equal(t.nodes['lean-empty'].hidden,false);
t.nodes['lean-clear'].handlers.click();assert.equal(t.visible(),21);assert(t.nodes['lean-search'].focused);
t.nodes['lean-search'].value='kernel';t.nodes['lean-search'].handlers.input();t.nodes['lean-search'].handlers.keydown({key:'Escape'});assert.equal(t.visible(),21);
t.context.location=new URL('https://constraintsystemsinstitute.org/lean/?framework=beyond-aasc');t.listeners.popstate();assert.equal(t.visible(),6);
assert.equal(setup('https://constraintsystemsinstitute.org/lean/?framework=aasc').visible(),15);
assert.equal(setup('https://constraintsystemsinstitute.org/lean/?framework=unknown').visible(),21);
assert.equal(setup('https://constraintsystemsinstitute.org/lean/?q=Greg').visible(),6);
assert.equal(setup('https://constraintsystemsinstitute.org/lean/?framework=aasc#lean-dirac-derivation').visible(),21);
assert.equal(setup('https://constraintsystemsinstitute.org/lean/#%broken').visible(),21);
console.log('PASS: catalogue counts, exclusion, source rendering, filters, repeated clicks, searches, empty state, clear, Escape, history, direct links and malformed fragments.');

assert.equal(setup('https://constraintsystemsinstitute.org/lean/?q=Redshift&framework=beyond-aasc').visible(),1);
assert.equal(setup('https://constraintsystemsinstitute.org/lean/?framework=beyond-aasc#lean-redshift-derivation').visible(),21);

assert.equal(setup('https://constraintsystemsinstitute.org/lean/?q=Schrodinger&framework=beyond-aasc').visible(),1);

assert.equal(setup('https://constraintsystemsinstitute.org/lean/?q=LeanEinsteinDerivation&framework=beyond-aasc').visible(),1);
assert(html.includes('id="lean-einstein-derivation"') && html.includes('10.5281/zenodo.24899715'));
assert(html.includes('class="lean-archive" id="lean-archive"'));
assert(html.indexOf('id="lean-einstein-derivation"') < html.indexOf('id="lean-archive"'));

assert.equal(setup('https://constraintsystemsinstitute.org/lean/?q=spooky&framework=aasc').visible(),1);
const bell=data.projects.find(p=>p.id==='spooky-action-at-a-distance');
assert(bell && bell.links.some(link=>link.url.endsWith('/spooky-action-at-a-distance-lean/releases/tag/v0.9.0')));
assert(html.includes('id="spooky-action-at-a-distance"') && html.includes('10.5281/zenodo.25150762'));

assert.equal(setup('https://constraintsystemsinstitute.org/lean/?q=LeanLorentzInvariance&framework=beyond-aasc').visible(),1);
assert.equal(setup('https://constraintsystemsinstitute.org/lean/?q=LeanLorentzInvariance&framework=aasc').visible(),0);
assert(html.indexOf('id="lean-lorentz-invariance"') < html.indexOf('id="lean-archive"'));
assert(html.includes('42c525ca70cd0b86e2459a1645851ba2e6a87897') && html.includes('checks/Stage7.lean'));
