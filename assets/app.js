/* Khung dùng chung của mọi bài. Dữ liệu từng bài nằm trong data.js */
var SEC={"vocab": "<section id=\"vocab\">\n<h2>Từ vựng</h2>\n<p class=\"sub\"></p>\n<div class=\"tools\"><div class=\"chips\" id=\"chips\"></div></div>\n<div class=\"tools\"><label><input type=\"checkbox\" id=\"hideM\"> Ẩn nghĩa để tự kiểm tra</label><span class=\"note\" id=\"cnt\"></span></div>\n<div class=\"tbl\" style=\"margin-top:10px\"><table id=\"vt\"><tbody></tbody></table></div>\n</section>", "fc": "<section id=\"fc\" hidden>\n<h2>Flashcard và gõ lại từ</h2>\n<p class=\"sub\"></p>\n<div class=\"tools\"><select id=\"fcg\" aria-label=\"Bộ từ\"></select><button class=\"go\" id=\"fcn\">Test</button></div>\n<div id=\"fcv\" style=\"margin-top:14px\"></div>\n</section>", "kw": "<section id=\"kw\" hidden>\n<h2>Hội thoại và shadowing</h2>\n<p class=\"sub\"></p>\n<div class=\"chips\" id=\"kt\"></div>\n<div class=\"card\">\n<audio id=\"au\" controls preload=\"auto\" style=\"width:100%\"></audio>\n<div class=\"chips\" style=\"margin-bottom:0\">\n<select id=\"ksp\" aria-label=\"Tốc độ\"><option value=\"0.7\">Tốc độ 0.7x</option><option value=\"0.85\">0.85x</option><option value=\"1\" selected>1x</option><option value=\"1.15\">1.15x</option></select>\n<button class=\"chip\" id=\"kp\">◀ Đoạn trước</button><button class=\"chip\" id=\"kn\">Đoạn sau ▶</button>\n<button class=\"chip\" id=\"kl\" aria-pressed=\"false\">Lặp đoạn</button><button class=\"chip\" id=\"ka\" aria-pressed=\"false\">Lặp cả bài</button>\n</div>\n<p class=\"note\" id=\"kinfo\" style=\"margin:8px 0 0\"></p>\n</div>\n<div class=\"tools\"><label><input type=\"checkbox\" id=\"kf\" checked> Furigana</label><label><input type=\"checkbox\" id=\"kj\"> Ẩn tiếng Nhật</label><label><input type=\"checkbox\" id=\"kv\"> Ẩn tiếng Việt</label></div>\n<div id=\"ks\" style=\"margin-top:12px\"></div>\n<p class=\"note\">Các đoạn được chia tự động theo quãng nghỉ trong âm thanh, nên có thể không trùng hẳn với từng câu. Bản dịch tiếng Việt do tôi soạn, bạn đối chiếu với giáo trình nhé.</p>\n</section>", "quiz": "<section id=\"quiz\" hidden>\n<h2>AI ra đề</h2>\n<p class=\"sub\">Chọn loại đề, mở AI để nó soạn đề từ nội dung bài này, rồi dán kết quả về đây để làm và chấm ngay. Không cần khóa API.</p>\n<div class=\"card\">\n<div class=\"chips\" style=\"margin-top:0\">\n<select id=\"qt\" aria-label=\"Loại đề\"><option value=\"mc\">Trắc nghiệm</option><option value=\"fill\">Điền chỗ trống (gõ)</option><option value=\"tr\">Dịch Việt → Nhật (gõ)</option></select>\n<select id=\"qsc\" aria-label=\"Phạm vi\"><option value=\"g\">Ngữ pháp</option><option value=\"v\">Từ vựng</option><option value=\"gv\">Cả hai</option></select>\n<select id=\"qn\" aria-label=\"Số câu\"><option value=\"5\">5 câu</option><option value=\"8\" selected>8 câu</option><option value=\"10\">10 câu</option></select>\n</div>\n<div class=\"chips\" id=\"qpl\"><button class=\"chip\" data-p=\"chatgpt\">Mở ChatGPT</button><button class=\"chip\" data-p=\"claude\">Mở Claude</button><button class=\"chip\" data-p=\"gemini\">Mở Gemini</button><button class=\"chip\" data-p=\"perplexity\">Mở Perplexity</button><button class=\"chip\" data-p=\"copy\">Chỉ sao chép prompt</button></div>\n<p class=\"note\" id=\"qmsg\" style=\"margin:0\" role=\"status\"></p>\n<details id=\"qpd\" style=\"margin-top:8px\"><summary class=\"note\">Xem prompt</summary><textarea id=\"qpr\" readonly rows=\"6\" style=\"margin-top:8px\"></textarea></details>\n</div>\n<div class=\"card\"><h3>Dán kết quả của AI</h3>\n<textarea id=\"qin\" rows=\"5\" placeholder=\"Dán mảng JSON mà AI trả về vào đây\" spellcheck=\"false\"></textarea>\n<div class=\"row\" style=\"justify-content:flex-start\"><button class=\"go\" id=\"qgo\">Tạo đề</button><button class=\"go alt\" id=\"qdef\">Dùng đề mẫu</button></div>\n<p class=\"msg no\" id=\"qerr\" hidden></p></div>\n<p class=\"sub\" id=\"score\"></p>\n<div id=\"qs\"></div>\n</section>"};
(function(){var L=window.LESSON,tabs=[["vocab","Từ vựng"],["fc","Flashcard"],["gram","Ngữ pháp"],["kw","Hội thoại & Shadowing"]],ex=L.extra||[];
ex.forEach(function(e){tabs.push([e.id,e.label])});var MD=window.MONDAI,hasMd=!!(MD&&MD.sections&&MD.sections.length);if(hasMd)tabs.push(["md",MD.label||"Mondai"]);tabs.push(["quiz","AI ra đề"]);
var h='<header><div class="wrap"><div class="hbar"><a class="back" href="../index.html">‹ Tất cả bài</a><div class="lnav" id="lnav"></div></div><h1 class="jp">'+L.title+'</h1><p>'+L.sub+'</p><div class="bar" role="img" aria-label="Tiến độ '+L.n+' trên '+L.total+' bài"><i style="width:'+Math.round(L.n/L.total*100)+'%"></i></div></div></header>';
h+='<nav><div class="wrap" role="tablist">'+tabs.map(function(t,i){return '<button role="tab" data-t="'+t[0]+'" aria-selected="'+(i==0)+'">'+t[1].replace("&","&amp;")+'</button>'}).join("")+'</div></nav><main class="wrap">';
h+=SEC.vocab+SEC.fc+'<section id="gram" hidden>'+(L.video?'<div class="vbar">'+(L.video.drive?'<button class="chip" id="vbtn" aria-pressed="false">Video lớp</button>':'')+(L.video.youtube?'<a class="chip" href="'+L.video.youtube+'" target="_blank" rel="noopener">YouTube</a>':'')+'</div><div id="vbox" hidden></div>':'')+L.gram+'</section>'+SEC.kw+ex.map(function(e){return '<section id="'+e.id+'" hidden>'+e.html+'</section>'}).join("")+(hasMd?'<section id="md" hidden></section>':'')+SEC.quiz+'</main>';
document.title="Minna no Nihongo – Bài "+L.n;document.getElementById("app").innerHTML=h;
var vb=document.getElementById("vbtn");if(vb)vb.onclick=function(){var on=this.getAttribute("aria-pressed")!="true",id=encodeURIComponent(L.video.drive),b=document.getElementById("vbox");this.setAttribute("aria-pressed",on);b.hidden=!on;b.innerHTML=on?'<iframe class="vframe" src="https://drive.google.com/file/d/'+id+'/preview" allow="autoplay; fullscreen" allowfullscreen title="Video lớp"></iframe><p class="note"><a href="https://drive.google.com/file/d/'+id+'/view" target="_blank" rel="noopener">Mở trong Drive</a> nếu video không phát.</p>':""}})();
var $=function(s){return document.querySelector(s)};
var st={};try{st=JSON.parse(localStorage.getItem("mnn"+LESSON.n)||"{}")}catch(e){}
function save(){try{localStorage.setItem("mnn"+LESSON.n,JSON.stringify(st));localStorage.setItem("mnn"+LESSON.n+"s",JSON.stringify([Object.keys(st).filter(function(k){return st[k]}).length,V.length]))}catch(e){}}
var flt="all",VX=window.VX||{};
function vxh(k){var x=VX[k];if(!x)return "";return (x.note?'<span class="mn">'+esc(x.note)+'</span>':"")+(x.ex||[]).map(function(e){return '<span class="vx jp">'+fur(esc(e.jp))+(e.vi?' <small>'+esc(e.vi)+'</small>':"")+'</span>'}).join("")}
function trh(k){var x=VX[k],t=x&&x.tr;if(!t)return "";if(t=="vt")return '<small class="ttr vt" title="Tha động từ (～を)">他</small>';if(t=="vi")return '<small class="ttr vi" title="Tự động từ (～が)">自</small>';return '<small class="ttr both" title="Vừa là tha động từ vừa là tự động từ">他・自</small>'}
function mazii(s){var q=String(s||"").replace(/\[[^\]]*\]/g,"").split("、")[0].replace(/[～〜\s\u3000]/g,"").trim();return "https://mazii.net/vi-VN/search/word/javi/"+encodeURIComponent(q)}
function chips(){var h='<button class="chip" aria-pressed="'+(flt=="all")+'" data-f="all">Tất cả ('+V.length+')</button>';
for(var k in G){h+='<button class="chip" aria-pressed="'+(flt==k)+'" data-f="'+k+'">'+G[k][0]+'</button>'}$("#chips").innerHTML=h}
function rows(){var h="",n=0;V.forEach(function(v){if(st[v[1]])n++;if(flt!="all"&&flt!=v[0])return;
var hv=VX[v[1]]&&VX[v[1]].hv;
h+='<tr class="'+(st[v[1]]?"done":"")+'"><td class="k" style="--h:'+G[v[0]][1]+'"><span class="kw"><b class="jp">'+v[1]+'</b><small class="qlk"><a href="'+mazii(v[2]||v[1])+'" target="_blank" rel="noopener" title="Tra từ trên Mazii" aria-label="Tra từ trên Mazii">&gt;</a></small></span>'+(v[2]?'<small><span class="jp">'+v[2]+'</span>'+(hv?'<span class="vhv">: '+esc(hv)+'</span>':'')+'</small>':'')+'</td><td class="v">'+v[3]+vxh(v[1])+'<span class="vmeta"><span class="tag">'+G[v[0]][0]+'</span>'+trh(v[1])+'</span></td><td><button class="spk" data-say="'+v[1]+'" aria-label="Nghe">🔊</button></td><td><input type="checkbox" data-k="'+v[1]+'" aria-label="Đã thuộc"'+(st[v[1]]?" checked":"")+'></td></tr>'});
$("#vt tbody").innerHTML=h;$("#cnt").textContent="Thuộc "+n+" / "+V.length}
$("#chips").onclick=function(e){var f=e.target.dataset.f;if(f){flt=f;chips();rows()}};
$("#vt").onclick=function(e){var t=e.target;if(t.closest("[data-say],a"))return;if(t.dataset.k){st[t.dataset.k]=t.checked;save();rows()}else{var c=t.closest("td.v");if(c)c.classList.toggle("show")}};
$("#hideM").onchange=function(){$("#vt").classList.toggle("hide",this.checked);rows()};
if($("#wt")&&window.W)$("#wt").innerHTML=W.map(function(w){return '<tr><td class="k jp" style="--h:205"><b>'+w[0]+'</b></td><td>'+w[1]+'</td></tr>'}).join("");
if($("#rg")&&window.R)$("#rg").innerHTML=R.map(function(r){return '<div class="wx"><b class="jp">'+r[0]+'</b><small>khu vực '+r[1]+'</small></div>'}).join("");
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function nj(s){return nz(String(s)).replace(/[。、．，！？!?.,]/g,"")}
var QS=[],qsc=0,qan=0;
function qload(l,t){QS=l;qsc=0;qan=0;$("#score").textContent=t+" Làm xong sẽ hiện kết quả.";
$("#qs").innerHTML=l.map(function(q,i){var h='<div class="card q" data-i="'+i+'"><h3 class="jp">'+(i+1)+'. '+esc(q.q)+'</h3>';
if(q.choices)h+=q.choices.map(function(o,j){return '<button class="opt jp" data-j="'+j+'">'+esc(o)+'</button>'}).join("");
else h+='<input class="ti jp" lang="ja" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ đáp án tiếng Nhật"><button class="go" data-chk="1">Kiểm tra</button>';
return h+'<div class="why" hidden></div></div>'}).join("")}
function qdef(){qload(Q.map(function(q){return {q:q[0],choices:q[1],a:q[2],why:q[3]}}),"Đề mẫu (6 câu).")}
function qfin(c,ok,txt){c.dataset.done=1;qan++;if(ok)qsc++;var w=c.querySelector(".why");w.hidden=false;w.textContent=(ok?"Đúng. ":"Chưa đúng. ")+(txt||"");
$("#score").textContent=qan==QS.length?"Kết quả: "+qsc+" / "+QS.length+(qsc==QS.length?". Tuyệt vời!":". Xem lại phần ngữ pháp rồi làm lại nhé."):"Đã trả lời "+qan+" / "+QS.length}
$("#qs").onclick=function(e){var c=e.target.closest(".q");if(!c||c.dataset.done)return;var q=QS[c.dataset.i],b=e.target.closest(".opt");
if(b&&q.choices){var j=+b.dataset.j,a=+q.a;c.querySelectorAll(".opt").forEach(function(o,k){if(k==a)o.classList.add("ok")});if(j!=a)b.classList.add("no");qfin(c,j==a,q.why);return}
if(e.target.closest("[data-chk]")){var i=c.querySelector("input"),x=nj(i.value);if(!x)return;var acc=[].concat(q.a),ok=acc.some(function(s){return nj(s)==x});i.disabled=true;qfin(c,ok,(ok?"":"Đáp án: "+acc[0]+". ")+(q.why||""))}};
$("#qs").onkeydown=function(e){if(e.key=="Enter"&&!e.isComposing&&e.target.tagName=="INPUT"){var b=e.target.closest(".q").querySelector("[data-chk]");if(b)b.click()}};
function qparse(t){var a=t.indexOf("["),b=t.lastIndexOf("]");if(a<0||b<a)throw 0;var l=JSON.parse(t.slice(a,b+1));
l=l.filter(function(q){return q&&typeof q.q=="string"&&q.a!==undefined&&(!q.choices||(Array.isArray(q.choices)&&q.choices.length>1&&+q.a>=0&&+q.a<q.choices.length))});if(!l.length)throw 0;return l}
function qprompt(){var ty=$("#qt").value,n=$("#qn").value,sc=$("#qsc").value;
var T={mc:["trắc nghiệm 4 đáp án, mỗi câu đúng một đáp án",'{"q":"câu hỏi (chỗ trống ghi là ( ))","choices":["..","..","..",".."],"a":<số thứ tự đáp án đúng, bắt đầu từ 0>,"why":"giải thích ngắn bằng tiếng Việt"}'],
fill:["điền vào chỗ trống (người học gõ đáp án)",'{"q":"câu tiếng Nhật có một chỗ trống ( ), kèm gợi ý nghĩa tiếng Việt","a":["đáp án chính","các cách viết khác cũng đúng (kana/kanji)"],"why":"giải thích ngắn bằng tiếng Việt"}'],
tr:["dịch câu tiếng Việt sang tiếng Nhật (người học gõ đáp án)",'{"q":"câu tiếng Việt cần dịch","a":["bản dịch chính","các cách dịch/viết khác cũng đúng"],"why":"giải thích ngắn bằng tiếng Việt"}']}[ty];
var g=[].map.call(document.querySelectorAll("#gram .card"),function(c){return "- "+c.querySelector("h3").textContent+": "+c.querySelector(".fm").textContent.replace(/\s+/g," ").trim()}).join("\n");
var v=V.map(function(w){return w[1]+(w[2]?"（"+w[2]+"）":"")+" = "+w[3]}).join("\n");
var body=(sc!="v"?"NGỮ PHÁP:\n"+g+"\n\n":"")+(sc!="g"?"TỪ VỰNG:\n"+v:"");
return "Bạn là giáo viên tiếng Nhật (Minna no Nihongo sơ cấp, "+$("h1").textContent+"). Hãy soạn "+n+" câu "+T[0]+", chỉ dựa trên nội dung dưới đây, câu tiếng Nhật tự nhiên, độ khó sơ cấp. Chỉ trả về MỘT mảng JSON thuần, không markdown, không văn bản nào ngoài JSON. Mỗi phần tử có dạng: "+T[1]+"\n\n"+body.trim()}
var PL={chatgpt:["https://chatgpt.com/?q=","https://chatgpt.com/"],claude:["https://claude.ai/new?q=","https://claude.ai/new"],perplexity:["https://www.perplexity.ai/search?q=","https://www.perplexity.ai/"],gemini:[null,"https://gemini.google.com/app"]};
$("#qpl").onclick=function(e){var k=e.target.dataset.p;if(!k)return;var p=qprompt(),m=$("#qmsg");$("#qpr").value=p;
var auto=false;if(k!="copy"){var pre=PL[k][0],full=pre?pre+encodeURIComponent(p):"",url=full&&full.length<7500?full:PL[k][1];auto=url==full&&!!full;window.open(url,"_blank","noopener")}
var done=function(){m.textContent=auto?"Đã mở AI với prompt điền sẵn. Prompt cũng đã được sao chép; nếu ô chat đang trống, hãy dán vào.":k=="copy"?"Đã sao chép prompt. Dán vào ô chat của AI rồi gửi.":"Đã mở AI và sao chép prompt. Dán vào ô chat rồi gửi."};
var fail=function(){$("#qpd").open=true;m.textContent="Không sao chép tự động được. Hãy copy prompt trong mục “Xem prompt”."};
try{navigator.clipboard.writeText(p).then(done,fail)}catch(x){fail()}};
$("#qgo").onclick=function(){var er=$("#qerr");try{var l=qparse($("#qin").value);er.hidden=true;qload(l,"Đề từ AI ("+l.length+" câu).");$("#qs").scrollIntoView()}catch(x){er.hidden=false;er.textContent="Không đọc được đề. Hãy nhờ AI “chỉ trả về mảng JSON thuần” rồi dán lại."}};
$("#qdef").onclick=function(){$("#qerr").hidden=true;qdef()};
/* Chuyển tab và ghi id tab vào #hash của URL, để tải lại trang vẫn ở đúng tab (replaceState: không làm đầy lịch sử, không cuộn trang) */
function showTab(t,keepScroll){var btn=[].filter.call(document.querySelectorAll("nav button"),function(b){return b.dataset.t==t})[0];if(!btn)return false;
document.querySelectorAll("nav button").forEach(function(b){b.setAttribute("aria-selected",b.dataset.t==t)});
document.querySelectorAll("main section").forEach(function(s){s.hidden=s.id!=t});
if(!keepScroll)window.scrollTo(0,0);
try{history.replaceState(null,"",location.pathname+location.search+"#"+t)}catch(e){}if(window.updLessonNav)window.updLessonNav();return true}
function tabFromHash(){var h="";try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}if(h&&!showTab(h,true)){try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}}
document.querySelector("nav").onclick=function(e){var b=e.target.closest("button[data-t]");if(b)showTab(b.dataset.t)};
window.addEventListener("hashchange",tabFromHash);
var FB={};try{FB=JSON.parse(localStorage.getItem("mnn"+LESSON.n+"fc")||"{}")}catch(e){}
function fsave(){try{localStorage.setItem("mnn"+LESSON.n+"fc",JSON.stringify(FB))}catch(e){}}
var F={q:[],set:[],m:"idle",flip:0,wr:{},first:0,res:null,hint:0,val:""},fcTm=0;
function nz(s){return s.replace(/[\s\u3000〜~]/g,"").replace(/\[[^\]]*\]/g,"")}
function say(t){try{var u=new SpeechSynthesisUtterance(t.replace(/\[[^\]]*\]/g,""));u.lang="ja-JP";speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
document.addEventListener("click",function(e){var sp=e.target.closest&&e.target.closest("[data-say]");if(sp)say(sp.dataset.say)});
document.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&!e.isComposing){var sp=e.target.closest&&e.target.closest("[data-say]");if(sp&&sp.tagName!=="BUTTON"){e.preventDefault();say(sp.dataset.say)}}});
function shuf(a){return a.sort(function(){return Math.random()-.5})}
function fcClearTimer(){if(fcTm){clearTimeout(fcTm);fcTm=0}}
function fcNext(){fcClearTimer();if(F.m!="type"||!F.res)return;if(F.res.ok)F.q.shift();else F.q.push(F.q.shift());F.res=null;F.hint=0;F.val="";if(!F.q.length)F.m="done";fcv()}
function fcScheduleNext(){fcClearTimer();fcTm=setTimeout(function(){fcTm=0;if(F.m=="type"&&F.res&&F.res.ok)fcNext()},1000)}
function fcKey(e){if($("#fc").hidden||F.m!="type"||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
if(!F.res){if(e.key=="Enter"&&e.target&&e.target.id=="fci"){var b=$("#fcv [data-a=chk]");if(b)b.click()}return}
var tag=e.target&&e.target.tagName;if(tag=="INPUT"||tag=="TEXTAREA"||tag=="SELECT")return;
if(!F.res.ok&&e.key=="ArrowRight"){e.preventDefault();fcNext()}}
function fcInit(){var h='<option value="all">Tất cả từ</option><option value="todo">Từ chưa đánh dấu thuộc</option>';for(var k in G)h+='<option value="'+k+'">'+G[k][0]+'</option>';$("#fcg").innerHTML=h;fcStart()}
function fcPool(){var g=$("#fcg").value;return V.filter(function(v){return g=="all"||(g=="todo"?!st[v[1]]:v[0]==g)})}
function fcStart(){fcClearTimer();var p=fcPool();
if(!p.length){F.m="idle";$("#fcv").innerHTML='<div class="card note">Không có từ nào trong bộ này.</div>';fcBtn();return}
p=shuf(p).sort(function(a,b){return (FB[a[1]]||0)-(FB[b[1]]||0)});
F.set=p.slice();F.q=p.slice();F.m="card";F.flip=0;F.wr={};F.first=0;F.res=null;F.hint=0;F.val="";fcv()}
function fcBtn(){$("#fcn").textContent=(F.m=="type"||F.m=="done")?"Flashcard":"Test"}
function fcTest(){fcClearTimer();var p=fcPool();if(!p.length){F.m="idle";$("#fcv").innerHTML='<div class="card note">Không có từ nào trong bộ này.</div>';fcBtn();return}
F.set=p.slice();F.q=shuf(p.slice());F.m="type";F.wr={};F.first=0;F.res=null;F.hint=0;F.val="";fcv()}
function fcv(){var v=F.q[0],h="",r=F.res;
if(F.m=="idle")h='<div class="card note">Chọn bộ từ để bắt đầu.</div>';
else if(F.m=="card")h='<p class="note">Thẻ còn lại: '+F.q.length+'</p><div class="card fcc" data-a="flip"><div class="big jp" data-rd="'+v[1]+'">'+(v[2]||v[1])+'</div>'+(F.flip?'<div class="jp" style="font-size:1.3rem">'+v[1]+'</div><div>'+v[3]+' '+trh(v[1])+'</div>'+vxh(v[1]):'<div class="note">Bấm vào thẻ để lật</div>')+'</div><div class="row"><button class="go alt" data-a="say">🔊 Nghe</button>'+(F.flip?'<button class="go alt" data-a="again">Chưa nhớ</button><button class="go" data-a="know">Đã nhớ</button>':'')+'</div>';
else if(F.m=="ready")h='<div class="card fcc"><div class="big">Xong vòng thẻ</div><div class="note">Giờ gõ lại '+F.set.length+' từ vừa học dựa trên nghĩa.</div><div class="row"><button class="go" data-a="typ">Bắt đầu gõ lại</button></div></div>';
else if(F.m=="type")h='<p class="note">Còn lại: '+F.q.length+' từ</p><div class="card"><h3>'+v[3]+'</h3><span class="tag" style="--h:'+G[v[0]][1]+'">'+G[v[0]][0]+'</span><input class="ti jp" id="fci" lang="ja" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ từ tiếng Nhật (kana hoặc kanji)"'+(r?' disabled':'')+'>'+(F.hint&&!r?'<p class="note">Gợi ý: bắt đầu bằng 「'+v[1].charAt(0)+'」, '+nz(v[1]).length+' chữ kana</p>':'')+(r?'<p class="msg '+(r.ok?'ok':'no')+'">'+(r.ok?'Chính xác!':'Chưa đúng. Đáp án: <span class="jp">'+(v[2]?v[2]+'（'+v[1]+'）':v[1])+'</span>')+'</p>':'')+'<div class="row">'+(r?'<button class="go" data-a="next"'+(r.ok?'':' title="Nhấn phím mũi tên phải (➡) để tiếp tục"')+'>'+(r.ok?'Tiếp tục':'Tiếp tục ➡')+'</button>':'<button class="go alt" data-a="hint">Gợi ý</button><button class="go" data-a="chk">Kiểm tra</button>')+'</div></div>';
else{var bad=F.set.filter(function(w){return F.wr[w[1]]}).map(function(w){return w[2]||w[1]}).join("、");h='<div class="card fcc"><div class="big">'+F.first+' / '+F.set.length+'</div><div class="note">từ gõ đúng ngay lần đầu</div>'+(bad?'<div class="jp">Cần ôn lại: '+bad+'</div>':'')+'<div class="row"><button class="go" data-a="new">Học lại thẻ</button></div></div>'}
$("#fcv").innerHTML=h;fcBtn();
if(F.m=="type"){var i=$("#fci");if(i){i.value=F.val||"";if(!r&&!$("#fc").hidden)i.focus()}}}
$("#fcn").onclick=function(){if(F.m=="type"||F.m=="done")fcStart();else fcTest()};$("#fcg").onchange=fcStart;
$("#fcv").onclick=function(e){var b=e.target.closest("[data-a]");if(!b)return;var a=b.dataset.a,v=F.q[0],k=v&&v[1];
if(a=="flip")F.flip=1;
else if(a=="say"){say(v[1]);return}
else if(a=="know"||a=="again"){FB[k]=a=="know"?Math.min((FB[k]||0)+1,3):0;fsave();F.q.shift();if(a=="again")F.q.push(v);F.flip=0;if(!F.q.length)F.m="ready"}
else if(a=="typ"){fcClearTimer();F.q=shuf(F.set.slice());F.m="type";F.wr={};F.first=0;F.res=null;F.hint=0;F.val=""}
else if(a=="hint"){F.hint=1;F.val=$("#fci").value}
else if(a=="chk"){var raw=$("#fci").value,x=nz(raw);if(!x)return;F.val=raw;var ok=x==nz(v[1])||(v[2]&&x==nz(v[2]));F.res={ok:!!ok};
if(!ok){F.wr[k]=1;FB[k]=0}else if(!F.wr[k]){F.first++;FB[k]=Math.min((FB[k]||0)+1,3)}fsave();fcv();if(ok)fcScheduleNext();return}
else if(a=="next"){fcNext();return}
else if(a=="new"){fcStart();return}
fcv()};
document.addEventListener("keydown",fcKey);
var kc=KT[0][0],seg=[],L=0,au=$("#au");
function fur(s){return s.replace(/\{([^|}]+)\|([^}]+)\}/g,"<ruby>$1<rt>$2</rt></ruby>")}
function kr(k){kc=k;seg=SG[k]||[];L=0;au.src=AU[k];au.playbackRate=+$("#ksp").value;
$("#kt").innerHTML=KT.map(function(t){return '<button class="chip" aria-pressed="'+(t[0]==k)+'" data-k="'+t[0]+'">'+t[1]+'</button>'}).join("");
$("#ks").innerHTML='<h3 class="jp" style="margin:0 0 6px">'+KS[k].t+'</h3>'+KS[k].l.map(function(l){return '<div class="ex"><b class="sp jp">'+l[0]+'</b><div class="jp jl">'+fur(l[1])+'</div><span class="vl">'+l[2]+'</span></div>'}).join("");
$("#kinfo").textContent=seg.length?"Có "+seg.length+" đoạn nghe trong bài này.":"Chưa có mốc cắt câu cho phần này."}
function ksi(t){for(var i=seg.length-1;i>=0;i--)if(t>=seg[i][0]-.05)return i;return 0}
function kgo(i){if(!seg.length)return;i=Math.max(0,Math.min(seg.length-1,i));L=i;au.currentTime=seg[i][0];au.play();$("#kinfo").textContent="Đoạn "+(i+1)+" / "+seg.length}
function kpress(id,v){var b=$(id);b.setAttribute("aria-pressed",v)}
$("#kt").onclick=function(e){var k=e.target.dataset.k;if(k)kr(k)};
$("#ksp").onchange=function(){au.playbackRate=+this.value};
$("#kp").onclick=function(){if(!seg.length)return;var i=ksi(au.currentTime);kgo(au.currentTime-seg[i][0]>.7?i:i-1)};
$("#kn").onclick=function(){kgo(ksi(au.currentTime)+1)};
$("#kl").onclick=function(){var on=this.getAttribute("aria-pressed")!="true";kpress("#kl",on);if(on){L=ksi(au.currentTime);kpress("#ka",false);au.loop=false}};
$("#ka").onclick=function(){var on=this.getAttribute("aria-pressed")!="true";kpress("#ka",on);au.loop=on;if(on)kpress("#kl",false)};
au.ontimeupdate=function(){if($("#kl").getAttribute("aria-pressed")=="true"&&seg[L]&&au.currentTime>seg[L][1]){au.currentTime=seg[L][0]}};
$("#kf").onchange=function(){$("#ks").classList.toggle("nofur",!this.checked)};
$("#kj").onchange=function(){$("#ks").classList.toggle("hj",this.checked)};
$("#kv").onchange=function(){$("#ks").classList.toggle("hv",this.checked)};
$("#ks").onclick=function(e){var x=e.target.closest(".ex");if(x)x.classList.toggle("rv")};

