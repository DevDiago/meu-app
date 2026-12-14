var P=[];
var RAMO="servico";
var PRECO={base:1990,final:1990,pct:0};
function fmtR(c){return "R$ "+(Number(c)/100).toFixed(2).replace(".",",")}
function fillPreco(){[].forEach.call(document.querySelectorAll(".pb"),function(e){e.textContent=fmtR(PRECO.base)});
[].forEach.call(document.querySelectorAll(".pf"),function(e){e.textContent=fmtR(PRECO.final)});
var d=document.getElementById("pdesc");if(d){d.hidden=!PRECO.pct;d.textContent=PRECO.pct?"Com seu cupom de "+PRECO.pct+"% de desconto (de "+fmtR(PRECO.base)+")":""}}
async function loadPreco(){if(!sb)return;try{var b=await sb.rpc("preco_base");if(!b.error&&Number.isInteger(b.data))PRECO={base:b.data,final:b.data,pct:0};
if(AUTH.user){var m=await sb.rpc("meu_preco");if(!m.error&&m.data)PRECO={base:m.data.base,final:m.data.final,pct:m.data.desconto_pct||0}}}catch(x){console.error(x)}fillPreco()}
var CATS_P=["Roupas e acessórios","Alimentos e bebidas","Artesanato","Beleza e cosméticos","Decoração e casa","Eletrônicos","Papelaria e presentes","Pet","Outros"];
var HUE_P={"Roupas e acessórios":330,"Alimentos e bebidas":28,"Artesanato":20,"Beleza e cosméticos":310,"Decoração e casa":270,"Eletrônicos":210,"Papelaria e presentes":350,"Pet":25,"Outros":200};
var ICN_P={"Roupas e acessórios":"👕","Alimentos e bebidas":"🍰","Artesanato":"🧶","Beleza e cosméticos":"💄","Decoração e casa":"🏺","Eletrônicos":"🔋","Papelaria e presentes":"🎁","Pet":"🐾","Outros":"➕"};
function catsNow(){return RAMO==="produto"?CATS_P:CATS}
function hueNow(){return RAMO==="produto"?HUE_P:HUE}
function U(s){return 'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">'+s+'</svg>')}
var CATS=["Eletricista","Encanador","Pedreiro","Pintor","Marceneiro","Vidraceiro","Serralheiro","Chaveiro","Ar-condicionado","Eletrodomésticos","Assistência de celular","Informática","Câmeras e alarmes","Marido de aluguel","Montador de móveis","Diarista","Limpeza","Dedetização","Jardinagem","Piscineiro","Mecânico","Lava-rápido","Mudanças","Beleza","Barbearia","Manicure","Massagista","Personal trainer","Pet","Babá","Cuidador de idosos","Cozinheira","Festas e eventos","Fotógrafo","Costureira","Aulas particulares","Outros"];
var HUE={"Eletricista":45,"Encanador":205,"Pedreiro":18,"Pintor":5,"Marceneiro":28,"Vidraceiro":195,"Serralheiro":215,"Chaveiro":265,"Ar-condicionado":190,"Eletrodomésticos":235,"Assistência de celular":250,"Informática":225,"Câmeras e alarmes":275,"Marido de aluguel":15,"Montador de móveis":38,"Diarista":165,"Limpeza":160,"Dedetização":95,"Jardinagem":120,"Piscineiro":185,"Mecânico":210,"Lava-rápido":200,"Mudanças":35,"Beleza":330,"Barbearia":350,"Manicure":320,"Massagista":300,"Personal trainer":10,"Pet":25,"Babá":290,"Cuidador de idosos":170,"Cozinheira":22,"Festas e eventos":340,"Fotógrafo":240,"Costureira":310,"Aulas particulares":255,"Outros":200};
function fac(nome,h){var c='hsl('+h+',65%,48%)',s='';for(var i=0;i<8;i++)s+='<rect x="'+(40+i*40)+'" y="72" width="40" height="34" fill="'+(i%2?'#fff':c)+'"/>';
return U('<rect width="400" height="250" fill="hsl('+h+',45%,86%)"/><rect y="200" width="400" height="50" fill="#9aa0a6"/><rect x="40" y="48" width="320" height="152" fill="hsl('+h+',30%,96%)"/><rect x="40" y="48" width="320" height="24" fill="#1D2433"/><text x="200" y="66" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="15" fill="#FFC800">'+esc(nome.toUpperCase())+'</text>'+s+'<rect x="170" y="125" width="60" height="75" fill="'+c+'"/><circle cx="220" cy="165" r="3" fill="#fff"/><rect x="62" y="122" width="80" height="52" fill="hsl('+h+',40%,78%)" stroke="#fff" stroke-width="4"/><rect x="258" y="122" width="80" height="52" fill="hsl('+h+',40%,78%)" stroke="#fff" stroke-width="4"/>')}
var S={q:"",cat:"Todos",city:"Todas",min:0,sort:"rating",on:false,fav:false},nid=100,newCover=null,MAXF=30,RES=[],CITIES=[],PAGE=20;
function $(i){return document.getElementById(i)}
function avg(p){return p.r.length?p.r.reduce(function(a,x){return a+x[0]},0)/p.r.length:0}
function fmt(n){return n.toFixed(1).replace(".",",")}
function su(u){u=String(u||"");return /^(https:\/\/|data:image\/(svg\+xml|jpeg|png|webp)[;,])/.test(u)?esc(u):""}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function find(id){return P.filter(function(x){return x.id===id})[0]}
function cover(p,big){
var inner;
if(p.cover)inner='<img src="'+su(p.cover)+'" data-lb="c" alt="Fachada de '+esc(p.nome)+'">';
else{var h=(p.cat.length*47+p.cat.charCodeAt(0)*13)%360,c='hsl('+h+',65%,48%)',s='';
for(var i=0;i<8;i++)s+='<rect x="'+(40+i*30)+'" y="30" width="30" height="26" fill="'+(i%2?'#fff':c)+'"/>';
inner='<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><rect width="320" height="180" fill="hsl('+h+',40%,88%)"/><rect x="40" y="56" width="240" height="124" fill="hsl('+h+',30%,96%)"/>'+s+'<rect x="136" y="100" width="48" height="80" fill="'+c+'"/><rect x="60" y="80" width="56" height="50" fill="hsl('+h+',40%,80%)"/><rect x="204" y="80" width="56" height="50" fill="hsl('+h+',40%,80%)"/></svg>'}
var b=p.r.length?'★ '+fmt(avg(p)):'Novo';
return '<div class="cover">'+inner+'<span class="st'+(p.online?' on':'')+'">'+(p.online?'Online':'Offline')+'</span><span class="badge">'+b+'</span></div>'}
function rstars(p){if(!p.r.length)return '<span class="meta">Novo · sem avaliações ainda</span>';var a=avg(p),n=Math.round(a);return '<span class="stars">'+"★".repeat(n)+"☆".repeat(5-n)+'</span> <b>'+fmt(a)+'</b> <span class="meta">('+p.r.length+')</span>'}
function contacts(p){return '<div class="actions"><a class="btn wa" data-pid="'+p.id+'" data-k="wa" href="https://wa.me/55'+String(p.tel).replace(/\D/g,"")+'?text='+encodeURIComponent('Olá! Vi o anúncio de '+p.nome+' na Página Amarela e gostaria de saber mais sobre o '+(RAMO==="produto"?"produto":"serviço")+'.')+'" target="_blank" rel="noopener">'+'WhatsApp'+'</a><a class="btn" data-pid="'+p.id+'" data-k="tel" href="tel:+55'+String(p.tel).replace(/\D/g,"")+'">Ligar</a><a class="btn" data-pid="'+p.id+'" data-k="mail" href="mailto:'+esc(p.email)+'">E-mail</a></div>'}
function ic(c){return {"Todos":"✨","Eletricista":"⚡","Encanador":"🚰","Pedreiro":"🧱","Pintor":"🖌️","Marceneiro":"🪚","Vidraceiro":"🪟","Serralheiro":"🔩","Chaveiro":"🔑","Ar-condicionado":"❄️","Eletrodomésticos":"🔌","Assistência de celular":"📱","Informática":"💻","Câmeras e alarmes":"🛡️","Marido de aluguel":"🛠️","Montador de móveis":"🪑","Diarista":"🧽","Limpeza":"🧹","Dedetização":"🪲","Jardinagem":"🌿","Piscineiro":"🏊","Mecânico":"🚗","Lava-rápido":"🚿","Mudanças":"🚚","Beleza":"💇","Barbearia":"💈","Manicure":"💅","Massagista":"💆","Personal trainer":"🏋️","Pet":"🐶","Babá":"🧸","Cuidador de idosos":"🧓","Cozinheira":"🍳","Festas e eventos":"🎉","Fotógrafo":"📷","Costureira":"🧵","Aulas particulares":"🎓","Outros":"➕"}[c]||ICN_P[c]||"🛠️"}
var IMG_S={"Todos":"sparkles","Eletricista":"high-voltage","Encanador":"plunger","Pedreiro":"construction-worker","Pintor":"paintbrush","Marceneiro":"carpentry-saw","Vidraceiro":"window","Serralheiro":"nut-and-bolt","Chaveiro":"key","Ar-condicionado":"snowflake","Eletrodomésticos":"electric-plug","Assistência de celular":"mobile-phone","Informática":"laptop","Câmeras e alarmes":"video-camera","Marido de aluguel":"toolbox","Montador de móveis":"chair","Diarista":"sponge","Limpeza":"broom","Dedetização":"cockroach","Jardinagem":"potted-plant","Piscineiro":"person-swimming","Mecânico":"mechanic","Lava-rápido":"bubbles","Mudanças":"delivery-truck","Beleza":"lipstick","Barbearia":"barber-pole","Manicure":"nail-polish","Massagista":"person-getting-massage","Personal trainer":"person-lifting-weights","Pet":"dog-face","Babá":"teddy-bear","Cuidador de idosos":"old-woman","Cozinheira":"woman-cook","Festas e eventos":"party-popper","Fotógrafo":"camera-with-flash","Costureira":"thread","Aulas particulares":"graduation-cap","Outros":"plus"},IMG_P={"Roupas e acessórios":"t-shirt","Alimentos e bebidas":"shortcake","Artesanato":"yarn","Beleza e cosméticos":"lotion-bottle","Decoração e casa":"framed-picture","Eletrônicos":"battery","Papelaria e presentes":"wrapped-gift","Pet":"paw-prints"};
function icImg(c,cls){var f=(RAMO==="produto"&&IMG_P[c])||IMG_S[c]||IMG_P[c];return f?'<img class="'+(cls||"ci")+'" src="icons/cat/'+f+'.webp" alt="" width="128" height="128" loading="lazy" decoding="async">':ic(c)}
function chipArrows(){var c=$("chips"),l=$("chipL"),r=$("chipR");if(!c||!l||!r)return;l.hidden=c.scrollLeft<8;r.hidden=c.scrollLeft+c.clientWidth>=c.scrollWidth-8}
function setup(){
var cats=["Todos"].concat(catsNow().concat(P.filter(function(p){return !p.pend}).map(function(p){return p.cat})).filter(function(v,i,a){return a.indexOf(v)===i}));
$("chips").innerHTML=cats.map(function(c){return '<button class="chip" data-c="'+esc(c)+'" aria-pressed="'+(c===S.cat)+'"><i style="--h:'+(hueNow()[c]||45)+'">'+icImg(c)+'</i>'+esc(c)+'</button>'}).join("");
var ci=["Todas"].concat(CITIES.concat(S.city!=="Todas"?[S.city]:[]).filter(function(v,i,a){return a.indexOf(v)===i}));
chipArrows();$("city").innerHTML=ci.map(function(c){return '<option'+(c===S.city?' selected':'')+'>'+esc(c)+'</option>'}).join("");
var opts='<option value="" disabled selected>Escolha a categoria do '+(RAMO==="produto"?"produto":"serviço")+'</option>'+catsNow().map(function(c){return '<option>'+esc(c)+'</option>'}).join("");
[].forEach.call(document.querySelectorAll('select[name="c"]'),function(s){var v=s.value;s.innerHTML=opts;if(v)s.value=v});
$("sg").innerHTML=catsNow().concat(RES.filter(function(p){return !p.pend}).map(function(p){return p.nome})).map(function(s){return '<option value="'+esc(s)+'">'}).join("");
applyRamoText()}
function applyRamoText(){var prod=RAMO==="produto";
if($("m1h"))$("m1h").textContent=prod?"Divulgue seus produtos":"Divulgue seu serviço";
if($("muh"))$("muh").textContent=prod?"Anunciar meus produtos":"Anunciar meu serviço";
if($("mup"))$("mup").textContent=prod?"Você entrou com uma conta de cliente. Informe os dados do que você vende para criar o seu perfil. Não precisa criar outra conta.":"Você entrou com uma conta de cliente. Informe os dados do seu serviço para criar o seu perfil. Não precisa criar outra conta.";
if($("nfcl"))$("nfcl").textContent=prod?"Categoria do produto (toque para mudar)":"Categoria do serviço (toque para mudar)";
if($("q"))$("q").placeholder=prod?"Buscar produto, ex.: bolo…":"Buscar serviço, ex.: eletricista…";
if($("promoT"))$("promoT").textContent=prod?"Quer começar a vender?":"Tem um negócio?";
if($("promoS"))$("promoS").textContent=prod?"Clique e anuncie seus produtos":"Cadastre seu negócio e receba mais clientes com um clique"}
function navSel(){if($("t0"))$("t0").setAttribute("aria-selected",RAMO==="produto");if($("t1"))$("t1").setAttribute("aria-selected",RAMO==="servico")}
function switchRamo(novo){if(RAMO===novo){tab(1);return}RAMO=novo;S={q:"",cat:"Todos",city:"Todas",min:0,sort:"rating",on:false,fav:false};RES=[];CITIES=[];LIST={state:"loading",total:0,more:false};if($("q"))$("q").value="";navSel();setup();render();loadCities();loadList();tab(1)}
function render(){
var res=RES.filter(function(p){return !p.pend&&(!S.fav||isFav(p.id))});
var tot=S.fav?res.length:(LIST.total||0);var subst=RAMO==="produto"?["vendedor encontrado","vendedores encontrados"]:["profissional encontrado","profissionais encontrados"];
$("count").textContent=LIST.state==="loading"&&!RES.length?"Carregando…":tot+(tot===1?" "+subst[0]:" "+subst[1]);
$("list").innerHTML=res.length?res.map(function(p){
return '<article class="card" data-id="'+p.id+'" tabindex="0">'+cover(p)+'<div class="body">'+favIcon(p)+'<div class="av">'+esc(p.nome.charAt(0))+'</div><div class="pill">'+icImg(p.cat,"pi")+' '+esc(p.cat)+'</div><h2>'+esc(p.nome)+'</h2><div class="rt">'+rstars(p)+'</div>'+badges(p)+'<div class="loc">📍 '+esc(p.cidade)+'</div><p class="ds">'+esc(p.desc)+'</p>'+contacts(p)+'</div></article>'}).join("")+(LIST.more&&!S.fav?'<button class="btn" id="more" type="button" style="margin:12px auto;display:block;max-width:260px"'+(LIST.state==="loading"?' disabled':'')+'>'+(LIST.state==="loading"?'Carregando…':'Ver mais profissionais')+'</button>':''):emptyMsg()}
function statusBlock(p){return '<div class="stl"><span class="dot'+(p.online?' on':'')+'"></span>'+(p.online?'Online agora · disponível para contratar':'Offline · responde quando voltar')+'</div>'+(M.pid===p.id?'<button class="btn" style="margin-top:8px" data-tg="'+p.id+'">Alterar meu status</button>':'')}
function about(p){if(p.edit)return '<form id="df" data-id="'+p.id+'"><textarea name="d" rows="5" maxlength="600" aria-label="Descrição do serviço" required>'+esc(p.desc)+'</textarea><div class="actions"><button class="btn main" type="submit">Salvar descrição</button><button class="btn" type="button" data-ce="'+p.id+'">Cancelar</button></div></form>';
return '<p style="white-space:pre-wrap;margin:6px 0">'+esc(p.desc)+'</p>'+(M.pid===p.id?'<button class="btn" data-ed="'+p.id+'">Editar descrição</button>':'')}
var EMJ=["🔥","⭐","✅","💯","🎉","😍","👍","❤️","💰","🆕","📦","🚚","🍰","👕","🎁","✨","🛠️","📍"];
function legForm(p){var f=p.fotos[p.legI];return '<form id="legf" data-id="'+p.id+'" data-i="'+p.legI+'" style="margin-top:10px"><label class="meta" for="legin">Legenda da foto '+(p.legI+1)+(p.tipoRamo==="produto"?' (ex.: nome do produto, preço, tamanho)':' (o que foi feito)')+'</label><input id="legin" name="l" aria-label="Legenda da foto" maxlength="200" value="'+esc(f.leg||"")+'" placeholder="'+(p.tipoRamo==="produto"?'Ex.: Bolo de pote de chocolate 🍰 R$ 12':'Ex.: Instalação de chuveiro ⚡')+'"><div class="emj">'+EMJ.map(function(x){return '<button type="button" data-emj="'+x+'" aria-label="Inserir '+x+'">'+x+'</button>'}).join("")+'</div><div class="actions"><button class="btn main" type="submit">Salvar legenda</button><button class="btn" type="button" data-id="'+p.id+'" data-legx="1">Cancelar</button></div></form>'}
function gallery(p){
var F=p.fotos,pastas=F.map(function(x){return x.pasta}).filter(function(v,i,a){return a.indexOf(v)===i}),cur='Todas';
if(pastas.indexOf(cur)<0)cur='Todas';
var L=F.map(function(x,i){return{x:x,i:i}}).filter(function(o){return cur==='Todas'||o.x.pasta===cur});
var h='<div class="meta">'+F.length+'/'+MAXF+' fotos</div>';

if(L.length)h+='<div class="car"><div class="trk">'+L.map(function(o,k){return '<figure><img src="'+su(o.x.src)+'" data-lb="'+o.i+'" data-id="'+p.id+'" alt="'+(o.x.leg?esc(o.x.leg):'Foto de '+esc(p.nome))+'"><figcaption>'+(k+1)+'/'+L.length+'</figcaption>'+(o.x.leg?'<div class="leg">'+esc(o.x.leg)+'</div>':'')+(M.pid===p.id?'<button class="rm" aria-label="Remover foto" data-id="'+p.id+'" data-rm="'+o.i+'">×</button><button class="lgb" type="button" data-id="'+p.id+'" data-leg="'+o.i+'">✏️ '+(o.x.leg?'Editar legenda':'Escrever legenda')+'</button>':'')+'</figure>'}).join('')+'</div>'+(L.length>1?'<button class="nv l" aria-label="Anterior" data-sc="-1">‹</button><button class="nv r" aria-label="Próxima" data-sc="1">›</button>':'')+'</div>';
else h+='<p class="meta">Nenhuma foto ainda. Mostre seus trabalhos.</p>';
if(M.pid===p.id&&p.legI!=null&&F[p.legI])h+=legForm(p);
if(M.pid!==p.id);else if(F.length<MAXF)h+='<div class="addph"><label class="btn up" style="margin:0">Adicionar fotos<input type="file" accept="image/*" multiple id="ph" data-id="'+p.id+'"></label></div>';
else h+='<p class="meta">Limite de '+MAXF+' fotos atingido. Remova uma para adicionar outra.</p>';
return h}
function openP(id,keep){
M.cur=id;var p=find(id),st=keep?$("sheet").scrollTop:0;if(!keep)p.edit=false;if(!keep&&M.pid!==id)track(p,"view");
$("sheet").innerHTML='<div style="position:relative">'+cover(p)+'<button class="btn x" id="x">Fechar</button></div><div class="in"><h2>'+esc(p.nome)+'</h2><div class="meta">'+esc(p.cat)+' · '+esc(p.cidade)+'</div>'+statusBlock(p)+chatBtn(p)+contacts(p)+utilBar(p)+atend(p)+'<h3>'+((p.tipoRamo||RAMO)==='produto'?'Sobre os produtos':'Sobre o serviço')+'</h3>'+about(p)+'<h3>'+((p.tipoRamo||RAMO)==='produto'?'Fotos dos produtos':'Fotos dos serviços')+'</h3>'+gallery(p)+''+(M.pid===p.id?'<label class="btn up">Trocar foto da fachada<input type="file" accept="image/*" id="cv" data-id="'+p.id+'"></label>':'')+'<h3>Avaliações</h3>'+(p.r.length?p.r.map(function(x,i){return '<div class="rev"><span class="stars">'+"★".repeat(x[0])+"☆".repeat(5-x[0])+'</span> <b>'+esc(x[1])+'</b><br>'+esc(x[2])+replyBlock(p,x,i)+revTools(p,x,i)+'</div>'}).join(""):'<p class="meta">Ainda sem avaliações.</p>')+reviewBox(p)+reportProfile(p)+'</div>';
$("ov").classList.add("open");$("sheet").scrollTop=st}
function readImg(file,cb){
var fr=new FileReader();
fr.onload=function(){var im=new Image();im.onload=function(){var w=Math.min(1600,im.width),h=im.height*w/im.width,c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);cb(c.toDataURL("image/jpeg",.88))};im.src=fr.result};
fr.readAsDataURL(file)}
function tab(n){
$("home").hidden=n!==1;$("mine").hidden=n!==2;document.body.classList.toggle("fm",n===2);
window.scrollTo(0,0)}
navSel();
$("t0").onclick=function(){switchRamo("produto")};$("t1").onclick=function(){switchRamo("servico")};
$("t2").onclick=function(){AUTH.user?accOpen():lgOpen("login")};
$("promo").onclick=function(){gotoMine()};
var QT=null;$("q").addEventListener("input",function(e){S.q=e.target.value;tab(1);clearTimeout(QT);QT=setTimeout(function(){loadList()},300)});
$("chips").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-o"))S.on=!S.on;else if(b.hasAttribute("data-f"))S.fav=!S.fav;else{var cc=b.getAttribute("data-c");S.cat=(cc===S.cat&&cc!=="Todos")?"Todos":cc}setup();render();loadList()});
$("city").addEventListener("change",function(e){S.city=e.target.value;loadList()});
$("min").addEventListener("change",function(e){S.min=parseFloat(e.target.value);loadList()});
$("sort").addEventListener("change",function(e){S.sort=e.target.value;loadList()});
$("list").addEventListener("click",function(e){var fb=e.target.closest("[data-fav]");if(fb){togFav(parseInt(fb.getAttribute("data-fav")));render();return}if(e.target.closest("a"))return;var c=e.target.closest(".card");if(c)openP(parseInt(c.getAttribute("data-id")))});
$("list").addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.classList.contains("card"))openP(parseInt(e.target.getAttribute("data-id")))});
$("ov").addEventListener("click",function(e){if(e.target.id==="ov"||e.target.id==="x")this.classList.remove("open")});
$("sheet").addEventListener("change",function(e){var t=e.target,fl=t.files;if(!fl||!fl[0])return;var id=parseInt(t.getAttribute("data-id")),p=find(id);if(M.pid!==id)return;
if(!mineOk(p))return;
if(t.id==="cv")setCover(p,fl[0]);
else if(t.id==="ph")addPhotos(p,fl)});
$("sheet").addEventListener("click",function(e){var t=e.target,id=parseInt(t.getAttribute("data-id")||t.getAttribute("data-tg")||t.getAttribute("data-ed")||t.getAttribute("data-ce")),p=id?find(id):null;
if(t.hasAttribute("data-signup")){if(p)custSignup(p,t)}
else if(t.hasAttribute("data-out")){if(sb)sb.auth.signOut()}
else if(t.hasAttribute("data-rep")){if(!p)return;if(!AUTH.user){toast("Para denunciar, entre ou crie uma conta na área de avaliação.");return}p.rep=t.getAttribute("data-rep");openP(id,1)}
else if(t.hasAttribute("data-rpx")){if(!p)return;p.rep=null;openP(id,1)}
else if(t.hasAttribute("data-delrev")){if(p)deleteRev(p,parseInt(t.getAttribute("data-delrev")))}
else if(t.hasAttribute("data-tg")){if(M.pid!==id||!mineOk(p))return;var nv=!p.online;saveNeg(p,{online:nv}).then(function(ok){if(!ok){toast("Não foi possível salvar. Tente de novo.");return}p.online=nv;openP(id,1);render()})}
else if(t.hasAttribute("data-ed")){if(M.pid!==id)return;p.edit=true;openP(id,1)}
else if(t.hasAttribute("data-ce")){p.edit=false;openP(id,1)}
else if(t.hasAttribute("data-pf")){p.pf=t.getAttribute("data-pf");openP(id,1)}
else if(t.hasAttribute("data-rm")){if(M.pid!==id||!mineOk(p))return;removePhoto(p,parseInt(t.getAttribute("data-rm")))}
else if(t.hasAttribute("data-rp")){if(M.pid!==id)return;p.rp=parseInt(t.getAttribute("data-rp"));openP(id,1)}
else if(t.hasAttribute("data-leg")){if(M.pid!==id)return;p.legI=parseInt(t.getAttribute("data-leg"));openP(id,1);setTimeout(function(){var i=$("legin");if(i){i.focus();i.scrollIntoView({block:"center"})}},50)}
else if(t.hasAttribute("data-legx")){p.legI=null;openP(id,1)}
else if(t.hasAttribute("data-emj")){var inp=$("legin");if(!inp)return;var v=inp.value,a=inp.selectionStart==null?v.length:inp.selectionStart,z=inp.selectionEnd==null?v.length:inp.selectionEnd,em=t.getAttribute("data-emj");if((v.slice(0,a)+em+v.slice(z)).length>200)return;inp.value=v.slice(0,a)+em+v.slice(z);inp.focus();try{inp.setSelectionRange(a+em.length,a+em.length)}catch(x){}}
else if(t.hasAttribute("data-sc")){var k=t.parentNode.querySelector(".trk");k.scrollBy({left:k.clientWidth*parseInt(t.getAttribute("data-sc")),behavior:"smooth"})}});
$("sheet").addEventListener("submit",function(e){e.preventDefault();var f=e.target,id=parseInt(f.getAttribute("data-id")),p=find(id);if(!p)return;
if(f.id==="legf"){if(M.pid!==id||!mineOk(p))return;var li=parseInt(f.getAttribute("data-i")),fo=p.fotos[li];if(!fo)return;var lv=f.l.value.trim().slice(0,200);var bt=f.querySelector("button[type=submit]");bt.disabled=true;
sb.from("fotos").update({legenda:lv||null}).eq("id",fo.id).then(function(r){bt.disabled=false;if(r.error){console.error(r.error);toast("Não foi possível salvar a legenda.");return}fo.leg=lv;p.legI=null;openP(id,1);toast(lv?"Legenda salva.":"Legenda removida.")});return}
if(f.className==="rf")sendReply(p,parseInt(f.getAttribute("data-i")),f);
else if(f.id==="df"){if(M.pid!==id||!mineOk(p))return;var dv=f.d.value.trim();saveNeg(p,{descricao:dv}).then(function(ok){if(!ok){toast("Não foi possível salvar a descrição.");return}p.desc=dv;p.edit=false;openP(id,1);render()})}
else if(f.id==="f")sendReview(p,f);
else if(f.id==="cf")custLogin(p,f);
else if(f.id==="rpf")sendReport(p,f)});
$("nfile").addEventListener("change",function(e){if(!e.target.files[0])return;readImg(e.target.files[0],function(d){newCover=d;$("pv").innerHTML='<img src="'+d+'" alt="Prévia da fachada">'})});
var M={pid:null};
var SCR=["ml","m1","m2","m3","mc","mf","mr","mt","mu"];
function step(n){SCR.forEach(function(id,i){$(id).hidden=i!==n})}
function payInfo(p){if(p.susp)msg("pmsg","Seu perfil está suspenso. Fale com o suporte.");else if(p.ps==="vencido")msg("pmsg","Seu plano venceu e o perfil saiu da busca. Renove para voltar a aparecer.");$("rs").innerHTML='<b>Plano Profissional</b><br><span class="meta">'+esc(p.nome)+' · '+esc(p.cat)+', '+esc(p.cidade)+'</span>'}
function gotoMine(){if(RECOVERING){step(6);tab(2);return}var p=M.pid&&find(M.pid);if(p){if(RAMO!==p.tipoRamo){RAMO=p.tipoRamo;setup()}if(p.pend)payInfo(p);else fillPanel(p)}step(!p?(AUTH.user?8:1):p.pend?2:3);tab(2)}
var DIAS=["Seg a sex","Seg a sáb","Todos os dias","Sáb e dom"];
function setHor(f,h){var m=/^(.*), (\d\d:\d\d) às (\d\d:\d\d)$/.exec(h||"");f.hd.value=m&&DIAS.indexOf(m[1])>-1?m[1]:"";f.ha.value=m?m[2]:"";f.hf.value=m?m[3]:""}
function getHor(f){if(!f.ha.value&&!f.hf.value&&!f.hd.value)return"";return(f.hd.value||"Todos os dias")+", "+f.ha.value+" às "+f.hf.value}
function fillPanel(p){var f=$("nf");f.n.value=p.nome;f.c.value=p.cat;f.cid.value=p.cidade;f.tel.value=p.tel;f.email.value=p.email;f.d.value=p.desc;setHor(f,p.horario);f.rg.value=p.regiao||"";f.on.checked=p.online;newCover=null;
$("pv").innerHTML=p.cover?'<img src="'+su(p.cover)+'" alt="Fachada">':'Foto da fachada';
var dl=p.venc?Math.ceil((p.venc.getTime()-Date.now())/864e5):null,warn=dl!==null&&dl<=5?'<div class="demo" style="margin-top:8px">⚠️ '+(dl>0?'Seu plano vence em '+dl+(dl===1?' dia':' dias')+'.':'Seu plano vence hoje.')+' Renove para continuar aparecendo na busca. Quem paga por Pix precisa pagar de novo a cada mês.</div><button type="button" class="btn main" id="renovar" style="margin-top:8px">Renovar agora</button>':'<button type="button" class="btn" id="renovar" style="margin-top:10px">Pagamento e cupom</button>';
$("pinfo").innerHTML='✅ <b>Plano ativo</b> · <span class="pf">'+fmtR(PRECO.final)+'</span>/mês<br><span class="meta">Plano ativo até: '+(p.venc?p.venc.toLocaleDateString('pt-BR'):'—')+'</span>'+warn+stats(p);loadStats(p);loadInbox(p)}
var PLAN_T=null,RENEW=null;
async function pay(){var p=find(M.pid),b=$("assinar");msg("pmsg","");
if(!mineOk(p)){msg("pmsg","Entre na sua conta para assinar.");return}
b.disabled=true;
try{var r=await sb.functions.invoke("criar-assinatura",{body:{}});
if(r.error){var m="Não foi possível iniciar o pagamento. Tente de novo.";
try{var j=await r.error.context.json();if(j&&j.erro)m=j.erro}catch(x){}
msg("pmsg",m);return}
if(!r.data||!r.data.url){msg("pmsg","Não foi possível iniciar o pagamento. Tente de novo.");return}
try{localStorage.setItem("pa_pagando","1")}catch(x){}
(window.PA_GO||function(u){location.href=u})(r.data.url)}
catch(x){console.error(x);msg("pmsg","Sem conexão com o servidor. Tente de novo.")}
finally{b.disabled=false}}
async function payPix(){var p=find(M.pid),b=$("pagarPix");msg("pmsg","");
if(!mineOk(p)){msg("pmsg","Entre na sua conta para pagar.");return}
b.disabled=true;
try{var r=await sb.functions.invoke("criar-pix",{body:{}});
if(r.error){var m="Não foi possível gerar o Pix. Tente de novo.";
try{var j=await r.error.context.json();if(j&&j.erro)m=j.erro}catch(x){}
msg("pmsg",m);return}
if(!r.data||!r.data.copia){msg("pmsg","Não foi possível gerar o Pix. Tente de novo.");return}
$("pixCopia").value=r.data.copia;var q=$("pixQr");
if(r.data.qr){q.src=su("data:image/png;base64,"+String(r.data.qr).replace(/[^A-Za-z0-9+\/=]/g,""));q.hidden=false}else q.hidden=true;
$("pixBox").hidden=false;
try{localStorage.setItem("pa_pagando","1")}catch(x){}
pollPlan()}
catch(x){console.error(x);msg("pmsg","Sem conexão com o servidor. Tente de novo.")}
finally{b.disabled=false}}
function copyPix(){var i=$("pixCopia");i.select();var ok=false;
try{if(navigator.clipboard){navigator.clipboard.writeText(i.value);ok=true}else ok=document.execCommand("copy")}catch(x){}
toast(ok?"Código Pix copiado ✔":"Segure no código e copie")}
async function checkPlan(manual){var p=find(M.pid);if(!mineOk(p))return false;
var q=await sb.from("negocios").select("plano_status,plano_vence_em").eq("id",p.dbId).single();
if(q.error||!q.data){if(manual)msg("pmsg","Não foi possível verificar agora. Tente de novo.");return false}
if(q.data.plano_status==="ativo"&&(RENEW===null||(q.data.plano_vence_em&&new Date(q.data.plano_vence_em).getTime()>RENEW))){var wasRenew=RENEW!==null;RENEW=null;$("voltarPainel").style.display="none";p.pend=false;p.ps="ativo";p.venc=q.data.plano_vence_em?new Date(q.data.plano_vence_em):null;
try{localStorage.removeItem("pa_pagando")}catch(x){}
fillPanel(p);setup();render();loadList();step(3);window.scrollTo(0,0);toast(wasRenew?"Plano renovado! Obrigado.":"Plano ativo! Seu perfil já aparece na busca.");return true}
if(manual)msg("pmsg","Ainda não recebemos a confirmação do pagamento. Pode levar alguns minutos.");return false}
function pollPlan(){if(PLAN_T)return;var n=0;PLAN_T=setInterval(async function(){n++;var ok=false;try{ok=await checkPlan(false)}catch(x){console.error(x)}if(ok||n>=24){clearInterval(PLAN_T);PLAN_T=null}},5000)}
$("sf").addEventListener("submit",async function(e){e.preventDefault();var f=e.target;msg("serr","");if(!needSb("serr"))return;
var nome=f.n.value.trim(),tel=f.tel.value.replace(/\D/g,""),email=f.email.value.trim();
if(nome.length<2){msg("serr","Digite o nome do negócio.");return}
if(!/^\d{10,11}$/.test(tel)){msg("serr","Digite o WhatsApp com DDD, só números (10 ou 11 dígitos).");return}
if(!f.termos.checked){msg("serr","Para criar a conta, aceite os Termos de Uso e a Política de Privacidade.");return}
if(pwMsg(f.pw.value)){msg("serr",pwMsg(f.pw.value));f.pw.focus();return}
if(f.pw.value!==f.pw2.value){msg("serr","As senhas não são iguais. Digite a mesma senha nos dois campos.");f.pw2.value="";f.pw2.focus();return}
var b=f.querySelector('button[type="submit"]');b.disabled=true;
var r=await sb.auth.signUp({email:email,password:f.pw.value,options:{emailRedirectTo:REDIR,data:{aceitou_termos_em:new Date().toISOString(),nome:nome,categoria:f.c.value,cidade:f.cid.value.trim(),whatsapp:tel}}});
b.disabled=false;
if(r.error){console.error(r.error);var t=authErr(r.error);msg("serr",t==="CONFIRM"?"Confirme seu e-mail para continuar.":t);return}
if(r.data.user&&r.data.user.identities&&!r.data.user.identities.length){msg("serr",'Este e-mail já tem cadastro. Use "Já tenho conta · Entrar" ou recupere a senha.');return}
if(r.data.session){console.warn("A confirmação de e-mail está desligada no Supabase.");return}
f.reset();hidePw(f);showConfirm(email)});
$("verTermos").onclick=function(e){e.preventDefault();step(7);window.scrollTo(0,0)};$("termosOk").onclick=function(){step(AUTH.user&&!M.pid?8:1);window.scrollTo(0,0)};document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#renovar");if(!b)return;var p=find(M.pid);if(!mineOk(p))return;RENEW=p.venc?p.venc.getTime():Date.now();payInfo(p);msg("pmsg","");$("pixBox").hidden=true;$("voltarPainel").style.display="";step(2);window.scrollTo(0,0)});
$("cupomF").onsubmit=async function(e){e.preventDefault();var p=find(M.pid);msg("cupomMsg","");
if(!mineOk(p)||!sb){msg("cupomMsg","Entre na sua conta para usar um cupom.");return}
var cod=$("cupomIn").value.trim();if(cod.length<3){msg("cupomMsg","Digite o código do cupom.");return}
var b=$("cupomBt");b.disabled=true;
var r=await sb.rpc("resgatar_cupom",{p_codigo:cod});b.disabled=false;
if(r.error||!r.data){console.error(r.error);msg("cupomMsg","Não foi possível aplicar o cupom agora. Tente de novo.");return}
if(!r.data.ok){msg("cupomMsg",String(r.data.erro||"Cupom inválido."));return}
$("cupomIn").value="";
if(r.data.tipo==="desconto"){await loadPreco();msg("cupomMsg","Cupom aplicado! "+r.data.desconto_pct+"% de desconto: seu plano passa a custar "+fmtR(PRECO.final)+" por mês.");$("cupomMsg").style.color="#1a7f37";return}
var okp=await checkPlan(true);
if(okp)toast("Cupom aplicado! "+r.data.dias+" dias grátis.");else msg("cupomMsg","Cupom aplicado! Atualize a página para ver o plano ativo.")};
$("voltarPainel").onclick=function(){var p=find(M.pid);RENEW=null;$("voltarPainel").style.display="none";if(p){fillPanel(p);step(3)}};
$("assinar").onclick=pay;$("pagarPix").onclick=payPix;$("pixCopiar").onclick=copyPix;$("jaPaguei").onclick=function(){checkPlan(true)};
$("lf").addEventListener("submit",async function(e){e.preventDefault();var f=e.target;msg("lerr","");if(!needSb("lerr"))return;
var email=f.email.value.trim(),b=f.querySelector('button[type="submit"]');b.disabled=true;setManter(f);
var r=await sb.auth.signInWithPassword({email:email,password:f.pw.value});b.disabled=false;
if(r.error){var t=authErr(r.error);if(t==="CONFIRM"){f.reset();hidePw(f);showConfirm(email);msg("cmsg","Seu e-mail ainda não foi confirmado. Abra o link que enviamos ou peça um novo.");return}msg("lerr",t);return}
f.reset();hidePw(f)});
$("toForgot").onclick=function(){msg("ferr","");$("ff").reset();step(5)};
$("fBack").onclick=function(){step(0)};
$("cLogin").onclick=function(){step(0)};
$("ff").addEventListener("submit",async function(e){e.preventDefault();var f=e.target;msg("ferr","");if(!needSb("ferr"))return;
var r=await sb.auth.resetPasswordForEmail(f.email.value.trim(),{redirectTo:REDIR});
if(r.error){console.error(r.error);var t=authErr(r.error);if(t.indexOf("Muitas")===0){msg("ferr",t);return}}
msg("ferr","Se este e-mail tiver cadastro, enviamos um link para criar uma nova senha. Veja também a caixa de spam.")});
$("resend").onclick=async function(){if(!needSb("cmsg"))return;var wait=RESEND_AT-Date.now();
if(wait>0){msg("cmsg","Aguarde "+Math.ceil(wait/1000)+" segundos para pedir um novo e-mail.");return}
var r=await sb.auth.resend({type:"signup",email:PENDING_EMAIL,options:{emailRedirectTo:REDIR}});
if(r.error){console.error(r.error);msg("cmsg",authErr(r.error));return}
RESEND_AT=Date.now()+60000;msg("cmsg","Enviamos um novo link para "+PENDING_EMAIL+".")};
$("rf").addEventListener("submit",async function(e){e.preventDefault();var f=e.target;msg("rerr","");if(!needSb("rerr"))return;
if(pwMsg(f.pw.value)){msg("rerr",pwMsg(f.pw.value));f.pw.focus();return}
if(f.pw.value!==f.pw2.value){msg("rerr","As senhas não são iguais. Digite a mesma senha nos dois campos.");f.pw2.value="";f.pw2.focus();return}
var r=await sb.auth.updateUser({password:f.pw.value});
if(r.error){console.error(r.error);msg("rerr",authErr(r.error));return}
f.reset();hidePw(f);RECOVERING=false;
var s=await sb.auth.getSession();
if(s.data&&s.data.session){AUTH.user=s.data.session.user;if(await loadMine()){gotoMine();if(!find(M.pid).pend)$("pinfo").innerHTML+="<br>Senha alterada ✔"}}else step(0)});
$("toLogin").onclick=function(){step(0)};
$("sf").addEventListener("input",function(e){if(e.target.name==="pw"||e.target.name==="pw2")$("serr").hidden=true});
/* Regras de senha (iguais às do Supabase): caixas que ficam verdes ao cumprir cada requisito */
var PWR=[["8 ou mais caracteres",function(v){return v.length>=8}],["Letra minúscula",function(v){return /[a-z]/.test(v)}],["Letra maiúscula",function(v){return /[A-Z]/.test(v)}],["Número",function(v){return /[0-9]/.test(v)}],["Símbolo (ex.: ! @ # $ %)",function(v){return /[!@#$%^&*()_+\-=\[\]{};':"|<>?,.\/`~]/.test(v)}]];
function pwFalta(v){v=String(v||"");return PWR.filter(function(r){return !r[1](v)}).map(function(r){return r[0].replace(/ \(.*\)$/,"").toLowerCase()})}
function pwMsg(v){var f=pwFalta(v);return f.length?"A senha ainda precisa ter: "+f.join(", ")+".":""}
function pwBox(inp){var b=inp.nextElementSibling;if(!b||!b.classList||!b.classList.contains("pwreq")){b=document.createElement("ul");b.className="pwreq";b.setAttribute("aria-live","polite");inp.insertAdjacentElement("afterend",b)}
var v=inp.value||"";b.innerHTML=PWR.map(function(r){var ok=r[1](v);return '<li class="'+(ok?"ok":"")+'"><span aria-hidden="true">'+(ok?"✓":"")+'</span>'+r[0]+'</li>'}).join("")}
function pwScan(root,todos){[].forEach.call((root||document).querySelectorAll('input[name="pw"][autocomplete="new-password"]'),function(i){var n=i.nextElementSibling;if(todos||!n||!n.classList||!n.classList.contains("pwreq"))pwBox(i)})}
document.addEventListener("input",function(e){var t=e.target;if(t&&t.name==="pw"&&t.getAttribute("autocomplete")==="new-password")pwBox(t)});
document.addEventListener("reset",function(e){setTimeout(function(){pwScan(e.target,true)},0)});
try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)if(ms[i].addedNodes.length){pwScan(document);break}}).observe(document.body,{childList:true,subtree:true})}catch(x){}
pwScan(document);
function hidePw(f){[].forEach.call(f.querySelectorAll('input[name="pw"],input[name="pw2"]'),function(i){i.type="password"})}
document.addEventListener("change",function(e){if(e.target.name!=="sp")return;var f=e.target.form;[].forEach.call(f.querySelectorAll('input[name="pw"],input[name="pw2"]'),function(i){i.type=e.target.checked?"text":"password"})});
var FAV=[];try{FAV=JSON.parse(localStorage.getItem("pa_fav")||"[]").filter(function(x){return typeof x==="string"})}catch(x){}
function dbOf(id){var p=find(id);return p&&p.dbId}
function isFav(id){var d=dbOf(id);return !!d&&FAV.indexOf(d)>-1}
function togFav(id){var d=dbOf(id);if(!d)return;var i=FAV.indexOf(d);if(i>-1)FAV.splice(i,1);else FAV.push(d);try{localStorage.setItem("pa_fav",JSON.stringify(FAV))}catch(x){}}
function favIcon(p){return '';return '<button class="fav" data-fav="'+p.id+'" aria-label="Favoritar" aria-pressed="'+isFav(p.id)+'">'+(isFav(p.id)?'♥':'♡')+'</button>'}
function base(){return location.href.split("#")[0]}
function badges(p){var b=[];if(p.r.length>=3&&avg(p)>=4.8)b.push('⭐ Top avaliado');if(p.r.length>=3)b.push('🔥 Muito procurado');if(p.online)b.push('🟢 Responde agora');return b.length?'<div class="bd">'+b.slice(0,2).map(function(t){return '<span>'+t+'</span>'}).join('')+'</div>':''}
function atend(p){return (p.horario||p.regiao)?'<h3>Atendimento</h3>'+(p.horario?'<div>🕗 '+esc(p.horario)+'</div>':'')+(p.regiao?'<div>🗺️ '+esc(p.regiao)+'</div>':''):''}
function utilBar(p){return '<div class="actions" style="margin-top:8px"><button class="btn" data-fav="'+p.id+'">'+(isFav(p.id)?'♥ Favoritado':'♡ Favoritar')+'</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent('Conheça '+p.nome+' na Página Amarela: '+base()+'#perfil-'+p.dbId)+'">Compartilhar</a><button class="btn" data-qr="'+p.id+'">QR code</button></div>'}
var SEEN={};
function track(p,k){if(!sb||!p||!p.dbId||p.uid)return;
if(k==="view"){if(SEEN[p.dbId])return;SEEN[p.dbId]=1}
sb.from("eventos").insert({negocio_id:p.dbId,tipo:k}).then(function(r){if(r&&r.error)console.error(r.error)},function(x){console.error(x)})}
async function loadStats(p){var el=$("stats");if(!el||!mineOk(p))return;
var r=await sb.rpc("meus_numeros",{p_dias:30});el=$("stats");if(!el)return;
if(r.error){console.error(r.error);el.textContent="Não foi possível carregar os números agora.";return}
var lim=Date.now()-7*864e5,T={view:[0,0],wa:[0,0],tel:[0,0],mail:[0,0]};
(r.data||[]).forEach(function(x){var t=T[x.tipo];if(!t)return;var n=Number(x.total)||0;t[1]+=n;if(new Date(x.dia+"T12:00:00").getTime()>=lim)t[0]+=n});
function row(n,t){return"<tr><td>"+n+"</td><td>"+t[0]+"</td><td>"+t[1]+"</td></tr>"}
el.innerHTML='<table style="width:100%;border-collapse:collapse;margin-top:6px"><tr style="text-align:left"><th>📊 Seus números</th><th>7 dias</th><th>30 dias</th></tr>'+row("Visualizações do perfil",T.view)+row("Toques no WhatsApp",T.wa)+row("Ligações",T.tel)+row("E-mails",T.mail)+'</table>'}
function stats(p){return '<div class="meta" id="stats" style="margin-top:8px">Carregando seus números…</div>'}
function replyBlock(p,x,i){var own=M.pid===p.id;if(x[3])return '<div class="rep"><b>Resposta do profissional:</b> '+esc(x[3])+'</div>';if(!own)return '';if(p.rp===i)return '<form class="rf" data-id="'+p.id+'" data-i="'+i+'" style="margin-top:6px"><textarea name="t" rows="2" maxlength="300" placeholder="Escreva sua resposta" required aria-label="Escreva sua resposta"></textarea><button class="btn main" type="submit">Publicar resposta</button></form>';return '<button class="btn" style="margin-top:6px" data-rp="'+i+'" data-id="'+p.id+'">Responder</button>'}
function qrOpen(id){var p=find(id),url=base()+'#perfil-'+(p&&p.dbId),img='';try{var q=qrcode(0,'M');q.addData(url);q.make();img='<img src="'+q.createDataURL(8,2)+'" alt="QR code do perfil" style="width:240px;height:240px;image-rendering:pixelated;background:#fff;border-radius:12px">'}catch(x){img='<p class="meta">Não foi possível gerar o QR code.</p>'}
$("cs").innerHTML='<div class="chh"><b>QR code de '+esc(p.nome)+'</b><button class="btn" id="cx" style="flex:none;width:auto">Fechar</button></div><div class="in" style="text-align:center">'+img+'<p class="meta">Imprima ou tire um print e cole na loja, no carro ou no cartão de visita. Quem escanear abre o perfil.</p></div>';$("ch").classList.add("open")}
$("sheet").addEventListener("click",function(e){var b=e.target.closest("[data-fav]");if(b){var id=parseInt(b.getAttribute("data-fav"));togFav(id);openP(id,1);render();return}var q=e.target.closest("[data-qr]");if(q)qrOpen(parseInt(q.getAttribute("data-qr")))});
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-pid]");if(!a)return;var p=find(parseInt(a.getAttribute("data-pid")));if(!p)return;var k=a.getAttribute("data-k");if(k==="wa"||k==="tel"||k==="mail")track(p,k)});
async function route(){var m=/^#perfil-([0-9a-f-]{36})$/i.exec(location.hash);if(!m)return;var p=P.filter(function(x){return x.dbId===m[1]})[0];if(!p)p=await loadOne(m[1]);if(p)openP(p.id)}
var LB={a:[],i:0};
function lbShow(){$("lbi").src=LB.a[LB.i];var lg=(LB.c&&LB.c[LB.i])||"";$("lbc").textContent=(LB.a.length>1?(LB.i+1)+" / "+LB.a.length:"")+(lg?(LB.a.length>1?" · ":"")+lg:"");$("lb").classList.remove("z");$("lbp").hidden=$("lbn").hidden=LB.a.length<2}
function lbOpen(a,i,c){LB.a=a;LB.i=i;LB.c=c||null;lbShow();$("lb").classList.add("open")}
function lbGo(d){LB.i=(LB.i+d+LB.a.length)%LB.a.length;lbShow()}
$("sheet").addEventListener("click",function(e){var t=e.target,k=t.getAttribute&&t.getAttribute("data-lb");if(!k)return;if(k==="c")lbOpen([t.src],0);else{var pf=find(parseInt(t.getAttribute("data-id"))).fotos;lbOpen(pf.map(function(f){return f.src}),parseInt(k),pf.map(function(f){return f.leg||""}))}});
$("lbx").onclick=function(){$("lb").classList.remove("open")};
$("lbp").onclick=function(e){e.stopPropagation();lbGo(-1)};$("lbn").onclick=function(e){e.stopPropagation();lbGo(1)};
$("lbi").onclick=function(){$("lb").classList.toggle("z")};
$("lb").addEventListener("click",function(e){if(e.target.id==="lb")this.classList.remove("open")});
document.addEventListener("keydown",function(e){if(e.key!=="Escape"||$("lb").classList.contains("open"))return;var o=$("ch").classList.contains("open")?$("ch"):$("ov").classList.contains("open")?$("ov"):null;if(o)o.classList.remove("open")});
document.addEventListener("keydown",function(e){if(!$("lb").classList.contains("open"))return;if(e.key==="Escape")$("lb").classList.remove("open");if(e.key==="ArrowLeft")lbGo(-1);if(e.key==="ArrowRight")lbGo(1)});
var tx=0;$("lb").addEventListener("touchstart",function(e){tx=e.changedTouches[0].clientX},{passive:true});
$("lb").addEventListener("touchend",function(e){var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60&&!$("lb").classList.contains("z"))lbGo(d<0?1:-1)});
function chatBtn(p){return p.online&&M.pid!==p.id?'<button class="btn main" style="margin-top:8px;width:100%" data-chat="'+p.id+'">💬 Conversar agora</button>':''}
var CHAT=null,RT=null;
async function chatOpen(id){var p=find(id);if(!p)return;
if(!AUTH.user){toast("Entre ou crie uma conta na área de avaliação para conversar.");var f=$("sheet").querySelector("#cf");if(f)f.scrollIntoView({behavior:"smooth"});return}
if(!p.dbId||!sb)return;
var c=await sb.from("conversas").select("id").eq("negocio_id",p.dbId).eq("cliente_id",AUTH.user.id).maybeSingle(),cid=c.data&&c.data.id;
if(c.error){console.error(c.error);toast("Não foi possível abrir a conversa.");return}
if(!cid){var ins=await sb.from("conversas").insert({negocio_id:p.dbId,cliente_nome:myName()}).select("id").single();
if(ins.error&&ins.error.code==="23505"){c=await sb.from("conversas").select("id").eq("negocio_id",p.dbId).eq("cliente_id",AUTH.user.id).maybeSingle();cid=c.data&&c.data.id}
else if(ins.error){console.error(ins.error);toast("Não foi possível abrir a conversa.");return}
else cid=ins.data.id}
if(cid)await chatShow(cid,p.nome,p,false)}
async function chatShow(cid,title,p,isOwner,sup){
var q=await sb.from(sup?"suporte_mensagens":"mensagens").select("id,remetente_id,texto,criado_em").eq("conversa_id",cid).order("criado_em",{ascending:true}).limit(200);
if(q.error){console.error(q.error);toast("Não foi possível carregar as mensagens.");return}
CHAT={cid:cid,title:title,p:p,owner:isOwner,sup:!!sup,msgs:q.data||[]};chatDraw();$("ch").classList.add("open")}
function chatMsgs(){var ms=$("ms");if(!ms||!CHAT)return;var me=AUTH.user&&AUTH.user.id;
ms.innerHTML=CHAT.msgs.length?CHAT.msgs.map(function(m){return'<div class="m'+(m.remetente_id===me?' eu':'')+'">'+esc(m.texto)+'</div>'}).join(""):'<p class="meta">'+(CHAT.sup?(CHAT.owner?'Nenhuma mensagem ainda.':'Olá! Como podemos ajudar? Escreva sua dúvida e respondemos o quanto antes.'):'Nenhuma mensagem ainda. Diga olá!')+'</p>';ms.scrollTop=ms.scrollHeight}
function chatDraw(){var C=CHAT;if(!C)return;var p=C.p;
$("cs").innerHTML='<div class="chh"><div><b>'+esc(C.title)+'</b>'+(p?'<div class="stl" style="margin:0"><span class="dot'+(p.online?' on':'')+'"></span>'+(p.online?'Online agora':'Offline')+'</div>':'<div class="meta">'+(C.sup?(C.owner?'Usuário':'Atendimento por mensagem'):'Cliente')+'</div>')+'</div><button class="btn" id="cx" style="flex:none;width:auto">Fechar</button></div><div class="in"><div class="msgs" id="ms"></div><form class="chatf" id="chf"><input name="t" maxlength="1000" placeholder="Digite sua mensagem" autocomplete="off" required aria-label="Digite sua mensagem"><button class="btn main" type="submit">Enviar</button></form>'+(C.sup&&!C.owner?supWaLink():'')+(p?'<a class="btn wa" style="margin-top:10px" target="_blank" rel="noopener" href="https://wa.me/55'+String(p.tel).replace(/\D/g,"")+'?text='+encodeURIComponent('Olá! Vi o anúncio de '+p.nome+' na Página Amarela e gostaria de saber mais sobre o serviço.')+'">Continuar no WhatsApp</a>':'')+'</div>';
chatMsgs();$("chf").t.focus()}
function chatPush(m){if(!CHAT||CHAT.msgs.some(function(x){return x.id===m.id}))return;CHAT.msgs.push(m);chatMsgs()}
var RS=null;
function rtStart(){if(!sb||!AUTH.user||RT||!sb.channel)return;
RT=sb.channel("msgs").on("postgres_changes",{event:"INSERT",schema:"public",table:"mensagens"},function(pl){rtMsg(pl&&pl.new)}).subscribe();
RS=sb.channel("sup").on("postgres_changes",{event:"INSERT",schema:"public",table:"suporte_mensagens"},function(pl){rtMsg(pl&&pl.new,true)}).subscribe()}
function rtStop(){if(RT&&sb)sb.removeChannel(RT);if(RS&&sb)sb.removeChannel(RS);RT=null;RS=null;CHAT=null;$("ch").classList.remove("open")}
function rtMsg(m,sup){if(!m||!AUTH.user)return;
if(CHAT&&!!CHAT.sup===!!sup&&CHAT.cid===m.conversa_id&&$("ch").classList.contains("open")){chatPush(m);return}
if(sup){if(m.remetente_id!==AUTH.user.id)toast("💬 Nova mensagem no suporte");return}
if(m.remetente_id!==AUTH.user.id){toast("💬 Nova mensagem recebida");var p=M.pid&&find(M.pid);if(p&&mineOk(p))loadInbox(p)}}
async function loadInbox(p){var el=$("inbox");if(!el||!mineOk(p))return;
var q=await sb.from("conversas").select("id,cliente_nome,ultima_em").eq("negocio_id",p.dbId).order("ultima_em",{ascending:false}).limit(50);
if(q.error){console.error(q.error);el.textContent="Não foi possível carregar as conversas.";return}
var d=q.data||[];el.innerHTML=d.length?d.map(function(c){return'<button type="button" class="btn" style="width:100%;margin-top:6px;text-align:left" data-conv="'+esc(c.id)+'" data-nm="'+esc(c.cliente_nome)+'">💬 '+esc(c.cliente_nome)+' <span class="meta">· '+new Date(c.ultima_em).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+'</span></button>'}).join(""):"Nenhuma conversa ainda. Fique online para receber mensagens."}
$("inbox").addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-conv]");if(b)chatShow(b.getAttribute("data-conv"),b.getAttribute("data-nm"),null,true)});
$("sheet").addEventListener("click",function(e){var c=e.target.getAttribute("data-chat");if(c)chatOpen(parseInt(c))});
$("ch").addEventListener("click",function(e){if(e.target.id==="ch"||e.target.id==="cx")this.classList.remove("open")});
$("cs").addEventListener("submit",async function(e){e.preventDefault();var f=e.target;if(f.id!=="chf"||!CHAT||!sb)return;var t=f.t.value.trim();if(!t)return;
var b=f.querySelector("button");b.disabled=true;
var r=await sb.from(CHAT.sup?"suporte_mensagens":"mensagens").insert({conversa_id:CHAT.cid,texto:t}).select("id,remetente_id,texto,criado_em").single();b.disabled=false;
if(r.error){console.error(r.error);toast(r.error.code==="P0001"?"Muitas mensagens em pouco tempo. Tente de novo mais tarde.":"Não foi possível enviar. Tente de novo.");return}
f.t.value="";chatPush(r.data);f.t.focus()});

