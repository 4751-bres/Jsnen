const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source,read}=require('./source');
const core=loadCore();

test('a short name shows in the top bar and lists; the full name is told to the AI',()=>{
  assert.equal(core.shownName({name:'Elena Rossi',shortName:' Ele '}),'Ele');
  assert.equal(core.shownName({name:'Elena'}),'Elena');
  assert.equal(core.fullNameLine({name:'Elena',fullName:'Elena Maria Rossi'}),'Your full name is Elena Maria Rossi; people usually call you Elena.');
  assert.equal(core.fullNameLine({name:'Elena',fullName:'elena'}),'');
  assert.match(core.agentInstructions({name:'Elena',fullName:'Elena Maria Rossi',prompt:'A singer.'}),/A singer\.\nYour full name is Elena Maria Rossi/);
  assert.match(core.agentInstructions({name:'Max',fullName:'Maximilian Weber'}),/^Your full name is Maximilian Weber/);
  assert.doesNotMatch(core.agentInstructions({name:'Max',prompt:'A friend.'}),/full name/);
  const built=core.buildSetup(core.parseSetup(JSON.stringify({agents:[{name:'Ioana',shortName:'Io',fullName:'Ioana Popescu',description:'Ioana, 26.'}]})),()=>'i');
  assert.equal(built.agents[0].shortName,'Io');assert.equal(built.agents[0].fullName,'Ioana Popescu');
  const page=source();
  assert.match(page,/id="edShortName"/);assert.match(page,/id="edFullName"/);
  assert.match(page,/\$\("#hAgent"\)\.textContent=shownName\(a\)/);
  assert.match(page,/esc\(shownName\(item\)\)/);
});
test('Memory and Bookmarks have different icons in the chat menu',()=>{
  const html=read('index.html');
  const svg=id=>html.match(new RegExp('id="'+id+'"[^>]*><svg[^>]*>(.*?)</svg>'))[1];
  assert.notEqual(svg('memMenu'),svg('bookmarkMenu'));
});
test('the Latest button follows the bottom of the chat instead of a fixed spot',()=>{
  const page=source();
  assert.match(page,/function placeLatestButton\(\)/);
  assert.match(page,/new ResizeObserver\(\(\)=>\{if\(!\$\("#jumpToLatest"\)\.hidden\)placeLatestButton\(\);\}\)\.observe\(\$\("#chat"\)\)/);
  assert.match(read('styles.css'),/\.recap-card p\{[^}]*max-height:22vh/);
});
