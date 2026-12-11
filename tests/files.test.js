const test=require('node:test');
const assert=require('node:assert/strict');
const zlib=require('node:zlib');
const {loadCore,read}=require('./source');
const core=loadCore({TextDecoder,TextEncoder,Blob,Response,DecompressionStream});

// A minimal zip with one deflated entry, like a .docx.
function zipWith(name,content){
  const data=zlib.deflateRawSync(Buffer.from(content)),nameBuf=Buffer.from(name);
  const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(8,8);local.writeUInt32LE(data.length,18);local.writeUInt32LE(content.length,22);local.writeUInt16LE(nameBuf.length,26);
  const central=Buffer.alloc(46);central.writeUInt32LE(0x02014b50,0);central.writeUInt16LE(8,10);central.writeUInt32LE(data.length,20);central.writeUInt32LE(content.length,24);central.writeUInt16LE(nameBuf.length,28);central.writeUInt32LE(0,42);
  const cdStart=30+nameBuf.length+data.length,cd=Buffer.concat([central,nameBuf]);
  const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(1,8);end.writeUInt16LE(1,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(cdStart,16);
  return new Uint8Array(Buffer.concat([local,nameBuf,data,cd,end]));
}

test('file kinds: photos, PDF, Word, text and unknown',()=>{
  assert.equal(core.fileKind('a.jpg','image/jpeg'),'image');
  assert.equal(core.fileKind('Report.PDF',''),'pdf');
  assert.equal(core.fileKind('x','application/pdf'),'pdf');
  assert.equal(core.fileKind('notes.docx',''),'docx');
  assert.equal(core.fileKind('data.csv',''),'text');
  assert.equal(core.fileKind('script.py','text/x-python'),'text');
  assert.equal(core.fileKind('README',''),'other');
  assert.equal(core.fileKind('pic.svg','image/svg+xml'),'text');
  assert.equal(core.fileKind('song.mp3','audio/mpeg'),'other');
});
test('Word files become plain text with paragraphs, tabs and entities',async()=>{
  const xml='<w:document><w:body><w:p><w:r><w:t>Hello &amp; welcome</w:t></w:r></w:p><w:p><w:r><w:t>A</w:t><w:tab/><w:t>B &lt;C&gt;</w:t><w:br/><w:t>next</w:t></w:r></w:p></w:body></w:document>';
  const text=await core.docxToText(zipWith('word/document.xml',xml));
  assert.equal(text.trim(),'Hello & welcome\nA\tB <C>\nnext');
  await assert.rejects(core.docxToText(zipWith('other.xml','<x/>')),/Not a valid Word file/);
  await assert.rejects(core.docxToText(new Uint8Array(40)),/Not a valid Word file/);
});
test('text decoding, binary detection, clipping and sizes',()=>{
  assert.equal(core.decodeText(new Uint8Array([0xEF,0xBB,0xBF,0x68,0x69])),'hi');
  assert.equal(core.looksBinary(new Uint8Array([104,0,105])),true);
  assert.equal(core.looksBinary(new TextEncoder().encode('plain')),false);
  const long=core.clipFileText('x'.repeat(160000));
  assert.equal(long.truncated,true);assert.equal(long.text.length,150000);
  assert.deepEqual({...core.clipFileText('a\r\nb  \n\n\n\n\nc')},{text:'a\nb\n\n\nc',truncated:false});
  assert.equal(core.fileSizeLabel(500),'500 B');assert.equal(core.fileSizeLabel(2048),'2 KB');assert.equal(core.fileSizeLabel(3*1048576),'3.0 MB');
});
test('the model reads attached files with the message, in chats, groups and workflows',()=>{
  assert.equal(core.fileText('hi',[]),'hi');
  const out=core.fileText('Summarize this',[{name:'a "b".txt',text:'Line one',truncated:true}]);
  assert.match(out,/^Summarize this\n\n<file name="a 'b'.txt">\nLine one\n\[The file is cut off here: it was too long\.\]\n<\/file>$/);
  assert.match(core.fileText('',[{name:'x.md',text:'t'}]),/^Files are attached\./);
  assert.equal(core.isContextMessage({role:'user',content:'',files:[{name:'x',text:'y'}]}),true);
  const run={task:'Review the contract',files:[{name:'contract.docx',text:'Clause 1'}],outputs:[]};
  const src=read('core.js'),app=read('app.js'),g=(a,b)=>'(typeof fileText==="function"?fileText('+a+'):'+b+')';
  assert.ok(src.includes('"Original task:\\n"+'+g('run.task,run.files','run.task')),'workflow task');
  assert.ok(src.includes('content:imageContent('+g('m.content,m.files','m.content')+',m.images)'),'group chat');
  assert.ok(src.includes('speakerContent("user",'+g('m.content,m.files','m.content')+',m.images)'),'roleplay');
  assert.ok(app.includes('m.role==="user"?'+g('m.content,m.files','m.content')+':historyText(m)'),'single chat');
  assert.match(read('app.js'),/nextRun\.images=images;if\(files\.length\)nextRun\.files=files;/);
  assert.ok(run);
});
test('the attach button accepts PDFs, Word and text files',()=>{
  const page=read('index.html');
  assert.match(page,/id="imageFiles" type="file" accept="image\/jpeg,image\/png,image\/webp,image\/gif,application\/pdf,\.pdf,\.docx,text\/\*/);
  assert.match(read('app.js'),/pdfjs-dist@4\.10\.38\/build\//);
});
test('Word text decodes hex and emoji entities',()=>{
  assert.equal(core.docxXmlText('<w:t>It&#x2019;s&#xA0;ok &#128512; &#x1F600; &amp;</w:t>'),'It\u2019s\u00A0ok \u{1F600} \u{1F600} &');
});
