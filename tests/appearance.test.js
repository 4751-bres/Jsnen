const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source}=require('./source');
const core=loadCore();

test('appearance settings are validated with safe defaults',()=>{
  assert.deepEqual({...core.normalizeAppearance(null)},{accent:'blue',size:16,font:'system',density:'comfortable',bubbles:false,dark:'charcoal',tech:false,dialogueColor:''});
  assert.deepEqual({...core.normalizeAppearance({accent:'rose',size:'20',font:'serif',density:'compact',bubbles:1,dialogueColor:'mint'})},{accent:'rose',size:20,font:'serif',density:'compact',bubbles:true,dark:'charcoal',tech:false,dialogueColor:'mint'});
  assert.deepEqual({...core.normalizeAppearance({accent:'toString',size:99,font:'constructor',dialogueColor:'nope'})},{accent:'blue',size:16,font:'system',density:'comfortable',bubbles:false,dark:'charcoal',tech:false,dialogueColor:''});
});
test('accent palettes swap colours per theme and blue keeps the defaults',()=>{
  assert.deepEqual({...core.accentVars('blue',false)},{});
  const dark=core.accentVars('teal',false),light=core.accentVars('teal',true);
  assert.equal(dark['--accent'],'#5eead4');assert.equal(light['--accent'],'#0e7469');
  assert.equal(dark['--mark'],dark['--accent-soft']);
});
test('backgrounds accept presets and photos only, with a clamped dim',()=>{
  assert.equal(core.normalizeBackground({kind:'preset',value:'nope'}),null);
  assert.equal(core.normalizeBackground({kind:'photo',value:'javascript:alert(1)'}),null);
  assert.equal(core.normalizeBackground({kind:'photo',value:'data:image/jpeg;base64,AAAA',dim:5}).dim,.85);
  assert.equal(core.normalizeBackground({kind:'preset',value:'dusk'}).dim,.45);
  assert.match(core.backgroundImage({kind:'preset',value:'ocean'}),/^linear-gradient/);
  assert.equal(core.backgroundImage({kind:'photo',value:'data:image/png;base64,AA'}),'url("data:image/png;base64,AA")');
  assert.equal(core.backgroundImage({kind:'none'}),'');
  assert.equal(core.effectiveBackground(null,{kind:'preset',value:'rose'}).value,'rose');
  assert.equal(core.effectiveBackground({kind:'none'},{kind:'preset',value:'rose'}).kind,'none');
});
test('chat backgrounds are stored with conversations so backups carry them',()=>{
  const page=source();
  assert.match(page,/isBigKey\(k\)\{return \/\^ds_\(conv\|run\|sum\|bg\)_\//);
});
test('character colours: chosen colour wins, groups get a stable automatic one',()=>{
  assert.deepEqual([...core.characterColor({id:'a',color:'rose'},false)],['#f48fb1','#c2185b']);
  assert.equal(core.characterColor({id:'a'},false),null);
  const one=core.characterColor({id:'nadia-1'},true),again=core.characterColor({id:'nadia-1'},true);
  assert.deepEqual([...one],[...again]);assert.equal(one.length,2);
  assert.equal(core.characterColor({id:'a',color:'nope'},false),null);
});

test('dark styles are validated and tint the user bubble outside Midnight',()=>{
  assert.equal(core.normalizeAppearance({dark:'amoled'}).dark,'amoled');
  assert.equal(core.normalizeAppearance({dark:'warm',tech:1}).tech,true);
  assert.equal(core.normalizeAppearance({dark:'constructor'}).dark,'charcoal');
  assert.deepEqual({...core.darkBubbleVars('midnight')},{});
  assert.deepEqual({...core.darkBubbleVars('nope')},{});
  assert.match(core.darkBubbleVars('charcoal')['--bubble-user'],/color-mix\(in srgb,var\(--accent\) 22%,var\(--surface-3\)\)/);
});
test('refreshed layout: one composer pill, settings in the drawer, quiet reply row',()=>{
  const {read}=require('./source');const page=read('index.html'),app=read('app.js'),css=read('styles.css');
  assert.match(page,/<div class="composer-pill">[\s\S]*id="input"[\s\S]*id="sendBtn"[\s\S]*<\/div>\s*<\/div>/);
  assert.match(page,/<aside class="sheet drawer"[\s\S]*id="setBtn"[\s\S]*<\/aside>/);
  assert.doesNotMatch(page.split('<aside class="sheet drawer"')[0],/id="setBtn"/);
  assert.match(page,/id="darkStyle"/);
  assert.match(page,/id="showTech"/);
  assert.match(app,/act-more/);
  assert.match(css,/body:not\(\.show-tech\) \.reply-meta \.tok\{display:none\}/);
  assert.match(css,/:root\[data-dark="amoled"\]\{/);
});

test('with the keyboard up, drags where nothing scrolls do not move the page',()=>{
  const {read}=require('./source');const app=read('app.js');
  assert.match(app,/function canScrollFrom\(el\)/);
  assert.match(app,/document\.addEventListener\("touchmove",e=>\{[\s\S]{0,200}classList\.contains\("typing"\)[\s\S]{0,120}if\(!canScrollFrom\(e\.target\)\)e\.preventDefault\(\);[\s\S]{0,10}\},\{passive:false\}\);/);
});

test('labelled actions under ... keep their width when a reply has versions',()=>{
  const {read}=require('./source');
  assert.match(read('styles.css'),/\.msg \.msg-actions\.has-versions \.act-more \.copy-msg\{width:auto;/);
});

test('reply actions: edit and delete follow the reply state, bookmark can be hidden',()=>{
  const {read}=require('./source');const app=read('app.js'),css=read('styles.css'),page=read('index.html');
  const row=app.slice(app.indexOf('function createChatRow'),app.indexOf('function renderWorkflowUi'));
  assert.ok(row.indexOf('actions.append(d._copy,d._star,edit,remove,d._moreBtn,extra)')<row.indexOf('button.dataset.chatAction="true"'),'edit and delete are in the row before buttons are marked');
  assert.match(row,/if\(button===d\._copy\|\|button===d\._moreBtn\)continue;/);
  assert.match(page,/<input id="showStar" type="checkbox" checked \/> <span>Bookmark/);
  assert.match(css,/body\.hide-star \.act-star\{display:none!important\}|body\.hide-star \.act-star\{/);
  assert.match(css,/body\.hide-speak\.hide-pin \.act-dots/);
});

test('spoken dialogue colour wraps quoted speech cleanly without touching code or links',()=>{
  const vm=require('node:vm');
  const {read}=require('./source');
  assert.equal(core.dialogueColorValue('',false),'');
  assert.equal(core.dialogueColorValue('amber',false),'#fcd34d');
  assert.equal(core.dialogueColorValue('amber',true),'#9a5b00');
  const ctx=vm.createContext({});
  const app=read('app.js');
  vm.runInContext(app.slice(app.indexOf('function esc('),app.indexOf('/* ---------- Header / agent / group')),ctx);
  assert.equal(ctx.md('*She smiles.* "Hello there."'),'<em>She smiles.</em> <span class="dlg">&quot;Hello there.&quot;</span>');
  assert.equal(ctx.md('“Wait a *second*.”'),'<span class="dlg">“Wait a <em>second</em>.”</span>');
  assert.equal(ctx.md('`"not dialogue"`'),'<code>&quot;not dialogue&quot;</code>');
  assert.match(read('index.html'),/id="dialogueRow"/);
  assert.match(read('styles.css'),/\.msg\.bot \.dlg,\.dlg-preview \.dlg\{color:var\(--dialogue-text,inherit\)\}/);
});
