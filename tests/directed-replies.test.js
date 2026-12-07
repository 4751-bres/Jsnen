const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source,read}=require('./source');
const core=loadCore();

test('a directed reply hides its [directed: …] line and keeps how it was carried out',()=>{
  const bot={content:"*She sets the ring on the bar.* I kept it.\n[directed: She finally admits she kept the ring]\n[mood: tender 6]"};
  core.applyDirectedTag(bot);
  assert.equal(bot.directedHow,'She finally admits she kept the ring');
  assert.equal(bot.content,"*She sets the ring on the bar.* I kept it.\n[mood: tender 6]");
  const cut={content:"I kept it.\n[directed: She admits"};core.applyDirectedTag(cut);
  assert.equal(cut.content,'I kept it.');assert.equal(cut.directedHow,undefined);
  const plain={content:'No tag here [d] at all.'};core.applyDirectedTag(plain);
  assert.equal(plain.content,'No tag here [d] at all.');
  assert.equal(core.stripDirectedWhileStreaming('Hello.\n[dire'),'Hello.');
  assert.equal(core.stripDirectedWhileStreaming('Hello.\n[directed: she ad'),'Hello.');
  assert.match(require('node:vm').runInContext('DIRECTED_INSTRUCTION',core),/Before the visible reply[\s\S]*\[directed: …\]/);
  const lead={content:'[directed: Max confesses]\nYeah. Good.'};core.applyDirectedTag(lead);
  assert.equal(lead.content,'Yeah. Good.');assert.equal(lead.directedHow,'Max confesses');
});
test('regenerating a directed reply reuses its direction and leaves a newer one waiting',()=>{
  const page=source();
  assert.match(page,/if\(message\.directed\)meta\.redirect=message\.directed;/);
  assert.match(page,/const direction=savedDirection&&meta\.redirect\?\{\.\.\.savedDirection,next:meta\.redirect\}:savedDirection;/);
  assert.match(page,/usedNext=!meta\.redirect&&!meta\.noSearch&&!!direction\.next;/);
  assert.match(page,/delete bot\.redirect;/);
  assert.match(page,/directed:message\.directed,directedHow:message\.directedHow[,}]/);
  assert.match(page,/"directed","directedTracked"[,\]]/);
});
test('a 🎬 Directed chip sits next to the mood and opens what was asked and how it was used',()=>{
  const page=source();
  assert.match(page,/d\._directed\.className="directed-tag"/);
  assert.match(page,/<b>You asked:<\/b>/);assert.match(page,/<b>How it was used:<\/b>/);
  assert.match(read('styles.css'),/\.directed-panel\[hidden\]\{display:none\}/);
});