/* ---------- Suporte (chat com a equipe) ---------- */
var SUPMAIL="suporte.paginamarela@gmail.com",SUPWA="551151073084",SUPWA_TXT="(11) 5107-3084";
function supWaLink(){return'<a class="btn wa" style="margin-top:10px" target="_blank" rel="noopener" href="https://wa.me/'+SUPWA+'?text='+encodeURIComponent("Olá! Preciso de ajuda na Página Amarela.")+'">Falar pelo WhatsApp '+SUPWA_TXT+'</a>'}
function supBox(t,h){$("cs").innerHTML='<div class="chh"><b>'+t+'</b><button class="btn" id="cx" style="flex:none;width:auto">Fechar</button></div><div class="in">'+h+'</div>';$("ch").classList.add("open")}
var ADM={tab:"c",q:"",st:"",ini:0};
function admDt(d){return d?new Date(d).toLocaleDateString("pt-BR"):"—"}
function admRs(c){return"R$ "+(Number(c||0)/100).toFixed(2).replace(".",",")}
async function admPanel(tab){if(tab)ADM.tab=tab;var t=ADM.tab,h="",er=false;
var rs=await sb.rpc("admin_resumo");if(rs.error){console.error(rs.error);toast("Sem permissão de administrador.");return}
var r=rs.data||{};
h+='<div class="admt">'+[["c","Conversas"],["p","Profissionais"],["g","Pagamentos"],["k","Plano e cupons"]].map(function(x){return'<button type="button" class="btn'+(x[0]===t?" main":"")+'" data-adm="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>';
h+='<p class="meta" style="margin:8px 0">👥 '+esc(r.usuarios)+' contas · ✅ '+esc(r.ativos)+' ativos · ⏳ '+esc(r.pendentes)+' pendentes · ⌛ '+esc(r.vencidos)+' vencidos · 🚫 '+esc(r.suspensos)+' suspensos · 💰 '+esc(admRs(r.receita_centavos))+' ('+esc(r.pagamentos)+' pgtos) · 🎟️ '+esc(r.cupons_usados)+' cupons usados</p>';
if(t==="c"){var q=await sb.from("suporte_conversas").select("id,usuario_nome,ultima_em,aguardando").order("ultima_em",{ascending:false}).limit(50);
if(q.error){console.error(q.error);toast("Não foi possível carregar o atendimento.");return}
var d=q.data||[];h+=d.length?d.map(function(c){return'<button type="button" class="btn" style="width:100%;margin-top:6px;text-align:left" data-sup="'+esc(c.id)+'" data-nm="'+esc(c.usuario_nome)+'">'+(c.aguardando?'🔴 ':'✅ ')+esc(c.usuario_nome)+' <span class="meta">· '+new Date(c.ultima_em).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+'</span></button>'}).join(""):'<p class="meta">Nenhuma conversa ainda.</p>'}
else if(t==="p"){var n=await sb.rpc("admin_negocios",{p_q:ADM.q,p_status:ADM.st,p_limite:20,p_inicio:ADM.ini});
if(n.error){console.error(n.error);toast("Não foi possível carregar os profissionais.");return}
var L=n.data||[],tot=L.length?Number(L[0].total):0;
h+='<form id="admf" class="admf"><input name="q" maxlength="60" placeholder="Buscar nome, e-mail, cidade" value="'+esc(ADM.q)+'" aria-label="Buscar nome, e-mail, cidade"><select name="st" aria-label="Situação do plano">'+[["","Todos"],["ativo","Ativos"],["pendente","Pendentes"],["vencido","Vencidos"],["suspenso","Suspensos"]].map(function(o){return'<option value="'+o[0]+'"'+(o[0]===ADM.st?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select><button class="btn main" type="submit">Buscar</button></form>';
h+=L.length?L.map(function(x){return'<div class="admc"><b>'+esc(x.nome)+'</b> '+(x.suspenso?'<span class="meta">🚫 suspenso</span>':'<span class="meta">'+esc(x.plano_status)+'</span>')+'<br><span class="meta">'+esc(x.categoria)+' · '+esc(x.cidade)+'<br>Login: '+esc(x.login_email||"—")+'<br>WhatsApp: '+esc(x.whatsapp)+' · Vence: '+esc(admDt(x.plano_vence_em))+' · Último acesso: '+esc(admDt(x.ultimo_acesso))+' · Pagamentos: '+esc(x.pagos)+'</span><div class="actions">'+(x.suspenso?'<button type="button" class="btn" data-ap="'+esc(x.id)+'|reativar">Reativar</button>':'<button type="button" class="btn" data-ap="'+esc(x.id)+'|dar_dias">+30 dias</button><button type="button" class="btn" data-ap="'+esc(x.id)+'|suspender">Suspender</button>')+'</div></div>'}).join(""):'<p class="meta">Nenhum profissional encontrado.</p>';
if(tot>20)h+='<div class="actions"><button type="button" class="btn" data-pg="-20"'+(ADM.ini<=0?" disabled":"")+'>← Anterior</button><button type="button" class="btn" data-pg="20"'+(ADM.ini+20>=tot?" disabled":"")+'>Próxima →</button></div><p class="meta">'+(ADM.ini+1)+"–"+Math.min(ADM.ini+20,tot)+" de "+tot+'</p>'}
else if(t==="g"){var g=await sb.rpc("admin_pagamentos",{p_limite:50});
if(g.error){console.error(g.error);toast("Não foi possível carregar os pagamentos.");return}
var G=g.data||[];h+=G.length?G.map(function(x){return'<div class="admc"><b>'+esc(x.negocio)+'</b> · '+esc(admRs(x.valor_centavos))+' <span class="meta">'+esc(x.status)+' · '+esc(x.provedor)+'<br>'+esc(x.login_email||"—")+' · '+esc(admDt(x.criado_em))+'</span></div>'}).join(""):'<p class="meta">Nenhum pagamento ainda.</p>'}
else{var k=await sb.rpc("admin_cupons"),pb=await sb.rpc("preco_base");
if(k.error){console.error(k.error);toast("Não foi possível carregar os cupons.");return}
var base=pb&&!pb.error&&Number.isInteger(pb.data)?pb.data:PRECO.base;
h+='<h3 class="admh">Valor do plano</h3><form id="admpf" class="admf"><input name="v" inputmode="decimal" value="'+esc((base/100).toFixed(2).replace(".",","))+'" aria-label="Valor mensal em reais"><button class="btn main" type="submit">Salvar valor</button></form><p class="meta">Vale para os próximos pagamentos. Só a conta de suporte pode alterar.</p>';
h+='<h3 class="admh">Novo cupom</h3><form id="admcf" class="admf"><input name="cod" maxlength="30" placeholder="CÓDIGO" required aria-label="Código do cupom"><select name="tipo" aria-label="Tipo de cupom"><option value="desconto">% de desconto no plano</option><option value="dias">Dias grátis</option></select><input name="valor" type="number" min="1" max="365" placeholder="% ou dias" required aria-label="% ou dias"><input name="usos" type="number" min="1" placeholder="Usos" required aria-label="Usos"><button class="btn main" type="submit">Criar cupom</button></form>';
h+='<h3 class="admh">Cupons</h3>'+((k.data||[]).map(function(x){var desc=x.tipo==="desconto",val=desc?x.desconto_pct:x.dias;return'<div class="admc"><b>'+esc(x.codigo)+'</b> · '+(desc?esc(val)+'% de desconto':esc(val)+' dias grátis')+' · '+esc(x.usos)+'/'+esc(x.usos_max)+' usos<br><span class="meta">'+(x.ativo?'Ativo':'Desativado')+(x.expira_em?' · expira '+esc(admDt(x.expira_em)):'')+'</span><form class="admf admce" data-cod="'+esc(x.codigo)+'"><input name="valor" type="number" min="1" max="'+(desc?90:365)+'" value="'+esc(val)+'" aria-label="'+(desc?'Desconto em %':'Dias grátis')+'"><input name="usos" type="number" min="1" value="'+esc(x.usos_max)+'" aria-label="Limite de usos"><button class="btn" type="submit">Salvar</button></form><div class="actions"><button type="button" class="btn" data-ac="'+esc(x.codigo)+'|'+(x.ativo?"0":"1")+'">'+(x.ativo?"Desativar":"Ativar")+'</button></div></div>'}).join("")||'<p class="meta">Nenhum cupom.</p>')}
supBox("Administração",h)}
async function supList(){return admPanel("c")}
async function supOpen(){
if(!sb||!AUTH.user){supBox("Suporte",'<p>Entre na sua conta para conversar com o suporte aqui no site.</p><form id="supf"><label class="fl"><span class="flt">Seu nome</span><input name="n" maxlength="60" placeholder="Só para criar conta"></label><label class="fl"><span class="flt">E-mail</span><input name="email" type="email" autocomplete="username" placeholder="seunome@email.com" required spellcheck="false"></label><label class="fl"><span class="flt">Senha</span><input name="pw" type="password" minlength="8" autocomplete="current-password" required></label><p class="demo cfe" hidden></p><div class="actions"><button class="btn main" type="submit">Entrar</button><button class="btn" type="button" id="supCriar">Criar conta</button></div></form><a class="btn" style="margin-top:10px" href="mailto:'+SUPMAIL+'?subject=Suporte%20P%C3%A1gina%20Amarela">Prefiro escrever por e-mail</a>'+supWaLink());return}
var a=await sb.rpc("sou_suporte");if(a.data===true){await admPanel("c");return}
var c=await sb.from("suporte_conversas").select("id").eq("usuario_id",AUTH.user.id).maybeSingle(),cid=c.data&&c.data.id;
if(c.error){console.error(c.error);toast("Não foi possível abrir o suporte.");return}
if(!cid){var ins=await sb.from("suporte_conversas").insert({usuario_nome:myName()}).select("id").single();
if(ins.error&&ins.error.code==="23505"){c=await sb.from("suporte_conversas").select("id").eq("usuario_id",AUTH.user.id).maybeSingle();cid=c.data&&c.data.id}
else if(ins.error){console.error(ins.error);toast("Não foi possível abrir o suporte.");return}
else cid=ins.data.id}
if(cid)await chatShow(cid,"Suporte Página Amarela",null,false,true)}
$("supBtn").onclick=supOpen;
$("cs").addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-sup]");if(t){chatShow(t.getAttribute("data-sup"),t.getAttribute("data-nm"),null,true,true);return}
if(e.target.id==="supCriar")supSignup(e.target)});
$("cs").addEventListener("submit",function(e){if(e.target.id==="supf"){e.preventDefault();supLogin(e.target)}
if(e.target.id==="admf"){e.preventDefault();ADM.q=e.target.q.value.trim();ADM.st=e.target.st.value;ADM.ini=0;admPanel("p")}
if(e.target.id==="admpf"){e.preventDefault();var v=Math.round(parseFloat(String(e.target.v.value).replace(/\./g,"").replace(",","."))*100);if(!(v>=100)){toast("Digite um valor válido, ex.: 19,90");return}
sb.rpc("admin_preco",{p_centavos:v}).then(function(r){if(r.error){console.error(r.error);toast("Não foi possível salvar o valor.");return}if(r.data!=="ok"){toast(r.data);return}toast("Valor do plano atualizado para "+fmtR(v)+".");loadPreco();admPanel("k")})}
if(e.target.classList&&e.target.classList.contains("admce")){e.preventDefault();var g=e.target;sb.rpc("admin_cupom_editar",{p_codigo:g.getAttribute("data-cod"),p_valor:Number(g.valor.value),p_usos:Number(g.usos.value)}).then(function(r){if(r.error){console.error(r.error);toast("Não foi possível salvar o cupom.");return}if(r.data!=="ok"){toast(r.data);return}toast("Cupom atualizado.");admPanel("k")})}
if(e.target.id==="admcf"){e.preventDefault();var f=e.target;sb.rpc("admin_criar_cupom",{p_codigo:f.cod.value,p_tipo:f.tipo.value,p_valor:Number(f.valor.value),p_usos:Number(f.usos.value)}).then(function(r){if(r.error){console.error(r.error);toast("Não foi possível criar o cupom.");return}
if(r.data!=="ok"){toast(r.data);return}toast("Cupom criado.");admPanel("k")})}});
$("cs").addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-adm],[data-ap],[data-ac],[data-pg]");if(!t||t.disabled)return;
if(t.hasAttribute("data-adm")){ADM.ini=0;admPanel(t.getAttribute("data-adm"));return}
if(t.hasAttribute("data-pg")){ADM.ini=Math.max(0,ADM.ini+Number(t.getAttribute("data-pg")));admPanel("p");return}
if(t.hasAttribute("data-ac")){var c=t.getAttribute("data-ac").split("|");sb.rpc("admin_cupom_ativo",{p_codigo:c[0],p_ativo:c[1]==="1"}).then(function(r){if(r.error||r.data!=="ok"){toast("Não foi possível alterar o cupom.");return}admPanel("k")});return}
var a=t.getAttribute("data-ap").split("|");if(a[1]==="suspender"&&!confirm("Suspender este profissional? Ele sai da busca e não consegue reativar sozinho."))return;
t.disabled=true;sb.rpc("admin_plano",{p_negocio:a[0],p_acao:a[1],p_dias:a[1]==="dar_dias"?30:0}).then(function(r){var d=r.data||{};if(r.error||!d.ok){toast(d.erro||"Não foi possível concluir.");t.disabled=false;return}toast(d.aviso||"Feito.");admPanel("p")})});
async function supLogin(f){if(!sb){cfErr(f,"Sem conexão com o servidor. Recarregue a página.");return}
cfErr(f,"");var b=f.querySelector("button[type=submit]");if(b)b.disabled=true;
var r=await sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.pw.value});
if(b)b.disabled=false;
if(r.error){var t=authErr(r.error);cfErr(f,t==="CONFIRM"?"Confirme seu e-mail antes de entrar. Veja a caixa de entrada e o spam.":t);return}
for(var i=0;i<20&&!AUTH.user;i++)await new Promise(function(ok){setTimeout(ok,150)});
if(AUTH.user)supOpen()}
async function supSignup(t){var f=t.form;if(!f)return;if(!sb){cfErr(f,"Sem conexão com o servidor. Recarregue a página.");return}
var nome=f.n.value.trim(),email=f.email.value.trim();cfErr(f,"");
if(nome.length<2){cfErr(f,"Digite seu nome para criar a conta.");return}
if(!f.email.checkValidity()||!email){cfErr(f,"Digite um e-mail válido.");return}
if(pwMsg(f.pw.value)){cfErr(f,pwMsg(f.pw.value));return}
t.disabled=true;
var r=await sb.auth.signUp({email:email,password:f.pw.value,options:{emailRedirectTo:REDIR,data:{nome:nome,tipo:"cliente"}}});
t.disabled=false;
if(r.error){console.error(r.error);cfErr(f,authErr(r.error));return}
if(r.data.user&&r.data.user.identities&&!r.data.user.identities.length){cfErr(f,"Este e-mail já tem cadastro. Use Entrar ou recupere a senha.");return}
f.innerHTML='<b>Confirme seu e-mail</b><p>Enviamos um link para <b>'+esc(email)+'</b>. Toque nele para ativar a conta e depois toque em Suporte de novo.</p>'}
$("toSignup").onclick=function(){$("lerr").hidden=true;step(1)};
$("logout").onclick=async function(){if(sb)await sb.auth.signOut();else dropMine();window.scrollTo(0,0)};
$("pview").onclick=function(){openP(M.pid)};
$("nf").addEventListener("submit",async function(e){e.preventDefault();var f=e.target,p=find(M.pid),b=f.querySelector("button[type=submit],button:not([type])");
if(!mineOk(p)){toast("Entre na sua conta para salvar.");return}
if((f.ha.value||f.hf.value||f.hd.value)&&(!f.ha.value||!f.hf.value)){toast("Informe a hora de abertura e a de fechamento.");return}
if(f.ha.value&&f.hf.value&&f.hf.value<=f.ha.value){toast("O fechamento precisa ser depois da abertura.");return}
if(b)b.disabled=true;
try{
var c=await sb.from("categorias").select("id").eq("nome",f.c.value).eq("tipo",RAMO).maybeSingle();
if(c.error||!c.data)throw c.error||new Error("categoria");
var up={nome:f.n.value.trim(),categoria_id:c.data.id,cidade:f.cid.value.trim(),descricao:f.d.value.trim(),whatsapp:f.tel.value.replace(/\D/g,""),email:f.email.value.trim(),online:f.on.checked,horario:getHor(f),regiao:f.rg.value.trim()};
if(newCover){var u=await upImg(newCover,"capa");up.capa_url=u.url}
if(!await saveNeg(p,up))throw new Error("update");
p.nome=up.nome;p.cat=f.c.value;p.cidade=up.cidade;p.desc=up.descricao;p.tel=up.whatsapp;p.email=up.email;p.online=up.online;p.horario=up.horario;p.regiao=up.regiao;
if(up.capa_url){p.cover=up.capa_url;newCover=null}
setup();render();fillPanel(p);toast("Alterações salvas ✔");openP(p.id)}
catch(x){console.error(x);toast("Não foi possível salvar. Confira os dados e tente de novo.")}
if(b)b.disabled=false});
/* ---------- Login e cadastro (Supabase Auth) ---------- */
var CFG=window.PA_CONFIG||{},sb=null;
function manterOn(){try{return localStorage.getItem("pa_manter")!=="0"}catch(x){return true}}
function setManter(f){if(f&&f.manter)try{localStorage.setItem("pa_manter",f.manter.checked?"1":"0")}catch(x){}}
/* "Manter conectado": marcado guarda a sessão no aparelho; desmarcado, ela acaba ao fechar o app/navegador */
var STORE={getItem:function(k){try{return localStorage.getItem(k)||sessionStorage.getItem(k)}catch(x){return null}},
setItem:function(k,v){try{if(manterOn()){localStorage.setItem(k,v);sessionStorage.removeItem(k)}else{sessionStorage.setItem(k,v);localStorage.removeItem(k)}}catch(x){}},
removeItem:function(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch(x){}}};
try{if(window.supabase&&CFG.SUPABASE_URL&&CFG.SUPABASE_KEY)sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:STORE}})}catch(x){console.error(x)}
var AUTH={user:null},REDIR=location.origin+location.pathname,RESEND_AT=0,PENDING_EMAIL="",loadingFor=null;
var LINKERR=/error_code=(otp_expired|access_denied)|error=access_denied/.test(location.hash+location.search);if(LINKERR){try{history.replaceState(null,"",location.pathname)}catch(x){}}
var fromLink=/type=(signup|recovery|email|magiclink)|access_token|[?&]code=/.test(location.hash+location.search);
var RECOVERING=/type=recovery/.test(location.hash);
function msg(id,t){var e=$(id);e.textContent=t;e.hidden=!t}
function needSb(id){if(sb)return true;msg(id,"Sem conexão com o servidor. Recarregue a página.");return false}
function authErr(e){var m=String(e&&e.message||"").toLowerCase(),c=e&&e.code||"";
if(c==="email_not_confirmed"||m.indexOf("not confirmed")>-1)return"CONFIRM";
if(m.indexOf("invalid login")>-1)return"E-mail ou senha incorretos.";
if(c==="over_email_send_rate_limit"||m.indexOf("rate limit")>-1||(e&&e.status===429))return"Muitas tentativas. Aguarde alguns minutos e tente de novo.";
if(c==="weak_password"||m.indexOf("weak")>-1||m.indexOf("known to be")>-1||m.indexOf("pwned")>-1)return"Essa senha é muito comum ou já apareceu em vazamentos. Escolha outra, com 8 ou mais caracteres, letras maiúsculas e minúsculas, número e símbolo.";
if(m.indexOf("password")>-1)return"A senha precisa ter 8 ou mais caracteres, com letra minúscula, letra maiúscula, número e símbolo.";
if(m.indexOf("already")>-1)return"Este e-mail já tem cadastro. Entre com sua senha ou recupere a senha.";
if(m.indexOf("fetch")>-1||m.indexOf("network")>-1)return"Sem conexão com o servidor. Verifique a internet e tente de novo.";
return"Não foi possível concluir. Tente de novo em instantes."}
function showConfirm(email){PENDING_EMAIL=email;$("cmail").textContent=email;msg("cmsg","");step(4);window.scrollTo(0,0)}
function dropMine(){rtStop();AUTH.user=null;accUpdate();loadPreco();MYREV={};P=P.filter(function(x){return !x.uid});RES=RES.filter(function(x){return !x.uid});M.pid=null;setup();render();step(0);refreshOpen();loadList()}
async function loadMine(){
var u=AUTH.user,q=await sb.from("negocios").select("*,categorias(nome)").eq("dono_id",u.id).maybeSingle();
if(q.error){console.error(q.error);msg("lerr","Não foi possível carregar seu negócio. Tente de novo.");return false}
var n=q.data,md=u.user_metadata||{};
if(!n){
if(!md.nome||!md.categoria){M.pid=null;return false}
var c=await sb.from("categorias").select("id").eq("nome",md.categoria).eq("tipo",RAMO).maybeSingle();
if(c.error||!c.data){console.error(c.error);return false}
var ins=await sb.from("negocios").insert({dono_id:u.id,nome:md.nome,categoria_id:c.data.id,cidade:md.cidade,whatsapp:md.whatsapp,email:u.email}).select("*,categorias(nome)").single();
if(ins.error&&ins.error.code==="23505")ins=await sb.from("negocios").select("*,categorias(nome)").eq("dono_id",u.id).single();
if(ins.error){console.error(ins.error);return false}
n=ins.data}
var p={id:nid++,dbId:n.id,uid:u.id,nome:n.nome,cat:(n.categorias&&n.categorias.nome)||md.categoria,tipoRamo:n.tipo||"servico",cidade:n.cidade,desc:n.descricao||"",tel:n.whatsapp,email:n.email,r:[],fotos:[],online:!!n.online,pend:n.plano_status!=="ativo",ps:n.plano_status,susp:!!n.suspenso,venc:n.plano_vence_em?new Date(n.plano_vence_em):null,horario:n.horario||"",regiao:n.regiao||"",cover:n.capa_url||fac(n.nome,(n.tipo==="produto"?HUE_P:HUE)[(n.categorias&&n.categorias.nome)||md.categoria]||45)};
var two=await Promise.all([sb.from("fotos").select("id,url,legenda").eq("negocio_id",n.id).order("ordem",{ascending:true}).limit(MAXF),
sb.from("avaliacoes").select("id,nota,autor_nome,texto,resposta,criado_em").eq("negocio_id",n.id).order("criado_em",{ascending:false}).limit(200)]);
var fq=two[0],rq=two[1];
if(!fq.error)p.fotos=(fq.data||[]).map(function(x){return{pasta:"Geral",src:x.url,id:x.id,leg:x.legenda||""}});
if(!rq.error)p.r=(rq.data||[]).map(function(x){return[x.nota,x.autor_nome,x.texto,x.resposta||"",x.id]});
P=P.filter(function(x){return x.dbId!==n.id});P.push(p);M.pid=p.id;setup();render();if(!p.pend)loadList();return true}
async function authEvent(ev,session){
if(ev==="PASSWORD_RECOVERY"){RECOVERING=true;AUTH.user=session&&session.user||null;tab(2);step(6);return}
if(ev==="SIGNED_OUT"){dropMine();return}
if(!session||!session.user||ev==="TOKEN_REFRESHED"||ev==="USER_UPDATED")return;
var u=session.user;
if(loadingFor===u.id)return;
if(AUTH.user&&AUTH.user.id===u.id&&M.pid&&find(M.pid))return;
loadingFor=u.id;AUTH.user=u;accUpdate();
try{var both=await Promise.all([loadMine(),loadMyRevs()]),ok=both[0];refreshOpen();rtStart();loadPreco();
if(!ok&&!RECOVERING&&!(u.user_metadata&&u.user_metadata.categoria)){msg("lerr","Esta é uma conta de cliente. Use a busca para avaliar profissionais.");
if(fromLink){fromLink=false;tab(1);var rt=null;try{rt=localStorage.getItem("pa_ret")}catch(x){}var rp=rt&&P.filter(function(y){return y.dbId===rt})[0];if(rt&&!rp)rp=await loadOne(rt);if(rp)openP(rp.id)}else if(ev==="SIGNED_IN")tab(1);
return}
if(!ok||RECOVERING)return;
var p=find(M.pid);var goHome=ev==="SIGNED_IN"&&!fromLink&&!RECOVERING;
if(p.pend){payInfo(p);if(fromLink)msg("pmsg","E-mail confirmado! Falta ativar o seu plano.");step(2);var pg1=null;try{pg1=localStorage.getItem("pa_pagando")}catch(x){}if(pg1){msg("pmsg","Estamos confirmando o seu pagamento…");pollPlan();checkPlan(false)}}else{fillPanel(p);step(3)}
if(fromLink){tab(2);fromLink=false}else if(goHome){if(p.pend){tab(2);window.scrollTo(0,0)}else tab(1)}}
finally{loadingFor=null}}
if(sb)sb.auth.onAuthStateChange(function(ev,session){setTimeout(function(){authEvent(ev,session).catch(function(x){console.error(x)})},0)});
/* ---------- Conta de cliente que quer anunciar ---------- */
if($("verTermosU"))$("verTermosU").onclick=function(e){e.preventDefault();step(7);window.scrollTo(0,0)};
if($("uf"))$("uf").addEventListener("submit",async function(e){e.preventDefault();var f=e.target;msg("uerr","");if(!needSb("uerr"))return;
var u=AUTH.user;if(!u){msg("uerr","Entre na sua conta para continuar.");return}
var nome=f.n.value.trim(),tel=f.tel.value.replace(/\D/g,"");
if(nome.length<2){msg("uerr","Digite o nome do negócio.");return}
if(!/^\d{10,11}$/.test(tel)){msg("uerr","Digite o WhatsApp com DDD, só números (10 ou 11 dígitos).");return}
if(!f.termos.checked){msg("uerr","Para continuar, aceite os Termos de Uso e a Política de Privacidade.");return}
var b=f.querySelector('button[type="submit"]');b.disabled=true;
var c=await sb.from("categorias").select("id").eq("nome",f.c.value).eq("tipo",RAMO).maybeSingle();
if(c.error||!c.data){b.disabled=false;console.error(c.error);msg("uerr","Escolha a categoria do "+(RAMO==="produto"?"produto":"serviço")+".");return}
var ins=await sb.from("negocios").insert({dono_id:u.id,nome:nome,categoria_id:c.data.id,cidade:f.cid.value.trim(),whatsapp:tel,email:u.email}).select("id").single();
if(ins.error&&ins.error.code!=="23505"){b.disabled=false;console.error(ins.error);msg("uerr","Não foi possível cadastrar agora. Tente de novo em instantes.");return}
var md=await sb.auth.updateUser({data:{aceitou_termos_em:new Date().toISOString(),nome:nome,categoria:f.c.value,cidade:f.cid.value.trim(),whatsapp:tel,tipo:"profissional"}});
if(md.data&&md.data.user)AUTH.user=md.data.user;
var ok=await loadMine();b.disabled=false;loadPreco();
if(!ok){msg("uerr","Não foi possível abrir seu painel. Recarregue a página.");return}
accUpdate();gotoMine();window.scrollTo(0,0)});
/* ---------- Entrar (botão no topo, janela flutuante) ---------- */
function lgOpen(v,note){v=v||"login";var h="";
if(v==="login")h=(note?'<p class="demo">'+esc(note)+'</p>':"")+'<form id="lgf"><label class="fl"><span class="flt">E-mail</span><input name="email" type="email" autocomplete="username" placeholder="seunome@email.com" required spellcheck="false"></label><label class="fl"><span class="flt">Senha</span><input name="pw" type="password" autocomplete="current-password" required></label><label class="chk" style="margin:6px 0"><input type="checkbox" class="spw"> Mostrar senha</label><label class="chk" style="margin:4px 0"><input type="checkbox" name="manter" checked> Manter conectado</label><p class="demo cfe" hidden></p><button class="btn main" type="submit" style="width:100%;margin-top:8px">Entrar</button><button type="button" class="btn" id="lgReenv" hidden style="width:100%;margin-top:8px">Reenviar e-mail de confirmação</button></form><div class="actions" style="margin-top:10px;flex-direction:column"><button type="button" class="btn" data-lg="forgot">Esqueci minha senha</button><button type="button" class="btn" data-lg="signup">Criar conta</button></div>';
else if(v==="forgot")h='<p class="meta">Digite o e-mail da sua conta. Enviaremos um link para criar uma nova senha.</p><form id="lgr"><label class="fl"><span class="flt">E-mail</span><input name="email" type="email" autocomplete="username" placeholder="seunome@email.com" required spellcheck="false"></label><p class="demo cfe" hidden></p><button class="btn main" type="submit" style="width:100%;margin-top:8px">Enviar link</button></form><button type="button" class="btn" data-lg="login" style="margin-top:10px">Voltar</button>';
else h='<div class="actions"><button type="button" class="btn main" data-lg="signup">Sou cliente</button><button type="button" class="btn" data-lg="pro">Sou profissional</button></div><p class="meta" style="margin-top:8px">Conta de cliente: avalie profissionais, favorite e converse pelo site.</p><form id="lgs"><label class="fl"><span class="flt">Seu nome</span><input name="n" maxlength="60" placeholder="Como você quer ser chamado" required></label><label class="fl"><span class="flt">E-mail</span><input name="email" type="email" autocomplete="username" placeholder="seunome@email.com" required spellcheck="false"></label><label class="fl"><span class="flt">Senha</span><input name="pw" type="password" minlength="8" autocomplete="new-password" placeholder="Mínimo de 8 caracteres" required></label><label class="chk" style="margin:6px 0"><input type="checkbox" class="spw"> Mostrar senha</label><p class="demo cfe" hidden></p><button class="btn main" type="button" id="lgsBtn" style="width:100%;margin-top:8px">Criar conta</button></form><p class="meta" style="margin-top:8px">Ao criar a conta você concorda com os Termos e a Política de Privacidade.</p><button type="button" class="btn" data-lg="login" style="margin-top:6px">Já tenho conta: entrar</button>';
supBox(v==="login"?"Entrar":v==="forgot"?"Recuperar senha":"Criar conta",h)}
if($("lgBtn"))$("lgBtn").onclick=function(){lgOpen("login")};
$("cs").addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-lg]");if(t){var v=t.getAttribute("data-lg");if(v==="pro"){$("ch").classList.remove("open");tab(2);step(1);return}lgOpen(v);return}
if(e.target.id==="lgsBtn")supSignup(e.target);
if(e.target.id==="lgReenv"){var f=$("lgf");if(!f||!sb)return;var wait=RESEND_AT-Date.now();if(wait>0){cfErr(f,"Aguarde "+Math.ceil(wait/1000)+" segundos para pedir outro e-mail.");return}
var em=f.email.value.trim();if(!em){cfErr(f,"Digite seu e-mail acima.");return}
sb.auth.resend({type:"signup",email:em,options:{emailRedirectTo:REDIR}}).then(function(r){if(r.error){console.error(r.error);cfErr(f,authErr(r.error));return}
RESEND_AT=Date.now()+60000;cfErr(f,"Enviamos um novo link para "+em+". Use somente este e-mail: os anteriores deixam de valer. Pode levar alguns minutos; veja o spam.");f.querySelector(".cfe").style.color="#1a7f37"})}});
$("cs").addEventListener("submit",async function(e){var f=e.target;
if(f.id==="lgf"){e.preventDefault();if(!sb){cfErr(f,"Sem conexão com o servidor. Recarregue a página.");return}cfErr(f,"");
var b=f.querySelector("button[type=submit]");b.disabled=true;setManter(f);var r=await sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.pw.value});b.disabled=false;
if(r.error){var t=authErr(r.error);cfErr(f,t==="CONFIRM"?"Seu e-mail ainda não foi confirmado. Abra o e-mail MAIS RECENTE que enviamos (veja o spam) ou peça um novo abaixo.":t);var rb=$("lgReenv");if(rb)rb.hidden=t!=="CONFIRM";return}
$("ch").classList.remove("open")}
if(f.id==="lgr"){e.preventDefault();if(!sb){cfErr(f,"Sem conexão com o servidor. Recarregue a página.");return}cfErr(f,"");
var q=await sb.auth.resetPasswordForEmail(f.email.value.trim(),{redirectTo:REDIR});
if(q.error){console.error(q.error);var m=authErr(q.error);if(m.indexOf("Muitas")===0){cfErr(f,m);return}}
cfErr(f,"Se este e-mail tiver cadastro, enviamos um link para criar uma nova senha. Veja também a caixa de spam.");f.querySelector(".cfe").style.color="#1a7f37"}});
/* ---------- Minha conta (topo do site) ---------- */
function avatarUrl(u){var v=u&&u.user_metadata&&u.user_metadata.avatar_url,k=window.PA_CONFIG.SUPABASE_URL+"/storage/v1/object/public/avatares/";return typeof v==="string"&&v.indexOf(k)===0&&v.indexOf('"')<0&&v.indexOf("'")<0&&v.indexOf("<")<0?v:""}
function avatarHtml(u,sz){var a=avatarUrl(u);return a?'<img src="'+esc(a)+'" alt="" width="'+sz+'" height="'+sz+'" style="width:'+sz+'px;height:'+sz+'px;border-radius:50%;object-fit:cover;vertical-align:middle">':'<span style="display:inline-flex;width:'+sz+'px;height:'+sz+'px;border-radius:50%;background:#1D2433;color:#FFC800;align-items:center;justify-content:center;font-weight:700;vertical-align:middle">'+esc((myName().charAt(0)||"?").toUpperCase())+'</span>'}
function accUpdate(){var b=$("acc"),lb=$("lgBtn");if(lb)lb.hidden=!!AUTH.user;if(!b)return;var u=AUTH.user;if(!u){b.hidden=true;return}if($("lgf")&&$("ch").classList.contains("open"))$("ch").classList.remove("open");b.hidden=false;b.innerHTML=avatarHtml(u,26)+' <span>'+esc(myName().split(" ")[0].slice(0,14))+'</span>'}
function readAvatar(file,cb){var fr=new FileReader();fr.onerror=function(){cb(null)};fr.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){var m=Math.min(im.width,im.height),c=document.createElement("canvas");c.width=c.height=320;c.getContext("2d").drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,320,320);cb(c.toDataURL("image/jpeg",.85))};im.src=fr.result};fr.readAsDataURL(file)}
async function avatarSet(dataUrl){var u=AUTH.user;if(!u||!sb)return;var old=avatarUrl(u),k="/object/public/avatares/",blob=await toBlob(dataUrl),path=u.id+"/avatar-"+Date.now()+".jpg";
var up=await sb.storage.from("avatares").upload(path,blob,{contentType:"image/jpeg"});if(up.error){console.error(up.error);accMsg("Não foi possível enviar a foto.");return}
var url=sb.storage.from("avatares").getPublicUrl(path).data.publicUrl,r=await sb.auth.updateUser({data:{avatar_url:url}});
if(r.error){console.error(r.error);accMsg("Não foi possível salvar a foto.");await sb.storage.from("avatares").remove([path]);return}
if(r.data&&r.data.user)AUTH.user=r.data.user;
if(old){var i=old.indexOf(k);if(i>-1)sb.storage.from("avatares").remove([decodeURIComponent(old.slice(i+k.length))])}
accUpdate();accOpen();accMsg("Foto atualizada.",true)}
async function avatarDel(){var u=AUTH.user;if(!u||!sb)return;var old=avatarUrl(u),k="/object/public/avatares/",r=await sb.auth.updateUser({data:{avatar_url:""}});
if(r.error){console.error(r.error);accMsg("Não foi possível remover a foto.");return}
if(r.data&&r.data.user)AUTH.user=r.data.user;
if(old){var i=old.indexOf(k);if(i>-1)sb.storage.from("avatares").remove([decodeURIComponent(old.slice(i+k.length))])}
accUpdate();accOpen();accMsg("Foto removida.",true)}
function accOpen(){var u=AUTH.user;if(!u)return;var p=M.pid&&find(M.pid),md=u.user_metadata||{};
var h='<div style="text-align:center;margin:6px 0">'+avatarHtml(u,84)+'<div class="actions" style="justify-content:center;margin-top:8px"><label class="btn up" style="width:auto">'+(avatarUrl(u)?"Trocar foto":"Adicionar foto")+'<input type="file" accept="image/*" id="avIn"></label>'+(avatarUrl(u)?'<button type="button" class="btn" id="avDel">Remover</button>':'')+'</div></div><p class="meta" style="text-align:center">'+(p?"Conta de profissional":"Conta de cliente")+'</p>'
+'<form id="accn" class="admf"><input name="n" maxlength="60" value="'+esc(myName())+'" aria-label="Seu nome" required><button class="btn main" type="submit">Salvar nome</button></form>'
+'<p class="meta" style="margin:8px 0">E-mail: <b>'+esc(u.email||"")+'</b></p>';
if(p)h+='<div class="admc"><b>'+esc(p.nome)+'</b><br><span class="meta">'+esc(p.cat)+' · '+esc(p.cidade)+'<br>Plano: '+(p.susp?"suspenso":esc(p.ps)+(p.venc?" · vence em "+p.venc.toLocaleDateString("pt-BR"):""))+'</span><div class="actions"><button type="button" class="btn main" id="accPainel">Abrir meu painel</button></div></div>';
h+='<h3 style="margin-top:14px">Alterar senha</h3><form id="accp" class="admf"><label class="fl"><span class="flt">Nova senha</span><input name="pw" type="password" minlength="8" autocomplete="new-password" placeholder="Mínimo de 8 caracteres" required></label><label class="fl"><span class="flt">Confirme a nova senha</span><input name="pw2" type="password" minlength="8" autocomplete="new-password" placeholder="Digite a senha de novo" required></label><label class="chk" style="margin:6px 0"><input type="checkbox" class="spw"> Mostrar senha</label><button class="btn" type="submit" style="width:100%">Trocar senha</button></form><p class="demo cfe" id="accm" hidden></p>'
+'<div class="actions" style="margin-top:14px"><button type="button" class="btn" id="accSair">Sair da conta</button></div>';
supBox("Minha conta",h)}
function accMsg(t,ok){var m=$("accm");if(!m)return;m.hidden=!t;m.textContent=t||"";m.style.color=ok?"#1a7f37":""}
if($("acc"))$("acc").onclick=accOpen;
$("cs").addEventListener("click",function(e){var id=e.target&&e.target.id;
if(id==="accPainel"){$("ch").classList.remove("open");gotoMine();window.scrollTo(0,0)}
if(id==="avDel"){avatarDel();return}
if(id==="accSair"){$("ch").classList.remove("open");if(sb)sb.auth.signOut();else dropMine();window.scrollTo(0,0)}});
$("cs").addEventListener("change",function(e){var t=e.target;if(t&&t.id==="avIn"&&t.files&&t.files[0]){var f=t.files[0];if(f.size>15*1024*1024){accMsg("Foto muito grande.");return}readAvatar(f,function(d){if(!d){accMsg("Não foi possível ler a foto.");return}avatarSet(d)})}});
$("cs").addEventListener("submit",function(e){var f=e.target;
if(f.id==="accn"){e.preventDefault();var n=f.n.value.trim().slice(0,60);if(!n||!sb)return;
sb.auth.updateUser({data:{nome:n}}).then(function(r){if(r.error){console.error(r.error);accMsg("Não foi possível salvar o nome.");return}
if(r.data&&r.data.user)AUTH.user=r.data.user;accUpdate();accMsg("Nome salvo.",true)})}
if(f.id==="accp"){e.preventDefault();if(!sb)return;if(pwMsg(f.pw.value)){accMsg(pwMsg(f.pw.value));return}if(f.pw.value!==f.pw2.value){accMsg("As senhas não são iguais. Digite a mesma senha nos dois campos.");return}sb.auth.updateUser({password:f.pw.value}).then(function(r){if(r.error){var t=authErr(r.error);accMsg(t==="CONFIRM"?"Não foi possível trocar a senha.":t);return}f.pw.value="";f.pw2.value="";pwScan(f,true);accMsg("Senha alterada.",true)})}});
/* ---------- Avaliações, respostas e denúncias ---------- */
var MYREV={};
function myName(){var u=AUTH.user,m=u&&u.user_metadata||{};return String(m.nome||(u&&u.email||"").split("@")[0]||"Cliente").slice(0,60)}
function refreshOpen(){if($("ov").classList.contains("open")&&M.cur&&find(M.cur))openP(M.cur,1)}
function reviewBox(p){
if(!p.dbId||p.pend||M.pid===p.id)return"";
if(!AUTH.user)return'<form id="cf" data-id="'+p.id+'" style="margin-top:12px"><b>Entre para avaliar</b><span class="meta">Crie uma conta de cliente ou entre. O e-mail é confirmado uma única vez.</span><label class="fl"><span class="flt">Seu nome</span><input name="n" maxlength="60" placeholder="Só para criar conta"></label><label class="fl"><span class="flt">E-mail</span><input name="email" type="email" autocomplete="username" placeholder="seunome@email.com" required spellcheck="false"></label><label class="fl"><span class="flt">Senha</span><input name="pw" type="password" minlength="8" autocomplete="current-password" required></label><p class="demo cfe" hidden></p><div class="actions"><button class="btn main" type="submit">Entrar</button><button class="btn" type="button" data-signup="1" data-id="'+p.id+'">Criar conta</button></div></form>';
var mid=MYREV[p.dbId],mine=mid?p.r.filter(function(y){return y[4]===mid})[0]:null,sel=mine?mine[0]:5,o="";
for(var k=5;k>=1;k--)o+='<option value="'+k+'"'+(k===sel?' selected':'')+'>'+k+(k===1?' estrela':' estrelas')+'</option>';
return'<form id="f" data-id="'+p.id+'" style="margin-top:12px"><b>'+(mid?'Sua avaliação':'Avalie este profissional')+'</b><span class="meta">Avaliando como '+esc(myName())+'</span><select name="s" aria-label="Nota">'+o+'</select><textarea name="t" rows="2" maxlength="500" placeholder="Conte como foi o serviço" required aria-label="Conte como foi o serviço">'+esc(mine?mine[2]:"")+'</textarea><button class="btn main" type="submit">'+(mid?'Atualizar avaliação':'Enviar avaliação')+'</button><button class="btn" type="button" data-out="1" data-id="'+p.id+'" style="margin-top:6px">Sair da conta</button></form>'}
function repForm(p,k){return'<form id="rpf" data-id="'+p.id+'" data-k="'+k+'" style="margin-top:6px"><select name="m" aria-label="Motivo"><option value="ofensivo">Ofensivo ou desrespeitoso</option><option value="falso">Falso ou enganoso</option><option value="spam">Spam ou propaganda</option><option value="outro">Outro motivo</option></select><textarea name="t" rows="2" maxlength="300" placeholder="Detalhes (opcional)" aria-label="Detalhes (opcional)"></textarea><div class="actions"><button class="btn main" type="submit">Enviar denúncia</button><button class="btn" type="button" data-rpx="1" data-id="'+p.id+'">Cancelar</button></div></form>'}
function revTools(p,x,i){if(!x[4]||!p.dbId)return"";
if(MYREV[p.dbId]===x[4])return'<button type="button" class="btn" style="margin-top:6px" data-delrev="'+i+'" data-id="'+p.id+'">Apagar minha avaliação</button>';
if(p.rep==="a"+i)return repForm(p,"a"+i);
return'<button type="button" class="btn" style="margin-top:6px" data-rep="a'+i+'" data-id="'+p.id+'">Denunciar</button>'}
function reportProfile(p){if(!p.dbId||p.pend||M.pid===p.id)return"";
return'<div style="margin-top:14px">'+(p.rep==="p"?repForm(p,"p"):'<button type="button" class="btn" data-rep="p" data-id="'+p.id+'">Denunciar este perfil</button>')+'</div>'}
async function loadMyRevs(){MYREV={};if(!sb||!AUTH.user)return;
var q=await sb.from("avaliacoes").select("id,negocio_id").eq("user_id",AUTH.user.id).limit(500);
if(q.error){console.error(q.error);return}(q.data||[]).forEach(function(x){MYREV[x.negocio_id]=x.id})}
async function sendReview(p,f){if(!AUTH.user||!sb)return;
var nota=parseInt(f.s.value),texto=f.t.value.trim(),b=f.querySelector("button[type=submit]"),mid=MYREV[p.dbId],r;
if(!texto)return;if(b)b.disabled=true;
if(mid)r=await sb.from("avaliacoes").update({nota:nota,texto:texto}).eq("id",mid).select("id").single();
else r=await sb.from("avaliacoes").insert({negocio_id:p.dbId,user_id:AUTH.user.id,autor_nome:myName(),nota:nota,texto:texto}).select("id").single();
if(b)b.disabled=false;
if(r.error){console.error(r.error);toast(r.error.code==="23505"?"Você já avaliou este profissional.":r.error.code==="42501"?"Você não pode avaliar o próprio negócio.":"Não foi possível enviar a avaliação.");return}
if(mid){var x=p.r.filter(function(y){return y[4]===mid})[0];if(x){x[0]=nota;x[2]=texto}}
else{MYREV[p.dbId]=r.data.id;p.r.unshift([nota,myName(),texto,"",r.data.id])}
toast(mid?"Avaliação atualizada":"Avaliação enviada. Obrigado!");openP(p.id,1);render()}
async function deleteRev(p,i){var x=p.r[i];if(!x||!x[4]||MYREV[p.dbId]!==x[4])return;
if(!confirm("Apagar a sua avaliação?"))return;
var r=await sb.from("avaliacoes").delete().eq("id",x[4]);
if(r.error){console.error(r.error);toast("Não foi possível apagar.");return}
p.r.splice(i,1);delete MYREV[p.dbId];toast("Avaliação apagada");openP(p.id,1);render()}
async function sendReply(p,i,f){if(!mineOk(p))return;var x=p.r[i],t=f.t.value.trim();if(!x||!x[4]||!t)return;
var r=await sb.rpc("responder_avaliacao",{p_id:x[4],p_texto:t});
if(r.error){console.error(r.error);toast("Não foi possível publicar a resposta.");return}
x[3]=t;p.rp=null;openP(p.id,1)}
async function sendReport(p,f){if(!AUTH.user||!sb)return;var k=p.rep,pl;
if(k==="p")pl={tipo:"perfil",negocio_id:p.dbId};else{var x=p.r[parseInt(String(k).slice(1))];if(!x||!x[4])return;pl={tipo:"avaliacao",avaliacao_id:x[4]}}
pl.motivo=f.m.value;pl.detalhe=f.t.value.trim();
var r=await sb.from("denuncias").insert(pl);
if(r.error){console.error(r.error);toast(r.error.code==="23505"?"Você já denunciou isto.":"Não foi possível enviar a denúncia.");return}
p.rep=null;toast("Denúncia enviada. Vamos analisar.");openP(p.id,1)}
function cfErr(f,t){var e=f.querySelector(".cfe");if(e){e.textContent=t;e.hidden=!t}}
async function custLogin(p,f){if(!sb){cfErr(f,"Sem conexão com o servidor. Recarregue a página.");return}
cfErr(f,"");var b=f.querySelector("button[type=submit]");if(b)b.disabled=true;
try{localStorage.setItem("pa_ret",p.dbId)}catch(x){}
var r=await sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.pw.value});
if(b)b.disabled=false;
if(r.error){var t=authErr(r.error);cfErr(f,t==="CONFIRM"?"Confirme seu e-mail antes de entrar. Veja a caixa de entrada e o spam.":t)}}
async function custSignup(p,t){var f=t.form;if(!f)return;if(!sb){cfErr(f,"Sem conexão com o servidor. Recarregue a página.");return}
var nome=f.n.value.trim(),email=f.email.value.trim();cfErr(f,"");
if(nome.length<2){cfErr(f,"Digite seu nome para criar a conta.");return}
if(!f.email.checkValidity()||!email){cfErr(f,"Digite um e-mail válido.");return}
if(pwMsg(f.pw.value)){cfErr(f,pwMsg(f.pw.value));return}
t.disabled=true;try{localStorage.setItem("pa_ret",p.dbId)}catch(x){}
var r=await sb.auth.signUp({email:email,password:f.pw.value,options:{emailRedirectTo:REDIR,data:{nome:nome,tipo:"cliente"}}});
t.disabled=false;
if(r.error){console.error(r.error);cfErr(f,authErr(r.error));return}
if(r.data.user&&r.data.user.identities&&!r.data.user.identities.length){cfErr(f,"Este e-mail já tem cadastro. Use Entrar ou recupere a senha.");return}
f.innerHTML='<b>Confirme seu e-mail</b><p>Enviamos um link para <b>'+esc(email)+'</b>. Toque nele para ativar a conta e volte para avaliar.</p>'}
/* ---------- Gravação do painel do dono (banco + Storage) ---------- */
function toast(t){var d=document.createElement("div");d.setAttribute("role","status");d.style.cssText="position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:12px;z-index:99;max-width:86%;font-size:14px;text-align:center";d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},3500)}
function toBlob(d){return fetch(d).then(function(r){return r.blob()})}
function readImgP(f){return new Promise(function(res){readImg(f,res)})}
async function upImg(dataUrl,prefix){
var blob=await toBlob(dataUrl),path=AUTH.user.id+"/"+prefix+"-"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
var r=await sb.storage.from("fotos").upload(path,blob,{contentType:"image/jpeg"});
if(r.error)throw r.error;
return{path:path,url:sb.storage.from("fotos").getPublicUrl(path).data.publicUrl}}
function pathOf(url){var k="/object/public/fotos/",i=String(url).indexOf(k);return i>-1?decodeURIComponent(String(url).slice(i+k.length)):null}
function mineOk(p){return !!(p&&p.uid&&p.dbId&&sb&&AUTH.user&&AUTH.user.id===p.uid)}
async function saveNeg(p,obj){var r=await sb.from("negocios").update(obj).eq("id",p.dbId);if(r.error){console.error(r.error);return false}return true}
async function addPhotos(p,files){
var room=MAXF-p.fotos.length,list=[].slice.call(files,0,room),ok=0,ini=p.fotos.length;
for(var i=0;i<list.length;i++){
try{var d=await readImgP(list[i]),u=await upImg(d,"foto");
var ins=await sb.from("fotos").insert({negocio_id:p.dbId,url:u.url,ordem:p.fotos.length}).select("id").single();
if(ins.error){await sb.storage.from("fotos").remove([u.path]);throw ins.error}
p.fotos.push({pasta:"Geral",src:u.url,id:ins.data.id});ok++}
catch(x){console.error(x);toast("Não foi possível enviar uma das fotos.");break}}
if(ok){toast(ok+(ok===1?" foto enviada. Escreva uma legenda para ela.":" fotos enviadas. Escreva uma legenda para cada uma."));p.legI=ini}
p.pf="Geral";openP(p.id,1)}
async function removePhoto(p,i){
var f=p.fotos[i];if(!f)return;
var r=await sb.from("fotos").delete().eq("id",f.id);
if(r.error){console.error(r.error);toast("Não foi possível remover a foto.");return}
var path=pathOf(f.src);if(path)await sb.storage.from("fotos").remove([path]);
p.fotos.splice(i,1);openP(p.id,1)}
async function setCover(p,file){
try{var d=await readImgP(file),u=await upImg(d,"capa");
if(!await saveNeg(p,{capa_url:u.url}))throw new Error("capa");
p.cover=u.url;toast("Fachada atualizada");openP(p.id,1);render()}
catch(x){console.error(x);toast("Não foi possível enviar a fachada.")}}
/* ---------- Lista de profissionais (vista negocios_publicos) ---------- */
var LIST={state:"loading",total:0,more:false},ROUTED=false,LTOK=0;
function emptyMsg(){var prod=RAMO==="produto",pl=prod?"vendedores":"profissionais",um=prod?"vendedor":"profissional";
if(LIST.state==="loading")return'<div class="empty">Carregando '+pl+'…</div>';
if(LIST.state==="error")return'<div class="empty">Não foi possível carregar os '+pl+'.<br><button class="btn" id="retry" type="button" style="margin:10px auto 0;max-width:200px">Tentar de novo</button></div>';
if(S.fav)return'<div class="empty">Você ainda não tem favoritos. Toque no coração de um '+um+' para guardar.</div>';
if(!S.q.trim()&&S.cat==="Todos"&&S.city==="Todas"&&!S.min&&!S.on)return'<div class="empty">Ainda não há '+pl+' cadastrados. Toque em "'+(prod?"Quer começar a vender?":"Tem um negócio?")+'" para cadastrar o seu.</div>';
return'<div class="empty">Nenhum resultado. Tente outro '+(prod?"produto":"serviço")+' ou remova um filtro.</div>'}
function dbItems(rows,fotos,revs){
var fotosBy={},by={};
(fotos||[]).forEach(function(x){(fotosBy[x.negocio_id]=fotosBy[x.negocio_id]||[]).push({pasta:"Geral",src:x.url,id:x.id,leg:x.legenda||""})});
(revs||[]).forEach(function(x){(by[x.negocio_id]=by[x.negocio_id]||[]).push([x.nota,x.autor_nome,x.texto,x.resposta||"",x.id])});
return rows.map(function(r){var old=P.filter(function(x){return x.dbId===r.id})[0];
if(old&&old.uid)return old;
var p={id:old?old.id:nid++,dbId:r.id,nome:r.nome,cat:r.categoria,cidade:r.cidade,desc:r.descricao||"",tel:r.whatsapp,email:r.email,online:!!r.online,cover:r.capa_url||fac(r.nome,HUE[r.categoria]||45),r:by[r.id]||[],fotos:fotosBy[r.id]||[],horario:r.horario||"",regiao:r.regiao||""};
P=P.filter(function(x){return x.dbId!==r.id});P.push(p);return p})}
async function fetchDetails(rows){
if(!rows.length)return[];
var ids=rows.map(function(r){return r.id});
var d=await Promise.all([sb.from("fotos").select("id,negocio_id,url,ordem,legenda").in("negocio_id",ids).order("ordem",{ascending:true}).limit(1000),
sb.from("avaliacoes").select("id,negocio_id,nota,autor_nome,texto,resposta,criado_em").in("negocio_id",ids).order("criado_em",{ascending:false}).limit(2000)]);
if(d[0].error)console.error(d[0].error);if(d[1].error)console.error(d[1].error);
return dbItems(rows,d[0].error?[]:d[0].data,d[1].error?[]:d[1].data)}
async function loadOne(dbId){
if(!sb)return null;
try{var q=await sb.rpc("buscar_negocios",{p_ids:[dbId],p_limite:1});
if(q.error||!q.data||!q.data.length)return null;
return (await fetchDetails(q.data))[0]||null}catch(x){console.error(x);return null}}
async function loadCities(){
if(!sb)return;
try{var q=await sb.rpc("cidades_ativas",{p_tipo:RAMO});if(!q.error&&q.data){CITIES=q.data.map(function(x){return typeof x==="string"?x:x.cidade||x.cidades_ativas}).filter(Boolean);setup()}}catch(x){console.error(x)}}
async function loadList(append){
var tok=++LTOK;append=append===true;
LIST.state="loading";if(!append)LIST.more=false;render();
if(!sb){LIST.state="error";render();return}
try{
var args={p_q:S.q.trim().slice(0,80),p_cat:S.cat==="Todos"?null:S.cat,p_cidade:S.city==="Todas"?null:S.city,p_min:S.min||0,p_online:!!S.on,p_ordem:S.sort,p_limite:PAGE,p_inicio:append?RES.length:0,p_tipo:RAMO};
if(S.fav){args.p_ids=FAV.slice(0,50);args.p_limite=50;args.p_inicio=0}
var q=await sb.rpc("buscar_negocios",args);
if(tok!==LTOK)return;
if(q.error){console.error(q.error);LIST.state="error";render();return}
var rows=q.data||[],items=await fetchDetails(rows);
if(tok!==LTOK)return;
if(append){var have={};RES.forEach(function(x){have[x.dbId]=1});RES=RES.concat(items.filter(function(x){return !have[x.dbId]}))}else RES=items;
LIST.total=rows.length?Number(rows[0].total):(append?LIST.total:0);
LIST.more=RES.length<LIST.total;
LIST.state="ok";setup();render();
await loadMyRevs();refreshOpen();
if(!ROUTED){ROUTED=true;route()}
}catch(x){if(tok!==LTOK)return;console.error(x);LIST.state="error";render()}}
document.addEventListener("click",function(e){if(e.target&&e.target.id==="more")loadList(true)});
document.addEventListener("click",function(e){if(e.target&&e.target.id==="retry")loadList()});
setup();render();window.addEventListener("hashchange",route);loadList();loadCities();loadPreco();
/* ---------- App instalável (PWA) ---------- */
if("serviceWorker" in navigator&&location.protocol==="https:")window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})});

