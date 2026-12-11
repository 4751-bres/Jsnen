const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,read}=require('./source');
const core=loadCore();

test('What they do not know is sent in single chats and roleplay groups, and skipped when empty',()=>{
  assert.equal(core.unknownBlock({name:'Anneliese'}),'');
  const blk=core.unknownBlock({name:'Anneliese',unknown:'Does not know about the Wild Hunt.'});
  assert.match(blk,/WHAT YOU DO NOT KNOW/);
  assert.match(blk,/Wild Hunt/);
  const solo=core.agentInstructions({name:'Anneliese',prompt:'A caretaker.',unknown:'Does not know what the First Horn means.'});
  assert.match(solo,/WHAT YOU DO NOT KNOW[\s\S]*First Horn/);
  const group={members:['a'],roleplay:{enabled:true,setting:'Woods',opening:'',user:{name:'You',description:'A stranger.'},characters:{a:{name:'Anneliese',description:'A caretaker.'}}}};
  const grpMsg=core.buildGroupApiMessages(group,{id:'a',name:'Anneliese',prompt:'',unknown:'Does not know the monster is intelligent.'},[])[0].content;
  assert.match(grpMsg,/WHAT YOU DO NOT KNOW[\s\S]*intelligent/);
});

test('Paste a setup reads unknown / doesNotKnow onto the agent and editor exposes #edUnknown',()=>{
  const built=core.buildSetup(core.parseSetup(JSON.stringify({
    app:'deepseek-agents-setup',version:1,
    agents:[{name:'Elena',description:'Elena, 27.',unknown:'Does not know her uncle sold the lease.'}]
  })),()=>'id1');
  assert.equal(built.agents[0].unknown,'Does not know her uncle sold the lease.');
  assert.match(read('index.html'),/id="edUnknown"/);
  assert.match(read('app.js'),/\$\("#edUnknown"\)\.value=a\.unknown\|\|""/);
  assert.match(read('app.js'),/unknown:\$\("#edUnknown"\)\.value\.trim\(\)\|\|undefined/);
  assert.match(read('app.js'),/ds_setup_builder_v2/);
  assert.match(read('app.js'),/relaxed vs\. stressed, angry, or scared/);
});
