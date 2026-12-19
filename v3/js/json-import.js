/* Repair only JSON formatting. Never infer missing keys, answers or question data. */
(function(g){
'use strict';
const MAX=4_000_000;
const wsEntity=/^(?:&nbsp;|&#(?:0*32|0*160|0*9|0*10|0*13);|&#x(?:0*20|0*a0|0*9|0*a|0*d);)/i;
const labels={schemaVersion:'phiên bản cấu trúc (schemaVersion)',textbook:'bộ sách (textbook)',topic:'chủ đề (topic)',lessonNumber:'số bài (lessonNumber)',lessonTitle:'tên bài (lessonTitle)',sourceNotes:'ghi chú nguồn (sourceNotes)',sourcePages:'danh sách trang nguồn (sourcePages)',learningOutcomes:'yêu cầu cần đạt (learningOutcomes)',learningOutcome:'yêu cầu cần đạt (learningOutcome)',sourcePage:'trang nguồn (sourcePage)',sourceEvidence:'căn cứ từ sách (sourceEvidence)',knowledgePoint:'kiến thức cần kiểm tra (knowledgePoint)',question:'nội dung câu hỏi (question)',explanation:'giải thích đáp án (explanation)',referenceAnswer:'đáp án tham khảo (referenceAnswer)',requiredConcepts:'các ý cần đạt (requiredConcepts)',acceptedVariants:'cách diễn đạt tương đương (acceptedVariants)',commonMisconceptions:'lỗi hiểu thường gặp (commonMisconceptions)',gradingCriteria:'tiêu chí chấm (gradingCriteria)',examplesAccepted:'ví dụ trả lời đạt (examplesAccepted)',examplesRejected:'ví dụ trả lời chưa đạt (examplesRejected)'};
function explainValidation(message){
 return String(message).replace(/\b(?:NB_mcq|NB_essay|TH_mcq|TH_essay|VD_mcq|VD_essay)\b/g,k=>({NB:'Nhận biết',TH:'Thông hiểu',VD:'Vận dụng'}[k.slice(0,2)]+' – '+(k.endsWith('mcq')?'trắc nghiệm':'tự luận'))).replace(/\b[A-Za-z][A-Za-z0-9]+\b/g,k=>labels[k]||k);
}
function syntaxMessage(error,s){
 let msg=String(error?.message||''),m=msg.match(/position\s+(\d+)/i),line=msg.match(/line\s+(\d+)\s+column\s+(\d+)/i),where='';
 if(line)where=' (dòng '+line[1]+', cột '+line[2]+')';
 else if(m){let p=Math.min(+m[1],s.length),lines=s.slice(0,p).split(/\r\n|\n|\r/);where=' (dòng '+lines.length+', cột '+(lines[lines.length-1].length+1)+')'}
 let reason=/end of json|unexpected end|end of data|unterminated/i.test(msg)?'Có thể dữ liệu bị thiếu ở cuối hoặc chuỗi chưa đóng.':/property name|double-quoted property/i.test(msg)?'Tên trường phải đặt trong dấu ngoặc kép chuẩn JSON.':/unexpected non-whitespace|after json/i.test(msg)?'Có nội dung thừa ngoài đối tượng JSON.':'Có ký tự hoặc dấu phân cách không hợp lệ.';
 return 'JSON chưa đúng cú pháp'+where+'. '+reason+' Hãy kiểm tra đoạn này hoặc yêu cầu AI xuất lại tệp JSON đầy đủ. Không tự thêm câu hỏi hay đáp án.';
}
function scanFormat(s){
 let out='',quoted=false,escaped=false,spaces=0,slashes=0,unicodeSpaces=0;
 for(let i=0;i<s.length;i++){
  const ch=s[i];
  if(quoted){out+=ch;if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')quoted=false;continue}
  if(ch==='"'){quoted=true;out+=ch;continue}
  if(ch==='&'){let m=s.slice(i,i+24).match(wsEntity);if(m){out+=' ';i+=m[0].length-1;spaces++;continue}}
  if(ch==='\\'&&/^[ \t]*(?:\r\n|\n|\r|$)/.test(s.slice(i+1))){slashes++;continue}
  if(ch==='\u00a0'||ch==='\u202f'||ch==='\ufeff'){out+=' ';unicodeSpaces++;continue}
  out+=ch;
 }
 let changes=[];if(spaces)changes.push('Đã đổi '+spaces+' mã HTML khoảng trắng ngoài nội dung câu hỏi');if(slashes)changes.push('Đã bỏ '+slashes+' dấu gạch chéo ngược thừa ở cuối dòng');if(unicodeSpaces)changes.push('Đã chuẩn hóa '+unicodeSpaces+' ký tự khoảng trắng đặc biệt');
 return {text:out,changes};
}
function parse(raw,options={}){
 if(typeof raw!=='string'||!raw.trim())throw new Error('Chưa có JSON. Hãy dán kết quả AI hoặc chọn tệp .json.');
 if(raw.length>(options.maxChars||MAX))throw new Error('JSON quá lớn. Hãy nhập từng bài học riêng.');
 let text=raw.trim(),changes=[];
 // First respect valid native JSON, including any literal HTML entities or backslashes inside strings.
 let value;
 try{value=JSON.parse(text);return {value,text:raw,changed:false,changes:[]}}catch{}
 const fence=text.match(/^(```|~~~)[ \t]*(?:json|application\/json)?[ \t]*\r?\n([\s\S]*?)\r?\n\1[ \t]*$/i);
 if(fence){text=fence[2].trim();changes.push('Đã bỏ khung mã Markdown')}
 const cleaned=scanFormat(text);text=cleaned.text;changes.push(...cleaned.changes);
 try{value=JSON.parse(text)}catch(e){throw new Error(syntaxMessage(e,text))}
 return {value,text,changed:changes.length>0,changes};
}
const api={parse,explainValidation,syntaxMessage};if(typeof module==='object'&&module.exports)module.exports=api;else g.DTTImport=api;
})(typeof globalThis==='object'?globalThis:this);
