/* RC3: original Vietnamese teacher comment templates, not official or automatic classifications.
 * Period filter affects wording; topic-specific samples require teacher verification of actual teaching and evidence. */
(function(g){
'use strict';
const levels=['T','H','C'], phases={
 GK1:'Đến giữa học kì I, em ',
 CK1:'Cuối học kì I, em ',
 GK2:'Đến giữa học kì II, em ',
 CK2:'Cuối năm học, em '
};
// Each grade/subject has four topic-specific alternatives and an overall sample per level.
const bank={
 'Tin học': {
  3:[
   ['thiết bị và thao tác','NLa','sử dụng tốt các thiết bị máy tính quen thuộc, thao tác chuột và bàn phím chính xác.','nhận biết được thiết bị máy tính và thực hiện được các thao tác cơ bản. Cần luyện thêm để thành thạo.','còn gặp khó khăn khi sử dụng chuột, bàn phím hoặc nhận biết thiết bị. Cần luyện từng thao tác với sự hướng dẫn.'],
   ['thông tin và Internet','NLb','phân biệt tốt các dạng thông tin đã học và biết lựa chọn nội dung trực tuyến phù hợp, bảo vệ thông tin cá nhân.','nhận biết được các dạng thông tin quen thuộc và biết một số quy tắc an toàn trên mạng.','chưa phân biệt chắc chắn các dạng thông tin hoặc cách bảo vệ thông tin cá nhân. Cần luyện qua tình huống gần gũi.'],
   ['sắp xếp và trình chiếu','NLd','biết sắp xếp thông tin hợp lí và tạo sản phẩm trình chiếu đơn giản đúng yêu cầu.','thực hiện được các bước sắp xếp thông tin hoặc tạo trang trình chiếu theo hướng dẫn.','cần được hỗ trợ thêm khi sắp xếp thông tin và thực hiện các thao tác trên bài trình chiếu.'],
   ['giải quyết nhiệm vụ','NLc','biết thực hiện công việc theo trình tự, tự chọn thao tác phù hợp để hoàn thành nhiệm vụ học tập.','thực hiện được nhiệm vụ đơn giản theo các bước đã hướng dẫn.','còn nhầm lẫn trình tự thực hiện nhiệm vụ. Cần tập làm từng bước và kiểm tra kết quả.']
  ],
  4:[
   ['phần cứng, phần mềm','NLa','phân biệt tốt phần cứng với phần mềm và thao tác bàn phím đúng cách, chủ động thực hành.','phân biệt được phần cứng và phần mềm, thực hiện được thao tác bàn phím cơ bản.','chưa phân biệt chắc chắn phần cứng, phần mềm hoặc thao tác bàn phím. Cần ôn lại bằng ví dụ và thực hành.'],
   ['tìm kiếm và lưu trữ','NLd','tìm được thông tin phù hợp với nhiệm vụ và tổ chức tệp, thư mục có hệ thống.','tìm kiếm được thông tin đơn giản và thực hiện được các thao tác với tệp, thư mục đã học.','còn gặp khó khăn khi lựa chọn từ khóa hoặc tìm, lưu tệp. Cần luyện theo quy trình cụ thể.'],
   ['soạn thảo và trình chiếu','NLd','sử dụng tốt các công cụ soạn thảo hoặc trình chiếu đã học, tạo sản phẩm rõ ràng và đúng yêu cầu.','tạo được sản phẩm văn bản hoặc trình chiếu đơn giản theo yêu cầu. Cần luyện thêm thao tác.','chưa thực hiện ổn định một số thao tác soạn thảo hoặc trình chiếu. Cần thực hành với mẫu ngắn.'],
   ['ứng xử số và giải quyết vấn đề','NLc','biết trình bày cách giải quyết nhiệm vụ bằng công cụ số và kiểm tra kết quả thực hiện.','thực hiện được nhiệm vụ có sử dụng máy tính theo hướng dẫn và biết kiểm tra kết quả cơ bản.','cần hỗ trợ để lựa chọn các bước giải quyết nhiệm vụ và tự kiểm tra kết quả.']
  ],
  5:[
   ['tìm kiếm, tổ chức thông tin','NLd','tìm kiếm, lựa chọn thông tin phù hợp và quản lí tệp, thư mục khoa học để phục vụ học tập.','tìm được thông tin cần thiết và thao tác được với tệp, thư mục theo yêu cầu đã học.','còn gặp khó khăn khi xác định từ khóa, chọn thông tin hoặc tìm lại tệp. Cần luyện từ nhiệm vụ nhỏ.'],
   ['soạn thảo văn bản','NLd','soạn thảo, định dạng văn bản và bố trí hình ảnh hợp lí, tạo sản phẩm đúng mục đích.','soạn thảo được văn bản và thực hiện được các thao tác định dạng, chèn hình ảnh đã học.','chưa thực hiện ổn định thao tác định dạng văn bản hoặc bố trí hình ảnh. Cần luyện theo mẫu và kiểm tra từng bước.'],
   ['an toàn và bản quyền','NLb','biết lựa chọn, sử dụng và chia sẻ thông tin có trách nhiệm, tôn trọng nội dung của người khác.','nhận biết được quy tắc an toàn thông tin và một số yêu cầu về bản quyền trong nội dung đã học.','còn nhầm lẫn khi lựa chọn thông tin an toàn hoặc sử dụng nội dung của người khác. Cần luyện qua tình huống cụ thể.'],
   ['giải quyết vấn đề với máy tính','NLc','biết phân tích nhiệm vụ, thực hiện các bước bằng công cụ số và tự kiểm tra, điều chỉnh kết quả.','thực hiện được các bước giải quyết nhiệm vụ với máy tính theo yêu cầu đã học.','cần thêm hướng dẫn để xác định các bước thực hiện và sửa lỗi trong quá trình giải quyết nhiệm vụ.']
  ]
 },
 'Công nghệ': {
  3:[
   ['công nghệ trong đời sống','CN1','phân biệt rõ sản phẩm công nghệ với đối tượng tự nhiên và giải thích được ích lợi của sản phẩm quen thuộc.','nhận biết được sản phẩm công nghệ và nêu được công dụng của một số sản phẩm đã học.','còn nhầm lẫn giữa sản phẩm công nghệ và đối tượng tự nhiên. Cần quan sát, so sánh thêm các ví dụ.'],
   ['sử dụng thiết bị gia đình','CN3','nêu được công dụng và sử dụng đúng cách các thiết bị quen thuộc đã thực hành.','nhận biết được công dụng và thực hiện được cách sử dụng thiết bị đã học theo hướng dẫn.','cần hỗ trợ thêm để nhận biết bộ phận, chức năng và thực hiện đúng các bước sử dụng thiết bị.'],
   ['an toàn trong sử dụng','CN4','nhận diện được tình huống không an toàn và lựa chọn cách xử lí phù hợp khi sử dụng sản phẩm công nghệ.','nhận biết được một số nguy cơ và thực hiện được quy tắc an toàn đã học.','chưa nhận biết đầy đủ các tình huống mất an toàn. Cần được hướng dẫn và luyện qua tình huống cụ thể.'],
   ['thực hành thủ công','CN5','chọn được vật liệu, sử dụng dụng cụ an toàn và hoàn thành sản phẩm thủ công đúng yêu cầu.','thực hiện được các bước làm sản phẩm theo hướng dẫn, đáp ứng yêu cầu cơ bản.','còn gặp khó khăn khi lựa chọn vật liệu hoặc thực hiện các bước làm sản phẩm. Cần luyện từng thao tác an toàn.']
  ],
  4:[
   ['hoa, cây cảnh trong đời sống','CN1','nhận biết tốt các loại hoa, cây cảnh quen thuộc và giải thích được ích lợi, cách bảo vệ phù hợp.','nhận biết được một số loại hoa, cây cảnh và nêu được ích lợi trong đời sống.','cần củng cố cách nhận biết hoa, cây cảnh và ích lợi của chúng thông qua quan sát thực tế.'],
   ['trồng, chăm sóc cây','CN3','lựa chọn được dụng cụ, chậu và thực hiện tốt các bước trồng, chăm sóc cây đã học.','nêu được cách trồng, chăm sóc cây và thực hiện được công việc phù hợp theo hướng dẫn.','chưa thực hiện ổn định các bước trồng, chăm sóc cây. Cần quan sát mẫu và luyện từng công việc.'],
   ['lắp ghép mô hình','CN5','chọn đúng chi tiết, sử dụng dụng cụ phù hợp và lắp ghép được mô hình bảo đảm yêu cầu.','nhận biết được chi tiết và lắp ghép được mô hình đơn giản theo hướng dẫn.','còn gặp khó khăn khi nhận biết, lựa chọn chi tiết hoặc lắp ghép. Cần thực hành theo từng bước.'],
   ['đồ chơi và đánh giá sản phẩm','CN4','biết lựa chọn vật liệu phù hợp, làm và nhận xét sản phẩm theo tiêu chí đã học.','làm được sản phẩm đơn giản theo hướng dẫn và nhận biết yêu cầu an toàn, sử dụng.','cần thêm hướng dẫn khi hoàn thiện sản phẩm hoặc kiểm tra tiêu chí an toàn và chất lượng.']
  ],
  5:[
   ['vai trò công nghệ và sáng chế','CN1','giải thích được vai trò của công nghệ, nhận biết tác động của việc sử dụng công nghệ và trình bày ý tưởng rõ ràng.','nêu được vai trò của công nghệ và nhận biết được một số lợi ích, hạn chế đã học.','cần củng cố kiến thức về vai trò và tác động của công nghệ thông qua các ví dụ thực tế.'],
   ['thiết kế sản phẩm','CN5','đề xuất được ý tưởng, phác thảo và thực hiện các bước thiết kế sản phẩm đơn giản phù hợp yêu cầu.','trình bày được ý tưởng và hoàn thành nhiệm vụ thiết kế đơn giản theo hướng dẫn.','còn gặp khó khăn khi trình bày ý tưởng hoặc thực hiện trình tự thiết kế. Cần hướng dẫn qua mẫu cụ thể.'],
   ['sử dụng điện thoại và an toàn','CN3','biết lựa chọn cách sử dụng điện thoại phù hợp mục đích, an toàn và thực hiện đúng quy tắc giao tiếp đã học.','nhận biết được chức năng cơ bản và thực hiện được cách sử dụng điện thoại phù hợp trong tình huống đã học.','chưa nắm chắc chức năng hoặc quy tắc sử dụng điện thoại an toàn. Cần luyện qua tình huống giả định.'],
   ['thực hành và hoàn thiện sản phẩm','CN4','lựa chọn vật liệu, thực hiện đúng quy trình an toàn và biết kiểm tra, điều chỉnh sản phẩm theo tiêu chí.','hoàn thành được sản phẩm theo hướng dẫn, biết kiểm tra những yêu cầu cơ bản.','cần hỗ trợ để thực hiện đúng quy trình, kiểm tra độ phù hợp và hoàn thiện sản phẩm.']
  ]
 }
};
const overall={
 'Tin học':[
  'nắm chắc các kiến thức Tin học đã học, thực hiện tốt nhiệm vụ thực hành và biết vận dụng phù hợp.',
  'đạt các yêu cầu cơ bản của môn Tin học, thực hiện được nhiệm vụ đã học. Cần tiếp tục luyện tập để thành thạo hơn.',
  'chưa đáp ứng đầy đủ các yêu cầu môn Tin học trong phạm vi đã học. Cần củng cố kiến thức và thực hành từng bước.'
 ],
 'Công nghệ':[
  'nắm chắc các kiến thức Công nghệ đã học, thực hiện tốt nhiệm vụ thực hành và biết vận dụng phù hợp.',
  'đạt các yêu cầu cơ bản của môn Công nghệ, thực hiện được nhiệm vụ đã học. Cần luyện thêm thao tác thực hành.',
  'chưa đáp ứng đầy đủ các yêu cầu môn Công nghệ trong phạm vi đã học. Cần được hỗ trợ củng cố kiến thức và luyện thực hành.'
 ]
};
function list(scope,level){
 const grade=Number(scope.grade??String(scope.cls||'')[0]),{subject,period}=scope,idx=levels.indexOf(level);
 if(idx<0||!Object.hasOwn(phases,period)||!Object.hasOwn(bank,subject)||![3,4,5].includes(grade))return [];
 const prefix=subject==='Tin học'?'TH':'CN',base=prefix+grade+'-'+period+'-'+level+'-';
 const wrap=(topic,criterion,body,i)=>({id:base+i,subject,grade,period,level,topic,criterion,text:phases[period]+body,overall:i===0});
 return [wrap('Nhận xét tổng hợp',null,overall[subject][idx],0),...bank[subject][grade].map((t,i)=>wrap(t[0],t[1],t[2+idx],i+1))];
}
function get(scope,level,id){return list(scope,level).find(m=>m.id===id)||null}
function planBulk(scope,rows,mode='empty'){
 if(!['empty','draft'].includes(mode))throw Error('Chọn cách áp dụng mẫu.');
 let changes=[],skipped={confirmed:0,missingLevel:0,existing:0};
 for(let [index,row] of rows.entries()){
  if(row.confirmed){skipped.confirmed++;continue}
  let sample=list(scope,row.rating)[0];
  if(!sample){skipped.missingLevel++;continue}
  if(mode==='empty'&&String(row.comment||'').trim()){skipped.existing++;continue}
  if(row.comment===sample.text){skipped.existing++;continue}
  changes.push({index,studentId:row.studentId,comment:sample.text,previous:row.comment||''});
 }
 return {changes,skipped};
}
const api={list,get,planBulk};g.CommentBank=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