fcInit();
kr(KT[0][0]);
chips();rows();qdef();gramInit();mondaiInit();kotobaInit();fabInit();syncNavH();tabFromHash();lessonNav();

save();try{localStorage.setItem("mnnlast",LESSON.n)}catch(e){}

/* ---- Ẩn bớt / xem thêm cho các card ngữ pháp ---- */
function gramInit(){var g=document.getElementById("gram");if(!g)return;var cards=[].slice.call(g.querySelectorAll(".card"));if(!cards.length)return;
var sub=g.querySelector(".sub"),all=document.createElement("button");
all.className="tbtn";all.type="button";all.id="gfold";
var ico='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function syncAll(){var any=cards.some(function(c){return !c.classList.contains("fold")});all.textContent=any?"Ẩn tất cả":"Xem tất cả"}
function setCard(c,fold){c.classList.toggle("fold",fold);var b=c.querySelector(".gtog"),lbl=fold?"Xem thêm":"Ẩn bớt";if(b){b.setAttribute("aria-expanded",!fold);b.setAttribute("aria-label",lbl);b.title=lbl}}
cards.forEach(function(c){var h=c.querySelector("h3");if(!h)return;var hd=document.createElement("div");hd.className="ghead";
var b=document.createElement("button");b.className="gtog";b.type="button";b.innerHTML=ico;b.setAttribute("aria-expanded","true");b.setAttribute("aria-label","Ẩn bớt");b.title="Ẩn bớt";
c.insertBefore(hd,h);hd.appendChild(h);hd.appendChild(b);
hd.onclick=function(e){if(e.target.closest("a"))return;setCard(c,!c.classList.contains("fold"));syncAll()}});
if(sub){var row=document.createElement("div");row.className="tools gbar";sub.parentNode.insertBefore(row,sub);row.appendChild(sub);row.appendChild(all)}
else g.insertBefore(all,cards[0]);
all.onclick=function(){var fold=cards.some(function(c){return !c.classList.contains("fold")});cards.forEach(function(c){setCard(c,fold)});syncAll()};
syncAll()}

