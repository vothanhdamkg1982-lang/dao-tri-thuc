/* RC15.9 online practice shares: no token, answer cache or roster on the public link. */
(function(g){
'use strict';
const C=g.DTT||(typeof require==='function'?require('./core.js'):null);
function code(x){return typeof x==='string'&&/^[0-9a-f]{32}$/.test(x)}
function classes(raw,grade){let a=String(raw||'').split(/[\s,;]+/).filter(Boolean).map(x=>x.toUpperCase());C.check(a.length<=60&&a.every(x=>x.length<=12&&new RegExp('^'+grade+'[A-Z/._-][A-Z0-9/._-]*$').test(x)),'Lớp phải đúng khối, ví dụ '+grade+'A. Tối đa 60 lớp.');return [...new Set(a)].sort()}
function canon(x){if(Array.isArray(x))return x.map(canon);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])]));return x}
function same(x,y){return JSON.stringify(canon(x))===JSON.stringify(canon(y))}
function verify(r,source){C.check(r&&code(r.code)&&Array.isArray(r.classes),'Link chưa công bố hoặc đã thu hồi/hết hạn.');const a=C.validateAssignment(r.assignment);C.check(a.assignmentId===(a.smartExamVersion===1?'se-share-'+r.code+'-v'+a.version:'a-share-'+r.code),'Sai mã học liệu.');C.check(same(classes(r.classes.join(' '),a.grade),r.classes),'Sai phạm vi lớp.');C.check(r.expiresAt===null||(typeof r.expiresAt==='string'&&Number.isFinite(Date.parse(r.expiresAt))&&Date.parse(r.expiresAt)>Date.now()),'Link hết hạn.');if(source)C.check(same(a,{...source,assignmentId:a.assignmentId}),'Nội dung công bố khác đề đã duyệt.');return r}
function link(c,base){C.check(code(c),'Mã link không hợp lệ.');return new URL('lesson.html?s='+c,base).href}
const api={code,classes,same,verify,link};if(typeof module!=='undefined'&&module.exports)module.exports=api;g.AutoShare=api
})(typeof globalThis!=='undefined'?globalThis:this);
