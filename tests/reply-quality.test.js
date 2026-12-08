const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source,read}=require('./source');
const core=loadCore();

test('blank replies and assistant-style breaks are caught; ordinary in-story refusals are not',()=>{
  assert.equal(core.badReplyReason(''),'blank');
  assert.equal(core.badReplyReason('   \n  '),'blank');
  assert.equal(core.badReplyReason('(empty response)'),'blank');
  assert.equal(core.badReplyReason('*'),'blank');
  assert.equal(core.badReplyReason('[thoughts: hm]'),'blank');
  assert.equal(core.badReplyReason("I'm sorry, but as an AI I can't continue this."),'break');
  assert.equal(core.badReplyReason("I can't continue this roleplay."),'break');
  assert.equal(core.badReplyReason("I cannot help with this request."),'break');
  assert.equal(core.badReplyReason("That goes against my guidelines."),'break');
  assert.equal(core.badReplyReason("*She crosses her arms.* I can't help with that, Stefan. Ask Mihai."),'');
  assert.equal(core.badReplyReason('Ok.'),'');
  assert.equal(core.badReplyReason("Yeah. Good. Do it."),'');
});
test('a character can have its own words-per-reply range',()=>{
  assert.equal(core.wordRange({}),null);
  assert.deepEqual({...core.wordRange({lenMin:'40',lenMax:'90'})},{min:40,max:90});
  assert.deepEqual({...core.wordRange({lenMin:90,lenMax:40})},{min:40,max:90});
  assert.match(core.replyLengthLine({lenMin:40,lenMax:90}),/write 40–90 words/);
  assert.match(core.replyLengthLine({lenMin:150}),/at least 150 words/);
  assert.match(core.replyLengthLine({lenMax:60}),/at most 60 words/);
  assert.equal(core.replyLengthLine({}),'');
  const page=source();
  assert.match(page,/id="edLenMin"/);assert.match(page,/id="edLenMax"/);
  assert.match(page,/lenMin:wordCount\(\$\("#edLenMin"\)\.value\),[^\n]*lenMax:wordCount\(\$\("#edLenMax"\)\.value\)/);
  assert.match(page,/const lengthLine=meta\.workflowRoleId\|\|typeof replyLengthLine!=="function"\?"":replyLengthLine\(agent\);/);
});
test('a bad reply is written again once, never in a loop',()=>{
  const page=source();
  assert.match(page,/const canRetry=!aborted&&!bot\.error&&!bot\.interrupted&&!meta\.autoRetry&&!meta\.workflowRoleId&&!meta\.noSearch;/);
  assert.match(page,/const retryReason=canRetry&&typeof badReplyReason==="function"\?badReplyReason\(bot\.content\):"";/);
  assert.match(page,/return streamCompletion\(agent,apiMessages,\{\.\.\.meta,autoRetry:true,/);
  assert.match(page,/delete bot\.autoRetry;/);
});
test('History sent to the AI and Summarize save as soon as they change',()=>{
  const page=source();
  assert.match(page,/\$\("#ctxLimit"\)\.addEventListener\("change",\(\)=>\{store\.ctxLimit=/);
  assert.match(page,/\$\("#ctxSummary"\)\.addEventListener\("change",\(\)=>\{store\.ctxSummary=/);
});
test('continuity check: prompt, parsing and the menu button',()=>{
  const m=core.continuityMessages({characters:'Ioana: 26',facts:['Ioana is 26.'],lore:['Arcadia: software firm'],turns:'Ioana: I turned 30 last week.'});
  assert.match(m[0].content,/ISSUE: <what is inconsistent, in one sentence> \|\| FIX:/);
  assert.match(m[1].content,/ESTABLISHED FACTS:\n- Ioana is 26\.[\s\S]*RECENT STORY:\nIoana: I turned 30/);
  const issues=core.parseContinuity('1. ISSUE: Ioana says she is 30, but she is 26. || FIX: Ioana is 26.\nnoise\n- ISSUE: Office on the 6th floor. || FIX: "The CEO office is on the 5th floor."');
  assert.deepEqual(JSON.parse(JSON.stringify(issues)),[{issue:'Ioana says she is 30, but she is 26.',fix:'Ioana is 26.'},{issue:'Office on the 6th floor.',fix:'The CEO office is on the 5th floor.'}]);
  assert.deepEqual([...core.parseContinuity('NONE')],[]);
  const page=source();
  assert.match(page,/id="continuityMenu"/);assert.match(page,/id="continuitySheet"/);
  assert.match(page,/quickCompletion\(continuityMessages\(continuityInput\(\)\),undefined,900\)/);
});
