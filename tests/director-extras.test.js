const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source}=require('./source');
const core=loadCore();
const plain=v=>JSON.parse(JSON.stringify(v));

test('directions keep a story plan and notes per character, only when set',()=>{
  assert.deepEqual(plain(core.normalizeDirection({next:'x',note:''})),{next:'x',note:''});
  const d=core.normalizeDirection({plan:[' a ','','b'],beat:7,chars:{c1:' suspicious ',c2:''}});
  assert.deepEqual(plain(d),{next:'',note:'',plan:['a','b'],beat:2,chars:{c1:'suspicious'}});
  assert.equal(core.hasDirection(d,'c1'),true);assert.equal(core.hasDirection({...d,chars:undefined},'c1'),false);
  assert.equal(core.hasDirection(core.normalizeDirection({plan:['a'],beat:0}),'x'),true);
});
test('the plan and a character note reach only the right reply',()=>{
  const d={plan:['She gets the promotion','Cristina finds out'],beat:1,chars:{io:'Hides her jealousy.'}};
  const forIoana=core.directionBlock(d,{actorName:'Ioana',actorId:'io'});
  assert.match(forIoana,/Note for your character only[\s\S]*Hides her jealousy\./);
  assert.match(forIoana,/Current beat 2 of 2: Cristina finds out[\s\S]*\[beat done\]/);
  assert.doesNotMatch(core.directionBlock(d,{actorName:'Cristina',actorId:'cr'}),/jealousy/);
  assert.doesNotMatch(core.directionBlock({...d,beat:2},{actorName:'Ioana',actorId:'x'}),/STORY PLAN/);
  const vm=require('node:vm');
  assert.equal('[beat done]\nShe reads the email.'.replace(vm.runInContext('BEAT_DONE',core),''),'She reads the email.');
});
test('Surprise me asks for three twists and they are split cleanly',()=>{
  const m=core.twistMessages([],'Rin','',undefined,3);
  assert.match(m[0].content,/Suggest 3 different surprising/);assert.match(m[0].content,/one per line/);
  assert.match(core.twistMessages([])[0].content,/Suggest ONE surprising/);
  assert.deepEqual([...core.parseTwists('1. A storm cuts the power.\n2) "Her ex walks in."\n- A letter arrives with no name.\n4. Extra')],['A storm cuts the power.','Her ex walks in.','A letter arrives with no name.']);
});
test('your own presets, hidden built-ins, and lit note presets',()=>{
  assert.equal(core.presetLabel('Short one'),'Short one');
  assert.match(core.presetLabel('Max admits he applied to a job abroad last year'),/…$/);
  const p=core.normalizePresets({next:[['A','Do A']],note:[[null,'Keep it short']],hidden:{note:['Slow burn']}});
  assert.deepEqual(plain(p),{next:[['A','Do A']],note:[['Keep it short','Keep it short']],hidden:{next:[],note:['Slow burn']}});
  assert.equal(core.noteHasLine('Slow burn.\nPresent tense.','Present tense.'),true);
  assert.equal(core.toggleNoteLine('Slow burn.\nPresent tense.','Present tense.'),'Slow burn.');
  assert.equal(core.toggleNoteLine('Slow burn.','Present tense.'),'Slow burn.\nPresent tense.');
  const page=source();
  assert.match(page,/id="dirPlan"/);assert.match(page,/id="dirChars"/);assert.match(page,/id="dirTwistOptions"/);assert.match(page,/data-save-preset="next"/);
  assert.match(page,/function advanceBeat\(convId,fromBeat\)/);
});
