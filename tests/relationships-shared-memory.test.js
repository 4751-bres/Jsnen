const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source}=require('./source');
const core=loadCore();

test('characters report and keep their feelings toward each other',()=>{
  const ins=core.pairInstruction(['Cristina','Mihai'],{Cristina:62});
  assert.match(ins,/\[feelings: Cristina N; Mihai N\]/);assert.match(ins,/Before this reply: Cristina 62\./);
  assert.match(core.pairInstruction(['Cristina'],{}),/honest feelings/);
  assert.doesNotMatch(ins,/thoughts/);
  assert.doesNotMatch(require('node:vm').runInContext('DIRECTED_INSTRUCTION',core),/thoughts|mood/);
  assert.deepEqual({...core.parseFeelings('cristina 64; Mihai: 41/100',['Cristina','Mihai'])},{Cristina:64,Mihai:41});
  const bot={content:'[thoughts: hm]\n[feelings: Cristina 64; Mihai 41]\nShe smiles.'};
  core.applyFeelingsTag(bot,['Cristina','Mihai']);
  assert.equal(bot.content,'[thoughts: hm]\nShe smiles.');assert.deepEqual({...bot.feelings},{Cristina:64,Mihai:41});
  assert.equal(core.stripFeelingsWhileStreaming('Hi\n[feel'),'Hi');
  const map=core.pairFeelings([{role:'assistant',characterName:'Ioana',feelings:{Cristina:60}},{role:'user',content:'x'},{role:'assistant',characterName:'Ioana',feelings:{Cristina:64}},{role:'assistant',characterName:'Cristina',feelings:{Ioana:55}}]);
  assert.deepEqual(JSON.parse(JSON.stringify(map)),{Ioana:{Cristina:{level:64,change:4}},Cristina:{Ioana:{level:55,change:0}}});
  const page=source();
  assert.match(page,/id="grPairBonds"/);assert.match(page,/id="relSheet"/);assert.match(page,/id="relMenu"/);
  assert.match(page,/pairBonds:\$\("#grPairBonds"\)\.checked\|\|undefined/);
});
test('chats can share memory both ways',()=>{
  const items=[{id:'a'},{id:'b',memoryLinks:['c']},{id:'c',memoryLinks:['b']}];
  const linked=core.linkMemory(items,'a','b',true);
  assert.deepEqual([...linked[0].memoryLinks],['b']);assert.deepEqual([...linked[1].memoryLinks],['c','a']);
  const unlinked=core.linkMemory(linked,'a','b',false);
  assert.equal(unlinked[0].memoryLinks,undefined);assert.deepEqual([...unlinked[1].memoryLinks],['c']);
  assert.match(core.sharedMemoryBlock('Arcadia Soft',['Ioana is on probation.','Ioana is on probation.','']),/^SHARED MEMORY FROM YOUR OTHER CHAT "Arcadia Soft"[\s\S]*\n- Ioana is on probation\.$/);
  assert.equal(core.sharedMemoryBlock('x',[]),'');
  const page=source();
  assert.match(page,/id="memLinks"/);assert.match(page,/sharedMemoryBlock\(shownName\(other\),/);
});