/* ---- Mondai theo giáo trình (data/mondai.json) ---- */
function mondaiInit(){var M=window.MONDAI,s=document.getElementById("md");if(!s||!M)return;var tot=0,okc=0,dn=0;
M.sections.forEach(function(x){(x.questions||[]).forEach(function(q){if(!q.open)tot++})});
var h='<h2 class="jp">'+esc(M.title||"問題")+'</h2>'+(M.sub?'<p class="sub">'+esc(M.sub)+'</p>':'')+'<p class="sub" id="mdscore" role="status"></p>';
M.sections.forEach(function(x,si){h+='<div class="card"><h3 class="jp">'+esc(x.title)+'</h3>'+(x.instruction?'<p class="note mdi">'+fur(esc(x.instruction))+'</p>':'')
+(x.passage?'<div class="mpass jp">'+fur(esc(x.passage))+'</div>':'')
+(x.audio?'<audio controls preload="none" src="'+esc(x.audio)+'" style="width:100%"></audio>':'')
+(x.questions||[]).map(function(q,i){var b='<div class="mq" data-s="'+si+'" data-i="'+i+'"><div class="jp">'+(i+1)+'. '+fur(esc(q.q))+'</div>';
if(q.choices)b+=q.choices.map(function(o,j){return '<button class="opt jp" data-j="'+j+'">'+fur(esc(o))+'</button>'}).join("");
else if(q.open)b+='<input class="ti jp" lang="ja" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Viết câu trả lời của bạn (không chấm điểm)"><button class="go alt" data-show="1">'+(q.sample?"Xem đáp án mẫu":"Xong")+'</button>';
else b+='<input class="ti jp" lang="ja" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ đáp án"><button class="go" data-chk="1">Kiểm tra</button>';
return b+'<div class="why" hidden></div></div>'}).join("")
+(x.script&&x.script.length?'<details class="mscript"><summary class="note">Lời thoại (tapescript)</summary>'+x.script.map(function(l){return '<div class="ex"><b class="sp jp">'+esc(l.who||"")+'</b><div class="jp">'+fur(esc(l.jp))+'</div>'+(l.vi?'<span>'+esc(l.vi)+'</span>':'')+'</div>'}).join("")+'</details>':'')+'</div>'});
s.innerHTML=h;
function sc(){$("#mdscore").textContent=tot?(dn==tot?"Kết quả: "+okc+" / "+tot:"Đã trả lời "+dn+" / "+tot):""}sc();
function fin(c,ok,t){c.dataset.done=1;dn++;if(ok)okc++;var w=c.querySelector(".why");w.hidden=false;w.textContent=(ok?"Đúng. ":"Chưa đúng. ")+(t||"");sc()}
s.onclick=function(e){var c=e.target.closest(".mq");if(!c||c.dataset.done)return;var q=M.sections[c.dataset.s].questions[c.dataset.i],b=e.target.closest(".opt");
if(e.target.closest("[data-show]")){c.dataset.done=1;var w=c.querySelector(".why");w.hidden=false;w.innerHTML=fur(esc((q.sample?"Đáp án mẫu: "+q.sample+" ":"")+(q.why||"")));return}
if(b&&q.choices){var j=+b.dataset.j,a=+q.answer;c.querySelectorAll(".opt").forEach(function(o,k){if(k==a)o.classList.add("ok")});if(j!=a)b.classList.add("no");fin(c,j==a,q.why);return}
if(e.target.closest("[data-chk]")){var i=c.querySelector("input"),v=nj(i.value);if(!v)return;var acc=[].concat(q.answer),ok=acc.some(function(t){return nj(t)==v});i.disabled=true;fin(c,ok,(ok?"":"Đáp án: "+acc[0]+". ")+(q.why||""))}};
s.onkeydown=function(e){if(e.key=="Enter"&&!e.isComposing&&e.target.tagName=="INPUT"){var b=e.target.closest(".mq").querySelector("[data-chk]");if(b)b.click()}}}

