const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,read}=require('./source');
const core=loadCore();

const saved=[
  {name:'Stefan',description:'25, founder in Brasov.'},
  {name:'Marco',description:'30, detective.'}
];

test('resolveAgentPersona resolves default, named saved, custom, and none cleanly without touching agent.prompt',()=>{
  assert.deepEqual({...core.resolveAgentPersona({},saved,'Stefan')},{name:'Stefan',description:'25, founder in Brasov.'});
  assert.equal(core.resolveAgentPersona({},saved,''),null);
  assert.equal(core.resolveAgentPersona({persona:'none'},saved,'Stefan'),null);
  assert.deepEqual({...core.resolveAgentPersona({persona:'marco'},saved,'Stefan')},{name:'Marco',description:'30, detective.'});
  assert.deepEqual({...core.resolveAgentPersona({persona:{name:'Alex',description:'28, pilot.'}},saved,'Stefan')},{name:'Alex',description:'28, pilot.'});
  assert.deepEqual({...core.resolveAgentPersona({persona:'Removed'},saved,'Stefan')},{name:'Removed',description:''});
});

test('agentInstructions appends persona separately and default persona syncs across devices',()=>{
  const agent={name:'Elena',prompt:'Elena, 27, bookstore owner.'};
  const instr=core.agentInstructions(agent,{name:'Stefan',description:'25, founder.'});
  assert.match(instr,/Elena, 27, bookstore owner\./);
  assert.match(instr,/THE USER'S CHARACTER \(\[user\]\): Stefan — 25, founder\. Never speak or act for them\./);
  assert.doesNotMatch(agent.prompt,/Stefan/);
  assert.equal(core.isSyncKey('ds_personas'),true);
  assert.equal(core.isSyncKey('ds_default_persona'),true);
  assert.match(read('index.html'),/id="personaList"/);
  assert.match(read('index.html'),/id="personaSheet"/);
  assert.match(read('index.html'),/id="edPersona"/);
});
