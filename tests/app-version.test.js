const test=require('node:test');
const assert=require('node:assert/strict');
const {loadCore,source,read}=require('./source');
const core=loadCore();

test('Settings shows the app version from the app.js stamp',()=>{
  assert.equal(core.appVersionLabel('20261210e'),'2026.12.10e');
  assert.equal(core.appVersionLabel('20270101a'),'2027.01.01a');
  assert.equal(core.appVersionLabel('weird'),'weird');
  assert.match(read('index.html'),/id="appVersion"/);
  assert.match(source(),/\$\("#appVersion"\)\.textContent=appVersion\(\)/);
});
