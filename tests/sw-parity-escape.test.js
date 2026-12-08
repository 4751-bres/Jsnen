const test=require('node:test');
const assert=require('node:assert/strict');
const {read,source}=require('./source');

// sw.js imports core.js itself; if its ?v= lags behind the page, background replies, sync and
// notifications run old code. Every version bump must change both.
test('the service worker imports the same core.js version as the page',()=>{
  const page=read('index.html').match(/core\.js\?v=([\w.-]+)/)[1];
  const sw=read('sw.js').match(/importScripts\("core\.js\?v=([\w.-]+)"\)/)[1];
  assert.equal(sw,page);
});
test('reply notifications hide the same hidden lines as the chat',()=>{
  assert.match(read('sw.js'),/if \(typeof stripStrayTags === "function"\) text = stripStrayTags\(text\);/);
});
test('Escape closes an open panel, but not the PIN screen',()=>{
  assert.match(source(),/if\(e\.key!=="Escape"\|\|e\.defaultPrevented\|\|!\$\("#lockScreen"\)\.hidden\)return;\s*if\(document\.querySelector\("\.sheet\.on"\)\)\{e\.preventDefault\(\);closeAll\(\);\}/);
});
