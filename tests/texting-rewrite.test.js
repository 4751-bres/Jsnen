const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source,read}=require('./source');
const core=loadCore();

test('stray tracker lines never show and never go back to the AI',()=>{
  assert.equal(core.stripStrayTags('I kept it.\n\n[mood: playful 6]'),'I kept it.');
  assert.equal(core.stripStrayTags('[bond: 60]\nHi there.'),'Hi there.');
  assert.equal(core.stripStrayTags('Hi. [scene: Day 2 · night]'),'Hi.');
  assert.equal(core.stripStrayTags('[beat done]\nShe signs it.'),'She signs it.');
  assert.equal(core.stripStrayTags('A [scene break] stays, and so does [1].'),'A [scene break] stays, and so does [1].');
  assert.equal(core.stripStrayTags('No tags at all.'),'No tags at all.');
  assert.equal(core.stripStrayTags("[thoughts] He's my ex. Stay calm.\n\nMorning, Mr. Popescu."),'Morning, Mr. Popescu.');
  assert.equal(core.historyText({content:'Fine.\n[mood: calm 3]'}),'Fine.');
  const page=source();
  assert.match(page,/if\(!bot\.error&&bot\.content&&typeof stripStrayTags==="function"\)bot\.content=stripStrayTags\(bot\.content\);/);
  assert.match(page,/if\(m\.role==="assistant"&&!m\.streaming&&typeof stripStrayTags==="function"\)shown=stripStrayTags\(shown\);/);
});
test('texting style: one instruction, and each message is its own bubble',()=>{
  const vm=require('node:vm');
  assert.match(vm.runInContext('TEXTING_STYLE',core),/No \*actions\*/);
  assert.deepEqual([...core.textingParts('hey\n\nyou up?\n \nlol')],['hey','you up?','lol']);
  const page=source();
  assert.match(page,/id="edStyle"/);
  assert.match(page,/style:\$\("#edStyle"\)\.value==="texting"\?"texting":undefined,/);
  assert.match(page,/if\(agent\.style==="texting"&&!meta\.workflowRoleId&&typeof TEXTING_STYLE==="string"\)\{bot\.texting=true;/);
  assert.match(read('styles.css'),/\.msg\.bot\.texting \.text-bubble\{/);
});
test('rewrite: presets, the instruction carries the old version, and it becomes a new version',()=>{
  const vm=require('node:vm');
  assert.ok(vm.runInContext('REWRITE_PRESETS',core).length>=6);
  const r=core.rewriteInstruction({how:'Shorter.',text:'A long reply.'});
  assert.match(r,/rewritten like this: "Shorter\."/);assert.match(r,/<<<\nA long reply\.\n>>>/);
  assert.equal(core.rewriteInstruction({how:' '}),'');
  const page=source();
  assert.match(page,/id="rewriteSheet"/);assert.match(page,/id="mmRewrite"/);
  assert.match(page,/if\(extra\.rewrite\)meta\.rewrite=\{how:extra\.rewrite,label:extra\.rewriteLabel,text:cleanCharacterReply\(message\.content\|\|""\)\};/);
  assert.match(page,/regenerateMessage\(m,\{rewrite:text,rewriteLabel:label\}\)/);
  assert.match(page,/rewritten:message\.rewritten[,}]/);
});