/* ---- Nút nghe toàn bộ từ vựng (audio/kotoba.mp3): hiện khi lesson.json có "kotoba". Bật/gỡ hàng loạt bằng tools/add-kotoba.js ---- */
function kotobaInit(){var f=LESSON.kotoba,s=document.querySelector("#vocab .sub");if(!f||!s)return;
s.insertAdjacentHTML("afterend",'<div class="card kp"><button class="go" id="kotb" type="button">▶ Từ vựng</button><input type="range" id="kotr" min="0" max="1000" value="0" step="1" aria-label="Tua" disabled><span class="note kt" id="kott">0:00</span><select id="kots" aria-label="Tốc độ"><option value="0.75">0.75x</option><option value="0.9">0.9x</option><option value="1" selected>1x</option><option value="1.15">1.15x</option></select><audio id="kota" preload="metadata" src="'+esc(f)+'"></audio><p class="note" id="kotm" style="flex-basis:100%;margin:0" hidden></p></div>');
var a=$("#kota"),b=$("#kotb"),r=$("#kotr"),t=$("#kott"),m=$("#kotm");
function tf(x){if(!isFinite(x))return "0:00";x=Math.floor(x);return Math.floor(x/60)+":"+("0"+x%60).slice(-2)}
function ui(){b.textContent=a.paused?"▶ Từ vựng":"⏸ Tạm dừng"}
a.onloadedmetadata=function(){r.disabled=false;a.playbackRate=+$("#kots").value;t.textContent="0:00 / "+tf(a.duration)};
a.ontimeupdate=function(){if(a.duration)r.value=Math.round(a.currentTime/a.duration*1000);t.textContent=tf(a.currentTime)+" / "+tf(a.duration)};
a.onplay=a.onpause=a.onended=ui;
a.onerror=function(){b.disabled=true;r.disabled=true;m.hidden=false;m.textContent="Không tải được "+f+". Hãy kiểm tra file đã nằm trong thư mục audio của bài và đã được commit."};
b.onclick=function(){if(a.paused){var p=a.play();if(p&&p.catch)p.catch(function(){})}else a.pause()};
r.oninput=function(){if(a.duration)a.currentTime=r.value/1000*a.duration};
$("#kots").onchange=function(){a.playbackRate=+this.value}}
/* Một âm thanh phát thì các âm thanh khác (shadowing, mondai, từ vựng) tự tạm dừng */
document.addEventListener("play",function(e){document.querySelectorAll("audio").forEach(function(x){if(x!==e.target)x.pause()})},true);

