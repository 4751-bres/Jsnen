const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,read}=require('./source');
const core=loadCore({crypto:globalThis.crypto,TextEncoder,btoa,atob,Uint8Array});

test('gate code round-trips and only the right password passes',async()=>{
  const code=await core.makeGateCode('three blue lanterns',new Uint8Array(16).fill(7));
  const gate=core.parseGateCode(code);
  assert.ok(gate,'code parses');
  assert.equal(await core.gatePasses('three blue lanterns',gate),true);
  assert.equal(await core.gatePasses('three blue lantern',gate),false);
  assert.equal(await core.gatePasses('anything',null),true);
  assert.equal(core.parseGateCode('gate1:nope:nope'),null);
  assert.equal(core.parseGateCode(''),null);
});
test('known devices skip the gate; a waiting new browser does not',()=>{
  const gate={salt:'x',hash:'y',iter:1};
  assert.equal(core.gateOpenFor([],null),true);
  assert.equal(core.gateOpenFor(['ds_agents','ds_cur'],gate),true);
  assert.equal(core.gateOpenFor(['ds_conv_abc'],gate),true);
  assert.equal(core.gateOpenFor(['ds_gate_ok','ds_gate_wait'],gate),true);
  assert.equal(core.gateOpenFor(['ds_gate_wait','ds_agents'],gate),false);
  assert.equal(core.gateOpenFor(['ds_theme','other'],gate),false);
  assert.equal(core.gateOpenFor([],gate),false);
});
test('the gate is decided before the app stores anything, and search engines are told to stay away',()=>{
  const app=read('app.js'),page=read('index.html');
  assert.ok(app.indexOf('const GATE_OPEN=')<app.indexOf('const store'),'gate runs before the store');
  assert.match(page,/<meta name="robots" content="noindex, nofollow" \/>/);
  assert.match(read('core.js'),/const GATE_CODE="[^"]*";/);
});
