const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
let ctx=vm.createContext({TextDecoder});vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/roster-excel.js'),'utf8'),ctx);
let rows=[['STT','Mã học sinh','Họ và tên','Lớp'],[1,'001','HS mẫu','3A'],[2,'002','HS mẫu','3A'],[3,'003','HS mẫu khác','1B']];ctx.rows=rows;let r=vm.runInContext('DTTExcel.fromRows(rows)',ctx);assert.equal(r.records.length,3);assert.equal(r.records[0].code,'001');assert.equal(r.duplicates.length,1);assert.equal(r.rosters['1B'].length,1);
ctx.rows=[['Lớp','Họ và tên'],['3A','HS mẫu']];r=vm.runInContext('DTTExcel.fromRows(rows)',ctx);assert.equal(r.records[0].code,'');
ctx.rows=[['Lớp','Họ và tên','Mã HS'],['3A','HS A','001'],['4A','HS B','001']];assert.throws(()=>vm.runInContext('DTTExcel.fromRows(rows)',ctx),/trùng/);
console.log('PASS RC10 Excel row parsing: old and new column formats, optional codes, same-name warning and repeated-code rejection.');
