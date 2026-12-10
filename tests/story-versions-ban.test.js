const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source}=require('./source');
const core=loadCore();

test('Story export keeps chapters and prose only',()=>{
  const list=[{role:'user',content:'*I sit down.* Quiet night?',at:1},{role:'assistant',characterName:'Nadia',content:'*She smiles.* It was.\n[mood: calm 3]',thoughts:'He is cute',at:2,sources:[{title:'x',url:'https://x'}]}];
  const text=core.chatToText('Last Call',list,{userName:'Rin',clean:true,chapters:[{title:'The storm',at:2}]});
  assert.doesNotMatch(text,/Saved |thoughts|Sources|\[\d\d:\d\d\]|——|mood|\*/);
  assert.match(text,/Rin: I sit down\. Quiet night\?/);assert.match(text,/Nadia: She smiles\. It was\./);
  assert.match(core.chatToText('X',list,{userName:'Rin'}),/thoughts: He is cute/);
  assert.equal(core.storyProse('*He waits.*\n\n\n\nThen [bond: 40]'),'He waits.\n\nThen');
  assert.equal(core.storyProse('*I sit on the couch* Just rotting, honestly.'),'I sit on the couch. Just rotting, honestly.');
});
test('Versions lists every message with ‹ › versions',()=>{
  const list=[{role:'user',content:'a'},{role:'assistant',characterName:'Max',content:'b  c',versions:[{},{},{}],versionIndex:1},{role:'assistant',content:'d',versions:[{}]}];
  assert.deepEqual(JSON.parse(JSON.stringify(core.versionList(list))),[{index:1,at:0,role:'assistant',who:'Max',count:3,current:2,preview:'b c'}]);
  const page=source();
  assert.match(page,/id="versionsSheet"/);assert.match(page,/id="versionsMenu"/);assert.match(page,/id="dlStory"/);
});
test('Ban & rewrite bans the phrase where you chose, then rewrites without it',()=>{
  const page=source();
  assert.match(page,/id="rwBanGo"/);assert.match(page,/id="rwBanScope"/);
  assert.match(page,/saveChatOption\(\{banned:\[\.\.\.own,phrase\]\}\)/);
  assert.match(page,/localStorage\.setItem\("ds_banned",\[\.\.\.global,phrase\]\.join\("\\n"\)\);localStorage\.setItem\("ds_banned_at"/);
  assert.match(page,/runRewrite\("Write it again without/);
  assert.match(page,/bot\.rewritten=meta\.rewrite\.label\|\|meta\.rewrite\.how;/);
});

test('the ban section is folded until tapped, and the text box has room',()=>{
  const page=source();
  assert.match(page,/<details class="rw-ban-box" id="rwBanBox">\s*<summary>Ban a phrase and rewrite<\/summary>/);
  assert.match(page,/<textarea class="field" id="rwText" rows="4"/);
  assert.match(page,/\$\("#rwBanBox"\)\.open=false;/);
});