/* Đo chiều cao thanh tab để card phát mp3 (tab Hội thoại & Shadowing) dính ngay dưới thanh tab khi cuộn */
function syncNavH(){var n=document.querySelector("nav");if(!n)return;
function set(){document.documentElement.style.setProperty("--navh",n.offsetHeight+"px")}
set();window.addEventListener("resize",set);window.addEventListener("load",set);
if(window.ResizeObserver)new ResizeObserver(set).observe(n)}

/* ---- Chuyển bài: Bài trước / Bài sau / nhập số bài. Chỉ đổi số bài trong đường dẫn, giữ nguyên tab (#hash) và phần còn lại ---- */
function lessonNav(){var box=document.getElementById("lnav");if(!box)return;var cur=+LESSON.n,total=+LESSON.total||50,list=null;
function hrefFor(m){var p=location.pathname,re=/\/bai-\d+(?=\/|$)/,q=re.test(p)?p.replace(re,"/bai-"+m):new URL("../bai-"+m+"/",document.baseURI).pathname;return q+location.search+location.hash}
function ttl(m){var L=window.LESSONS;return "Bài "+m+(L&&L[m]?": "+L[m]:"")}
function step(dir){if(list){var c=list.filter(function(x){return dir<0?x<cur:x>cur});return c.length?(dir<0?c[c.length-1]:c[0]):0}var m=cur+dir;return m>=1&&m<=total?m:0}
function draw(){var pr=step(-1),nx=step(1),old=document.getElementById("lin"),v=old?old.value:"";
function lk(m,id,txt){return m?'<a class="llk" id="'+id+'" data-n="'+m+'" href="'+hrefFor(m)+'" title="'+esc(ttl(m))+'">'+txt.replace("#",m)+'</a>':'<span class="llk off" aria-disabled="true">'+txt.replace("#",id=="lprev"?"trước":"sau")+'</span>'}
box.innerHTML=lk(pr,"lprev","‹ Bài #")+'<input id="lin" type="number" inputmode="numeric" enterkeyhint="go" min="1" max="'+total+'" placeholder="Đến bài…" title="Nhập số bài rồi nhấn Enter" aria-label="Số bài muốn mở">'+lk(nx,"lnext","Bài # ›")+'<span class="note" id="lmsg" role="status"></span>';
document.getElementById("lin").value=v;
document.getElementById("lin").onkeydown=function(e){if(e.key=="Enter"&&!e.isComposing)go()}}
function go(){var m=parseInt(document.getElementById("lin").value,10),msg=document.getElementById("lmsg");
if(!(m>=1)){msg.textContent="Nhập số bài, ví dụ "+(step(1)||step(-1)||cur)+".";return}
if(m===cur){msg.textContent="Bạn đang ở bài "+cur+".";return}
if(list?list.indexOf(m)<0:m>total){msg.textContent="Chưa có bài "+m+(list&&list.length?" (hiện có bài "+list[0]+" đến "+list[list.length-1]+").":".");return}
location.assign(hrefFor(m))}
window.updLessonNav=function(){["lprev","lnext"].forEach(function(id){var a=document.getElementById(id);if(a)a.href=hrefFor(a.dataset.n)})};
draw();
var sc=document.createElement("script");sc.src="../lessons.js";   /* danh sách bài đang có (cùng file trang "Tất cả bài" dùng) */
sc.onload=function(){var L=window.LESSONS;if(L&&typeof L==="object"){list=Object.keys(L).map(Number).filter(function(x){return x>=1}).sort(function(a,b){return a-b});draw()}};
document.body.appendChild(sc)}

