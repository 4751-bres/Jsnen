const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source}=require('./source');
const core=loadCore();

test('banned phrases: list parsing, whole-word matching and * for every form',()=>{
  assert.deepEqual([...core.parseBanned('smirk*\n a beat passes ,\n\nsmirk*')],['smirk*','a beat passes']);
  assert.deepEqual([...core.parseBanned('maybe, just maybe\nOh, come on')],['maybe, just maybe','Oh, come on']);
  assert.deepEqual([...core.bannedPhrasesIn('Maybe you are right.',core.parseBanned('maybe, just maybe'))],[]);
  assert.deepEqual([...core.bannedPhrasesIn('She smirks at you.',['smirk*','a beat passes'])],['smirk*']);
  assert.deepEqual([...core.bannedPhrasesIn('She smirks at you.',['smirk'])],[]);
  assert.deepEqual([...core.bannedPhrasesIn('*A beat  passes.* Then she laughs.',['a beat passes'])],['a beat passes']);
  assert.deepEqual([...core.bannedPhrasesIn('He let out a breath she didn’t know she was holding',["breath she didn't know"])],["breath she didn't know"]);
  assert.deepEqual([...core.bannedPhrasesIn('A smirking cat.',['smirk*'])],['smirk*']);
  assert.deepEqual([...core.bannedPhrasesIn('Asmirk is not a word.',['smirk*'])],[]);
  assert.deepEqual([...core.bannedPhrasesIn('Use (brackets) safely.',['(brackets)'])],['(brackets)']);
  assert.equal(core.bannedInstruction([]),'');
  const line=core.bannedInstruction(['smirk*','darling'],['smirk*']);
  assert.match(line,/never write any of these[\s\S]*"smirk…", "darling"/);
  assert.match(line,/Your previous attempt used "smirk…"/);
});
test('a reply that uses a banned phrase is written again once, with the phrase named',()=>{
  const page=source();
  assert.match(page,/bannedPhrasesIn\(bot\.content,typeof bannedListFor===\"function\"\?bannedListFor\(\):\[\]\)/);
  assert.match(page,/\{\.\.\.meta,autoRetry:true,\.\.\.\(bannedUsed\.length\?\{bannedRetry:bannedUsed\}:\{\}\)\}/);
  assert.match(page,/bannedInstruction\(typeof bannedListFor===\"function\"\?bannedListFor\(\):\[\],meta\.bannedRetry\)/);
  assert.match(page,/id="bannedSheet"/);assert.match(page,/id="bannedMenu"/);
  assert.match(page,/saveChatOption\(\{banned:chat\.length\?chat:undefined\}\)/);
});
test('Ask about the story: material, question, and nothing added to the chat',()=>{
  const m=core.oocMessages({characters:'Ioana: 26',facts:['Ioana is 26.'],turns:'Ioana: hi\n(Ioana\'s private thoughts: he is my ex)',direction:"Author's note: slow burn"},' Does Cristina know? ');
  assert.match(m[0].content,/out-of-character questions/);assert.match(m[0].content,/what each character does and does not know/);
  assert.match(m[1].content,/AUTHOR'S DIRECTIONS:\nAuthor's note: slow burn[\s\S]*RECENT STORY:[\s\S]*QUESTION:\nDoes Cristina know\?$/);
  const page=source();
  assert.match(page,/id="oocSheet"/);assert.match(page,/id="oocMenu"/);
  assert.match(page,/quickCompletion\(oocMessages\(input,question\),undefined,700\)/);
  assert.match(page,/continuityInput\(\{turns:40,thoughts:true,shared:true\}\)/);
});

test('a default list applies to every chat until the user saves their own',()=>{
  const vm=require('node:vm'),list=vm.runInContext('DEFAULT_BANNED',core);
  assert.ok(list.length>=30);
  assert.deepEqual([...core.parseBanned(list)],[...list]);
  for(const p of list)assert.ok(core.bannedRegex(p),p);
  assert.deepEqual([...core.bannedPhrasesIn('She smirks, a shiver running down her spine.',list)],['smirk*','a shiver']);
  assert.deepEqual([...core.bannedPhrasesIn('He manages the team well and keeps the office tidy.',list)],[]);
  const page=source();
  assert.match(page,/return saved===null\?\[\.\.\.DEFAULT_BANNED\]:repairBanned\(parseBanned\(saved\)\);/);
  assert.deepEqual([...core.repairBanned(['smirk*','maybe','just maybe','ozone'])],['smirk*','maybe, just maybe','ozone']);
  assert.deepEqual([...core.repairBanned(['maybe'])],['maybe']);
  assert.match(page,/localStorage\.setItem\("ds_banned",global\.join\("\\n"\)\);/);
  assert.match(page,/id="bannedDefaults"/);
});

test('the every-chat list syncs; answers and story text keep who knows what',()=>{
  assert.equal(core.isSyncKey('ds_banned'),true);
  const page=source();
  assert.match(page,/whispered privately; only /);assert.match(page,/witnessed only by: /);
  assert.match(page,/"Note for "\+\(isGroup\(\)\?memberLabel\(curGroup\(\),a\):a\.name\)\+" only: "/);
  assert.match(page,/if\(oocChat!==chat\)\{\$\("#oocAnswers"\)\.innerHTML="";oocChat=chat;\}/);
  assert.match(page,/<div class="ooc-a">/);assert.doesNotMatch(page,/<p class="ooc-a">/);
});

test('* works anywhere in a phrase, so every default phrase can match',()=>{
  const vm=require('node:vm'),list=vm.runInContext('DEFAULT_BANNED',core);
  assert.deepEqual([...core.bannedPhrasesIn('A shiver ran down her spine.',['shiver* down'])],[]);
  assert.deepEqual([...core.bannedPhrasesIn('It shivered down her spine.',['shiver* down'])],['shiver* down']);
  assert.deepEqual([...core.bannedPhrasesIn('Her knuckles turned white.',['knuckles turn* white'])],['knuckles turn* white']);
  assert.deepEqual([...core.bannedPhrasesIn('My heart skipped a beat.',['skip* a beat'])],['skip* a beat']);
  assert.deepEqual([...core.bannedPhrasesIn('Skip the beat poetry.',['skip* a beat'])],[]);
  for(const p of list.filter(p=>/\*./.test(p)))assert.ok(core.bannedRegex(p),p);
  assert.match(core.bannedInstruction(['skip* a beat']),/"skip… a beat"/);
});
test('the most recently edited every-chat list wins when syncing',()=>{
  const local={ds_banned:'smirk*',ds_banned_at:'100'},remote={ds_banned:'ozone',ds_banned_at:'200'};
  assert.equal(core.mergeSyncData(local,remote).data.ds_banned,'ozone');
  assert.equal(core.mergeSyncData({ds_banned:'smirk*',ds_banned_at:'300'},remote).data.ds_banned,'smirk*');
  assert.equal(core.mergeSyncData({},remote).data.ds_banned,'ozone');
  assert.equal(core.isSyncKey('ds_banned_at'),true);
});
test('a reply with versions keeps its buttons on one line',()=>{
  const page=source();
  assert.match(page,/actions\.classList\.add\("has-versions"\);/);
  assert.match(page,/\.msg \.msg-actions\.has-versions \.copy-msg\{width:37px\}/);
});
