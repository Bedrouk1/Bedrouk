'use strict';
const $=id=>document.getElementById(id);
const textInput=$('textInput');
function analyze(){const v=textInput.value;const words=v.trim()?v.trim().split(/\s+/u).length:0;$('charCount').textContent=[...v].length;$('wordCount').textContent=words;$('lineCount').textContent=v? v.split(/\r\n|\r|\n/).length:0;$('readTime').textContent=words?Math.max(1,Math.ceil(words/200))+' min':'0 min'}
textInput.addEventListener('input',analyze);
document.querySelectorAll('[data-case]').forEach(b=>b.addEventListener('click',()=>{const v=textInput.value;const mode=b.dataset.case;textInput.value=mode==='upper'?v.toUpperCase():mode==='lower'?v.toLowerCase():mode==='title'?v.toLowerCase().replace(/(^|\s)\S/gu,s=>s.toUpperCase()):'';analyze()}));
function status(id,msg,type=''){const n=$(id);n.textContent=msg;n.className='tool-status '+type}
$('formatJson').addEventListener('click',()=>{try{$('jsonOutput').textContent=JSON.stringify(JSON.parse($('jsonInput').value),null,2);status('jsonStatus','Valid JSON · formatted successfully','success')}catch(e){status('jsonStatus','Invalid JSON: '+e.message,'error')}});
$('minifyJson').addEventListener('click',()=>{try{$('jsonOutput').textContent=JSON.stringify(JSON.parse($('jsonInput').value));status('jsonStatus','Valid JSON · minified successfully','success')}catch(e){status('jsonStatus','Invalid JSON: '+e.message,'error')}});
$('clearJson').addEventListener('click',()=>{$('jsonInput').value='';$('jsonOutput').textContent='Formatted output will appear here.';status('jsonStatus','Input cleared')});
function b64encode(s){const bytes=new TextEncoder().encode(s);let bin='';bytes.forEach(b=>bin+=String.fromCharCode(b));return btoa(bin)}
function b64decode(s){const bin=atob(s.trim());const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
function convert(encode){try{const s=$('encodingInput').value,mode=$('encodingMode').value;let out;if(mode==='url')out=encode?encodeURIComponent(s):decodeURIComponent(s);else out=encode?b64encode(s):b64decode(s);$('encodingOutput').textContent=out;status('encodingStatus',encode?'Encoded successfully.':'Decoded successfully.','success')}catch(e){status('encodingStatus','Could not convert input: '+e.message,'error')}}
$('encodeBtn').addEventListener('click',()=>convert(true));$('decodeBtn').addEventListener('click',()=>convert(false));$('clearEncoding').addEventListener('click',()=>{$('encodingInput').value='';$('encodingOutput').textContent='Result will appear here.';status('encodingStatus','Input cleared')});
$('trimLines').addEventListener('click',()=>{$('cleanOutput').textContent=$('cleanInput').value.split(/\r\n|\r|\n/).map(s=>s.trim()).join('\n')});
$('collapseSpaces').addEventListener('click',()=>{$('cleanOutput').textContent=$('cleanInput').value.replace(/[ \t]+/gu,' ').trim()});
$('removeBlank').addEventListener('click',()=>{$('cleanOutput').textContent=$('cleanInput').value.split(/\r\n|\r|\n/).filter(s=>s.trim()).join('\n')});
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const el=$(b.dataset.copy),value=el.textContent;try{await navigator.clipboard.writeText(value);b.textContent='Copied ✓'}catch(_){const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Select and copy'}setTimeout(()=>b.textContent='Copy ↗',1600)}));