(function(){var c=$("chips"),l=$("chipL"),r=$("chipR");if(!c||!l||!r)return;
function go(d){var w=Math.max(160,Math.round(c.clientWidth*.75));try{c.scrollBy({left:d*w,behavior:"smooth"})}catch(e){c.scrollLeft+=d*w}}
l.onclick=function(){go(-1)};r.onclick=function(){go(1)};
c.addEventListener("scroll",chipArrows,{passive:true});window.addEventListener("resize",chipArrows);setTimeout(chipArrows,0)})();

accUpdate();

$("cs").addEventListener("change",function(e){var t=e.target;if(t&&t.classList&&t.classList.contains("spw")&&t.form)[].forEach.call(t.form.querySelectorAll('input[name="pw"],input[name="pw2"]'),function(i){i.type=t.checked?"text":"password"})});

if(LINKERR)setTimeout(function(){lgOpen("login","Esse link de confirmação não vale mais: ele já foi usado ou foi trocado por um e-mail mais novo. Se você já confirmou, entre com seu e-mail e senha. Se não, entre abaixo e peça um novo link.")},600);

/* ---------- Modo claro / escuro ---------- */
(function(){var b=$("tema"),r=document.documentElement;if(!b)return;
var SOL='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
LUA='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
function escuro(){var t=r.getAttribute("data-theme");if(t)return t==="dark";return !!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)}
function pinta(){var d=escuro();b.innerHTML=d?SOL:LUA;b.setAttribute("aria-label",d?"Mudar para o modo claro":"Mudar para o modo escuro");b.title=d?"Modo claro":"Modo escuro"}
var salvo=null;try{salvo=localStorage.getItem("pa_tema")}catch(x){}
if(salvo==="dark"||salvo==="light")r.setAttribute("data-theme",salvo);
b.onclick=function(){var novo=escuro()?"light":"dark";r.setAttribute("data-theme",novo);try{localStorage.setItem("pa_tema",novo)}catch(x){}pinta()};
if(window.matchMedia){var mq=matchMedia("(prefers-color-scheme: dark)");if(mq.addEventListener)mq.addEventListener("change",pinta)}
pinta()})();