/* ---- Floating Action Button: tài liệu N5 & N4 (kiểm tra bản cục bộ ../n5-docs, ../n4-docs, không khả dụng thì dùng Google Drive) ---- */
function fabInit(){var docs={
n5:[
["N5 - Từ vựng & Ngữ pháp","../n5-docs/Minna%20no%20Nihongo%201_%20T%E1%BB%AB%20v%E1%BB%B1ng%20v%C3%A0%20gi%E1%BA%A3i%20th%C3%ADch%20ng%E1%BB%AF%20ph%C3%A1p.pdf","https://drive.google.com/file/d/1TbnXOFV6etFzjhIY_jJlhmsiuhcT6z-s/view?usp=drive_link"],
["N5 - Honsatsu","../n5-docs/Minna%20no%20Nihongo%201%20(Gi%C3%A1o%20tr%C3%ACnh%20Honsatsu).pdf","https://drive.google.com/file/d/1fGeST6ESviAVC01PD6G9GzpZxureUHc-/view?usp=drive_link"],
["N5 - Kanji","../n5-docs/Gi%C3%A1o%20tr%C3%ACnh%20Kanji%20Master%20N5.pdf","https://drive.google.com/file/d/1A6byD-DieMoQs1fQgfID1TF03xnywSfL/view?usp=drive_link"],
["N5 - SBT","../n5-docs/Minna%20no%20Nihongo%201_S%C3%A1ch%20b%C3%A0i%20t%E1%BA%ADp%20Hyojunmondaishu.pdf","https://drive.google.com/file/d/1hiVWfBEfxXw6KVOQOjcV5xRCDQTk1vHD/view?usp=drive_link"]
],
n4:[
["N4 - Từ vựng & Ngữ pháp","../n4-docs/T%E1%BB%AB%20v%E1%BB%B1ng%20v%C3%A0%20ng%E1%BB%AF%20ph%C3%A1p.pdf","https://drive.google.com/file/d/1UIY97IqRzxvF9tm1CM-Z0Zj4Kx33B0U_/view?usp=drive_link"],
["N4 - Honsatsu","../n4-docs/Honsatsu.pdf","https://drive.google.com/file/d/1P1wwJ7oSGeC1bS1bLcwHAXj8hL3NKc9p/view?usp=drive_link"],
["N4 - Kanji","../n4-docs/Kanji%20Master%20N4.pdf","https://drive.google.com/file/d/12L2NN8Rmu2UCB8T416Kfe7flkW6FFTFH/view?usp=drive_link"],
["N4 - SBT","../n4-docs/Hyoujun%20Mondaishu.pdf","https://drive.google.com/file/d/1CnLj2Y-53bHesxtzpedIN7acTS5WqavR/view?usp=drive_link"],
["N4 - Topic","../n4-docs/%C4%90%E1%BB%8Dc%20hi%E1%BB%83u%20Topic.pdf","https://drive.google.com/file/d/1eFpheqz7CGOhN4sMSL3qjDkRA4UQo0-J/view?usp=drive_link"]
]};
var lv=+LESSON.n<=25?"n5":"n4",wrap=document.createElement("div");wrap.className="fab";
var menu=document.createElement("div");menu.className="fab-menu";menu.id="fabm";menu.setAttribute("role","menu");menu.hidden=true;
var tabs='<div class="fab-tabs" role="tablist"><button class="fab-tab" type="button" role="tab" data-l="n5" aria-selected="'+(lv==="n5")+'">N5</button><button class="fab-tab" type="button" role="tab" data-l="n4" aria-selected="'+(lv==="n4")+'">N4</button></div>';
var lists=["n5","n4"].map(function(k){return '<div class="fab-list" data-l="'+k+'"'+(k!==lv?' hidden':'')+'>'+docs[k].map(function(d){return '<a class="fab-link" role="menuitem" data-loc="'+esc(d[1])+'" href="'+esc(d[2])+'" target="_blank" rel="noopener" title="Mở trên Google Drive">'+esc(d[0])+'</a>'}).join("")+'</div>'}).join("");
menu.innerHTML=tabs+lists;
var links=[].slice.call(menu.querySelectorAll("a.fab-link"));
if(typeof fetch==="function"&&location.protocol!=="file:")links.forEach(function(a){var loc=a.getAttribute("data-loc");fetch(loc,{method:"HEAD",cache:"no-store"}).then(function(r){var ct=r.headers&&r.headers.get("content-type")||"";if(r.ok&&!/html/i.test(ct)){a.href=loc;a.title="Mở file trên máy"}}).catch(function(){})});
var btn=document.createElement("button");btn.className="fab-btn";btn.type="button";btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls","fabm");btn.setAttribute("aria-label","Tài liệu N5 / N4");btn.title="Tài liệu N5 / N4";
btn.innerHTML='<span class="fab-ic">'+lv.toUpperCase()+'</span><span class="fab-x" aria-hidden="true">✕</span>';
function setLv(k){lv=k;[].slice.call(menu.querySelectorAll(".fab-tab")).forEach(function(t){t.setAttribute("aria-selected",t.dataset.l===k)});[].slice.call(menu.querySelectorAll(".fab-list")).forEach(function(l){l.hidden=l.dataset.l!==k});btn.querySelector(".fab-ic").textContent=k.toUpperCase()}
function open(v){menu.hidden=!v;btn.setAttribute("aria-expanded",v);wrap.classList.toggle("open",v)}
btn.onclick=function(e){e.stopPropagation();open(menu.hidden)};
menu.onclick=function(e){var t=e.target.closest(".fab-tab");if(t){e.stopPropagation();setLv(t.dataset.l);return}if(e.target.closest("a"))setTimeout(function(){open(false)},0)};
document.addEventListener("click",function(e){if(!menu.hidden&&!wrap.contains(e.target))open(false)});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!menu.hidden){open(false);btn.focus()}});
wrap.appendChild(menu);wrap.appendChild(btn);document.body.appendChild(wrap)}

