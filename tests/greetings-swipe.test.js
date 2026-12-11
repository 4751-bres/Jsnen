const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,read}=require('./source');
const core=loadCore({TextDecoder,atob});

test('greetingMessage stores all opening greetings plus a blank-start last slide',()=>{
  const m=core.greetingMessage(['First intro.','Second intro.','First intro.'],1,42);
  assert.equal(m.content,'Second intro.');
  assert.equal(m.versionIndex,1);
  assert.equal(m.greetingChoices,true);
  assert.equal(m.versions.length,3);
  assert.equal(m.versions[0].content,'First intro.');
  assert.equal(m.versions[1].content,'Second intro.');
  assert.equal(m.versions[2].content,'');
  assert.equal(m.versions[2].blankStart,true);
  assert.equal(core.isContextMessage(m.versions[2]),false);
});

test('swiping left on greeting choices walks to blank start and never triggers an API regenerate',()=>{
  const m=core.greetingMessage(['Intro A','Intro B'],0,10);
  assert.deepEqual({...core.swipeAction(m,true,-100,0)},{type:'version',target:1});
  assert.deepEqual({...core.swipeAction({...m,versionIndex:1},true,-100,0)},{type:'version',target:2});
  assert.equal(core.swipeAction({...m,versionIndex:2},true,-100,0),null);
  assert.deepEqual({...core.swipeAction({...m,versionIndex:2},true,100,0)},{type:'version',target:1});
});

test('card import keeps all alternate greetings swipeable with a blank start, and setup supports greetings array',()=>{
  const card=core.normalizeCard({spec:'chara_card_v2',data:{name:'Anneliese',description:'A caretaker.',first_mes:'The First Horn.',alternate_greetings:['A quiet evening.']}});
  let n=0;
  const built=core.cardToChat(card,{userName:'You',mode:'single',greetingIndex:0},()=>'id'+(++n),99);
  assert.deepEqual([...built.agent.greetings],['The First Horn.','A quiet evening.']);
  assert.equal(built.messages[0].versions.length,3);
  assert.equal(built.messages[0].versions[2].blankStart,true);
  const setup=core.buildSetup(core.parseSetup(JSON.stringify({
    app:'deepseek-agents-setup',version:1,
    agents:[{name:'Elena',description:'Elena, 27.',greeting:'Door opens.',greetings:['Rain taps the glass.']}]
  })),()=>'s1');
  assert.deepEqual([...setup.agents[0].greetings],['Door opens.','Rain taps the glass.']);
  assert.match(read('app.js'),/messages\.length===1&&messages\[0\]\.blankStart&&!messages\[0\]\.content/);
  assert.match(read('index.html'),/id="edAltGreetings"/);
});