/* ---------- Ajude-nos a melhorar (sugestões por e-mail) ---------- */
function sugOpen(){var h='<p class="meta">Conte o que podemos melhorar no app. Sua sugestão chega direto no e-mail da equipe.</p><form id="sugf"><textarea name="t" rows="5" maxlength="1000" placeholder="Escreva sua sugestão" required aria-label="Escreva sua sugestão"></textarea>'
+(AUTH.user?'':'<input name="n" maxlength="60" placeholder="Seu nome (opcional)" aria-label="Seu nome (opcional)"><input name="c" maxlength="120" placeholder="Seu e-mail ou WhatsApp para resposta (opcional)" aria-label="Seu e-mail ou WhatsApp para resposta (opcional)">')
+'<p class="demo cfe" hidden></p><button class="btn main" type="submit">Enviar sugestão</button></form>';supBox("Sugestões",h)}
if($("sugBtn"))$("sugBtn").onclick=sugOpen;
$("cs").addEventListener("submit",async function(e){var f=e.target;if(f.id!=="sugf")return;e.preventDefault();
var t=f.t.value.trim();if(t.length<5){cfErr(f,"Escreva sua sugestão (pelo menos 5 letras).");return}
if(!sb){cfErr(f,"Sem conexão com o servidor. Recarregue a página.");return}
var d={texto:t.slice(0,1000)};if(f.n&&f.n.value.trim())d.nome=f.n.value.trim().slice(0,60);if(f.c&&f.c.value.trim())d.contato=f.c.value.trim().slice(0,120);
var b=f.querySelector("button[type=submit]");b.disabled=true;var r=await sb.from("sugestoes").insert(d);b.disabled=false;
if(r.error){console.error(r.error);cfErr(f,r.error.code==="P0001"?"Muitas sugestões em pouco tempo. Tente de novo mais tarde.":"Não foi possível enviar agora. Tente de novo.");return}
f.reset();cfErr(f,"Obrigado! Sua sugestão foi enviada para a nossa equipe.");f.querySelector(".cfe").style.color="#1a7f37"});
/* Cabeçalho compacto ao rolar a lista */
(function(){var t=document.querySelector(".top");if(!t)return;var on=false;function f(){var y=window.scrollY;if(!on&&y>160){on=true;t.classList.add("mini")}else if(on&&y<40){on=false;t.classList.remove("mini")}}window.addEventListener("scroll",f,{passive:true});f()})();
/* Botão voltar do celular: volta uma tela por vez; na tela inicial pede um segundo toque para sair */
(function(){if(!window.history||!history.pushState)return;
var ultimo=0;
function arma(){try{history.pushState({pa:1},"",location.href)}catch(x){}}
function aberto(id){var e=$(id);return e&&e.classList.contains("open")}
function fecha(id,btn){var b=btn&&$(btn);if(b&&$(id).contains(b))b.click();if(aberto(id))$(id).classList.remove("open")}
function voltaUmaTela(){
  if(aberto("lb")){fecha("lb","lbx");return true}
  if(aberto("ch")){fecha("ch","cx");return true}
  if(aberto("ov")){fecha("ov","x");return true}
  if($("mine")&&!$("mine").hidden){tab(1);return true}
  if(RAMO==="produto"){switchRamo("servico");return true}
  return false}
try{history.replaceState({pa:0},"",location.href)}catch(x){}
arma();
window.addEventListener("popstate",function(e){
  if(e.state&&e.state.pa===1)return;
  if(voltaUmaTela()){arma();return}
  var agora=Date.now();
  if(agora-ultimo<2000){history.back();return}
  ultimo=agora;toast("Toque em voltar de novo para sair");arma()});
})();
