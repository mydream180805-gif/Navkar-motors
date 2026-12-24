import C from "./config.js";
const W={bill:["New bill","નવું બિલ"],est:["New estimate","નવો અંદાજ"],docs:["History","ઇતિહાસ"],dues:["Credit","ઉધાર"],stock:["Products","માલ"],
name:["Customer name","ગ્રાહકનું નામ"],mobile:["Mobile","મોબાઇલ"],vehicle:["Vehicle number","વાહન નંબર"],product:["Product","વસ્તુ"],search:["Search","શોધો"],
qty:["Qty","નંગ"],mrp:["MRP","એમ.આર.પી."],price:["Price","ભાવ"],disc:["Discount ₹","છૂટ ₹"],amt:["Amount","રકમ"],total:["Total","કુલ"],paid:["Amount received","મળેલ રકમ"],due:["Outstanding","બાકી"],
cash:["Cash","રોકડ"],upi:["UPI","યુ.પી.આઈ."],mixed:["Mixed","મિશ્ર"],credit:["Credit","ઉધાર"],save:["Save","સાચવો"],saved:["Saved","સચવાયું"],print:["Print / PDF","પ્રિન્ટ / PDF"],share:["Share","શેર કરો"],
convert:["Make bill","બિલ બનાવો"],receive:["Receive payment","ચુકવણી લો"],ask:["Amount received (₹)","મળેલ રકમ (₹)"],sure:["Confirm payment of ₹","ચુકવણી પાકી કરો ₹"],
sku:["Code","કોડ"],hsn:["HSN","HSN"],gst:["GST %","GST %"],min:["Minimum stock","ઓછામાં ઓછો સ્ટોક"],stock:["Products","માલ"],have:["Stock","સ્ટોક"],add:["Add stock","સ્ટોક ઉમેરો"],low:["Low stock","ઓછો સ્ટોક"],
email:["Email","ઇમેઇલ"],pass:["Password","પાસવર્ડ"],login:["Sign in","લૉગ ઇન"],out:["Sign out","લૉગ આઉટ"],invoice:["Invoice","બિલ"],estimate:["Estimate","અંદાજ"],
nottax:["NOT A TAX INVOICE","આ ટેક્સ ઇન્વૉઇસ નથી"],incl:["GST included","GST સહિત"],reports:["Reports","રિપોર્ટ"],today:["Today","આજે"],month:["This month","આ મહિને"],sales:["Sales","વેચાણ"],coll:["Collections","વસૂલાત"],exp:["Export CSV","CSV ડાઉનલોડ"],
buy:["Purchases","ખરીદી"],spend:["Expenses","ખર્ચ"],supplier:["Supplier","સપ્લાયર"],cost:["Total cost ₹","કુલ ખરીદ કિંમત ₹"],note:["Details","વિગત"],cancel:["Cancel bill","બિલ રદ કરો"],cancelled:["CANCELLED","રદ કરેલ"],reason:["Reason for cancelling","રદ કરવાનું કારણ"],state:["Statement","ખાતાની વિગત"],date:["Date","તારીખ"],
create:["Create account","નવું ખાતું બનાવો"],forgot:["Forgot password?","પાસવર્ડ ભૂલી ગયા?"],back:["Back to sign in","લૉગ ઇન પર પાછા"],sendlink:["Send reset link","રીસેટ લિંક મોકલો"],newpw:["New password (8+ characters)","નવો પાસવર્ડ (8+ અક્ષર)"],mail:["Check your email","તમારો ઇમેઇલ તપાસો"],pending:["Account created. Waiting for the owner to give access.","ખાતું બની ગયું. માલિકની મંજૂરીની રાહ છે."],
home:["Dashboard","ડેશબોર્ડ"],settings:["Settings","સેટિંગ્સ"],shop:["Shop name","દુકાનનું નામ"],address:["Address","સરનામું"],phone:["Phone","ફોન"],gstin:["GSTIN","GSTIN"],terms:["Terms on bill","બિલની શરતો"],chpw:["Change password","પાસવર્ડ બદલો"],
taxinv:["Tax Invoice","ટેક્સ ઇન્વૉઇસ"],billto:["Bill to","ગ્રાહક"],no:["No.","નં."],taxable:["Taxable value","કરપાત્ર રકમ"],sign:["Authorised signatory","અધિકૃત સહી"],words:["In words","શબ્દોમાં"],pan:["PAN","PAN"],state:["State","રાજ્ય"],upiid:["UPI ID","UPI ID"],bank:["Bank, account and IFSC","બેંક, ખાતું અને IFSC"],
empty:["Nothing here yet","હજુ કંઈ નથી"],fail:["Not saved. Check your entries and connection.","સચવાયું નથી. વિગતો અને ઇન્ટરનેટ તપાસો."],setup:["Add your Supabase URL and key in config.js","config.js માં Supabase URL અને કી ઉમેરો"],
light:["Light","લાઇટ"],dark:["Dark","ડાર્ક"],system:["System","સિસ્ટમ"],language:["Bill language","બિલની ભાષા"],both:["Gujarati + English","ગુજરાતી + English"]};
const $=s=>document.querySelector(s),main=$("main");
const get=(k,d)=>{try{return localStorage[k]??d}catch{return d}},set=(k,v)=>{try{localStorage[k]=v}catch{}};
let L=+get("lang",0),page="home",cart=[],source=null,req=crypto.randomUUID(),db,products=[];
const t=k=>W[k][L],esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const rs=p=>"₹"+(p/100).toFixed(2),paise=v=>Math.round((+v||0)*100);
const q=async p=>{const{data,error}=await p;if(error)throw error;return data};
const table=(h,r)=>r.length?`<div class="wrap"><table><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${r.map(x=>`<tr>${x.map(y=>`<td>${y}</td>`).join("")}</tr>`).join("")}</table></div>`:`<p>${t("empty")}</p>`;
const field=(id,k,type="text")=>`<input id="${id}" type="${type}" placeholder="${t(k)}" aria-label="${t(k)}">`;
const mq=matchMedia("(prefers-color-scheme: dark)");
function theme(){const m=get("theme","system");document.documentElement.dataset.theme=m=="system"?(mq.matches?"dark":"light"):m}
mq.onchange=theme;
function chrome(){$("#lang").value=L;document.documentElement.lang=L?"gu":"en";
$("#theme").innerHTML=["system","light","dark"].map(m=>`<option value="${m}">${t(m)}</option>`).join("");$("#theme").value=get("theme","system");theme()}
let draft={};
const keep=()=>main.querySelectorAll("input[id],select[id]").forEach(e=>draft[e.id]=e.value);
const restore=()=>Object.entries(draft).forEach(([k,v])=>{const e=$("#"+k);if(e)e.value=v});
$("#theme").onchange=e=>{set("theme",e.target.value);theme()};
$("#lang").onchange=e=>{keep();L=+e.target.value;set("lang",L);chrome();render()};

const recoveryHash=location.hash.includes("type=recovery");
let mode="site",recovery=recoveryHash;
function auth(m){
 if(m=="site"){landing();return}
 mode=m;$("nav").innerHTML="";
 const title={login:"login",up:"create",forgot:"forgot",new:"newpw"}[m],btn={login:"login",up:"create",forgot:"sendlink",new:"save"}[m];
 main.innerHTML=`<div class="login"><aside><img src="logo.jpg" alt="Navkar Motors"></aside><form class="auth"><h2>${t(title)}</h2>
 ${m!="new"?`<input id="em" type="email" required autocomplete="email" placeholder="${t("email")}">`:""}
 ${m!="forgot"?`<input id="pw" type="password" required ${m=="login"?"":'minlength="8"'} autocomplete="${m=="login"?"current-password":"new-password"}" placeholder="${t(m=="new"?"newpw":"pass")}">`:""}
 <button class="p">${t(btn)}</button><p id="msg" role="status"></p>
 ${m=="login"?`<button type="button" data-m="forgot">${t("forgot")}</button><button type="button" data-m="up">${t("create")}</button><button type="button" data-m="site">← ${L?"વેબસાઇટ":"Website"}</button>`:m=="new"?"":`<button type="button" data-m="login">${t("back")}</button>`}</form></div>`;
 main.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>auth(b.dataset.m));
 $("form").onsubmit=async e=>{e.preventDefault();const b=$("form .p");b.disabled=true;
  const email=$("#em")?.value,password=$("#pw")?.value,url=location.origin+location.pathname;
  const{data,error}=m=="login"?await db.auth.signInWithPassword({email,password}):m=="up"?await db.auth.signUp({email,password,options:{emailRedirectTo:url}}):
   m=="forgot"?await db.auth.resetPasswordForEmail(email,{redirectTo:url}):await db.auth.updateUser({password});
  b.disabled=false;
  if(error){$("#msg").textContent=error.message;return}
  if(m=="forgot"||m=="up"&&!data.session){$("#msg").textContent=t("mail");return}
  recovery=false;mode="site";render()};
}
function landing(){
 mode="site";$("nav").innerHTML="";const x=(e,g)=>L?g:e,s=C.shop;
 main.innerHTML=`<div class="site"><section class="hero"><img src="logo.jpg" alt="Navkar Motors"><div><h1>${x("Mahindra spare parts shop","મહિન્દ્રા સ્પેર પાર્ટ્સની દુકાન")}</h1><p>${x("Parts for your Mahindra vehicle, with clear bills and estimates.","તમારી મહિન્દ્રા ગાડીના પાર્ટ્સ, સ્પષ્ટ બિલ અને અંદાજ સાથે.")}</p><button class="p" data-go>${t("login")}</button> <a class="btn" href="#contact">${x("Contact us","સંપર્ક કરો")}</a></div></section>
 <div class="marquee"><span>${"BOLERO • SCORPIO • THAR • XUV700 • XUV300 • PIK-UP • ".repeat(4)}</span></div>
 <h2>${x("What we do","અમારી સેવા")}</h2><div class="cards">${[["stock",x("Spare parts","સ્પેર પાર્ટ્સ"),x("Ask us about availability for your model.","તમારા મોડલ માટે ઉપલબ્ધતા પૂછો.")],["est",x("Estimates","અંદાજ"),x("Know the price before you buy.","ખરીદતા પહેલાં ભાવ જાણો.")],["bill",x("Clear bills","સ્પષ્ટ બિલ"),x("Printed or shared to your phone.","પ્રિન્ટ અથવા ફોન પર.")]].map(([i,a,b])=>`<article>${icon(i)}<h3>${a}</h3><p>${b}</p></article>`).join("")}</div>
 <section id="contact" class="contact"><h2>${x("Visit or call us","મુલાકાત લો અથવા ફોન કરો")}</h2><div id="ci"></div></section>
 <footer>© ${new Date().getFullYear()} ${esc(s.name)}</footer></div>`;
 main.querySelector("[data-go]").onclick=()=>auth("login");
 const see=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add("in")),{threshold:.15});
 main.querySelectorAll("article,.contact").forEach(e=>see.observe(e));
 const show=c=>{const tel=String(c.phone||"").replace(/\D/g,"");$("#ci")&&($("#ci").innerHTML=(c.address?`<p>${esc(c.address)}</p><a class="btn" target="_blank" rel="noopener" href="https://maps.google.com/?q=${encodeURIComponent(c.address)}">${x("Directions","રસ્તો")}</a> `:"")+(tel?`<a class="btn" href="tel:${tel}">${x("Call","ફોન")} ${esc(c.phone)}</a> <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${tel.length==10?"91"+tel:tel}">WhatsApp</a>`:"")+(c.email?`<p>${esc(c.email)}</p>`:""))};
 show(s);db.rpc("public_contact").then(({data})=>data&&show({...s,...data}));
}
async function render(){
 if(!db){main.innerHTML=`<p>${t("setup")}</p>`;return}
 const{data:{session}}=await db.auth.getSession();
 if(recovery){auth("new");return}
 if(!session){auth(mode);return}
 const{data:mine}=await db.from("staff").select("user_id");
 if(mine&&!mine.length){$("nav").innerHTML="";main.innerHTML=`<div class="auth"><p>${t("pending")}</p><button id="bye">${t("out")}</button></div>`;$("#bye").onclick=async()=>{await db.auth.signOut();render()};return}
 $("nav").innerHTML=["home","bill","est","docs","dues","stock","buy","spend","reports","settings","out"].map(p=>`<button data-p="${p}" class="${p==page?"on":""}">${icon(p)}<span>${t(p)}</span></button>`).join("");
 $("nav").onclick=async e=>{const p=e.target.closest("button")?.dataset.p;if(!p)return;if(p=="out"){await db.auth.signOut()}else{page=p;reset()}render()};
 const st=await db.from("shop_settings").select("data").maybeSingle();if(st.data)Object.assign(C.shop,st.data.data);
 try{await({home,settings,bill:form,est:form,docs:history,dues,stock,buy,spend,reports})[page]()}catch(e){main.innerHTML=`<p>${esc(e.message)}</p>`}
}
function reset(){cart=[];source=null;draft={};req=crypto.randomUUID()}
const lineAmt=i=>i.qty*i.price-i.discount;

async function form(){
 products=await q(db.from("products").select("*").order("name"));
 main.innerHTML=`<h2>${t(page)}</h2><div class="g">${field("name","name")}${field("mobile","mobile","tel")}${field("vehicle","vehicle")}</div>
 <div class="g"><input id="find" list="pl" placeholder="${t("search")} ${t("product")}"><datalist id="pl">${products.map(p=>`<option value="${esc(p.name)} | ${esc(p.sku)}">`).join("")}</datalist></div><div id="cart"></div>
 ${page=="bill"?`<div class="g">${field("paid","paid","number")}<select id="mode">${["cash","upi","mixed","credit"].map(m=>`<option value="${m}">${t(m)}</option>`).join("")}</select></div>`:""}
 <button class="p" id="save">${t("save")}</button>`;
 restore();
 $("#find").onchange=e=>{const p=products.find(p=>`${p.name} | ${p.sku}`==e.target.value||p.sku==e.target.value);if(!p)return;
  const i=cart.find(i=>i.id==p.id);i?i.qty++:cart.push({id:p.id,name:p.name,mrp:p.mrp,price:p.price,qty:1,discount:0});e.target.value="";drawCart()};
 $("#save").onclick=save;drawCart();
}
function drawCart(){
 const total=cart.reduce((s,i)=>s+lineAmt(i),0);
 $("#cart").innerHTML=table(["product","mrp","price","qty","disc","amt"].map(t),cart.map((i,n)=>[esc(i.name),rs(i.mrp),rs(i.price),
  `<input type="number" min="0" step="1" data-n="${n}" data-f="qty" value="${i.qty}">`,`<input type="number" min="0" data-n="${n}" data-f="discount" value="${i.discount/100}">`,rs(lineAmt(i))]))+`<h3>${t("total")}: ${rs(total)}</h3>`;
 $("#cart").onchange=e=>{const{n,f}=e.target.dataset;cart[n][f]=f=="qty"?Math.floor(+e.target.value):paise(e.target.value);cart=cart.filter(i=>i.qty>0);drawCart()};
}
async function save(e){
 if(!cart.length)return;e.target.disabled=true;
 try{const d=await q(db.rpc("save_doc",{p_request:req,p_kind:page=="bill"?"invoice":"estimate",p_name:$("#name").value,p_mobile:$("#mobile").value.trim(),p_vehicle:$("#vehicle").value,
  p_items:cart.map(i=>({id:i.id,qty:i.qty,discount:i.discount})),p_paid:page=="bill"?paise($("#paid").value):0,p_mode:$("#mode")?.value||"cash",p_source:source}));
  reset();view(d)}catch(x){alert(t("fail")+"\n"+x.message);e.target.disabled=false}
}
function words(n){const a="Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen".split(" "),b="  Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety".split(" ");
 if(n<20)return a[n];if(n<100)return b[Math.floor(n/10)]+(n%10?" "+a[n%10]:"");
 for(const[v,name]of[[1e7,"Crore"],[1e5,"Lakh"],[1e3,"Thousand"],[100,"Hundred"]])if(n>=v)return words(Math.floor(n/v))+" "+name+(n%v?" "+words(n%v):"")}
async function sharer(btn,html,name){
 const box=document.createElement("div");box.style.cssText="position:fixed;left:-9999px;top:0";box.innerHTML=html;document.body.append(box);
 btn.disabled=true;let file;
 try{await document.fonts.ready;const c=await html2canvas(box.firstElementChild,{scale:2,backgroundColor:"#fff"});
  file=new File([await new Promise(r=>c.toBlob(r))],name+".png",{type:"image/png"})}catch{}finally{box.remove()}
 if(!file)return;btn.disabled=false;
 btn.onclick=async()=>{if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:name})}catch{}}else{const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=file.name;a.click()}};
}
function view(d){
 const lang=get("doc","2"),w=k=>lang=="2"?`${W[k][1]} / ${W[k][0]}`:W[k][+lang],s=C.shop;
 const line=i=>i.qty*i.price-i.discount,tax=d.items.reduce((a,i)=>a+Math.round(line(i)*i.gst/(100+i.gst)),0),half=Math.floor(tax/2);
 const info=(k,v)=>v?`<div>${k}: <b>${esc(v)}</b></div>`:"",sum=(k,v)=>`<tr><td>${k}</td><td>${v}</td></tr>`,bill=d.kind=="invoice";
 const html=`<div class="paper"><div class="ph"><img src="logo.jpg" alt=""><div><h1>${esc(s.name)}</h1><div>${esc(s.address)}</div>${info(w("phone"),s.phone)}${info("Email",s.email)}${info("GSTIN",s.gstin)}${info("PAN",s.pan)}${info(w("state"),s.state)}</div></div>
 <div class="title">${bill?w(s.gstin?"taxinv":"invoice"):w("estimate")+" · "+w("nottax")}${d.cancelled_at?" · "+w("cancelled"):""}</div>
 <div class="meta"><div>${w("billto")}<br><b>${esc(d.name)||"—"}</b><br>${esc(d.mobile)}<br>${esc(d.vehicle)}</div><div>${w("no")}: <b>${esc(d.no)}</b><br>${w("date")}: <b>${new Date(d.created_at).toLocaleDateString("en-IN")}</b></div></div>
 ${table(["#",...["product","hsn","qty","mrp","price","disc","gst","amt"].map(w)],d.items.map((i,n)=>[n+1,esc(i.name),esc(i.hsn),i.qty,rs(i.mrp),rs(i.price),rs(i.discount),i.gst+"%",rs(line(i))]))}
 <div class="meta"><div>${w("words")}: <b>${words(Math.floor(d.total/100))} Rupees${d.total%100?" "+words(d.total%100)+" Paise":""} Only</b>${info(w("upiid"),s.upi)}${info(w("bank"),s.bank)}</div>
 <table class="sum">${sum(w("taxable"),rs(d.total-tax))}${sum("CGST",rs(half))}${sum("SGST",rs(tax-half))}${sum("<b>"+w("total")+"</b>","<b>"+rs(d.total)+"</b>")}${bill?sum(w("paid"),rs(d.paid))+sum(w("due"),rs(d.total-d.paid)):""}</table></div>
 <div class="meta foot"><div>${esc(s.terms)}</div><div class="sig">${esc(s.name)}<br><br><br>${w("sign")}</div></div></div>`;
 $("#print").innerHTML=html;
 main.innerHTML=`<p>${esc(d.no)}</p><div class="g"><label>${t("language")}<select id="dl">${[["2",t("both")],["0","English"],["1","ગુજરાતી"]].map(([v,n])=>`<option value="${v}">${n}</option>`).join("")}</select></label><button class="p" id="pr">${t("print")}</button><button id="sh" disabled>${t("share")}</button></div><div class="preview">${html}</div>`;
 $(".preview .paper").style.zoom=Math.min(1,$(".preview").clientWidth/760);
 $("#dl").value=lang;$("#dl").onchange=e=>{set("doc",e.target.value);view(d)};$("#pr").onclick=()=>print();
 sharer($("#sh"),html,d.no);
}
async function history(){
 const docs=await q(db.from("docs").select("*").order("created_at",{ascending:false}).limit(100));
 const used=new Set(docs.map(d=>d.source_id));
 main.innerHTML=`<h2>${t("docs")}</h2>`+table([t("invoice"),t("name"),t("total"),""],docs.map(d=>[esc(d.no),esc(d.name),rs(d.total)+(d.cancelled_at?" · "+t("cancelled"):""),`<button data-v="${d.id}">${t("print")}</button> ${d.kind=="estimate"&&!used.has(d.id)?`<button data-c="${d.id}">${t("convert")}</button>`:""}${d.kind=="invoice"&&!d.cancelled_at?`<button data-k="${d.id}">${t("cancel")}</button>`:""}`]));
 main.querySelectorAll("[data-k]").forEach(b=>b.onclick=async()=>{const why=prompt(t("reason"));if(!why?.trim())return;
  try{await q(db.rpc("cancel_doc",{p_doc:b.dataset.k,p_reason:why}));render()}catch(x){alert(t("fail")+"\n"+x.message)}});
 main.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>view(docs.find(d=>d.id==b.dataset.v)));
 main.querySelectorAll("[data-c]").forEach(b=>b.onclick=async()=>{const d=docs.find(d=>d.id==b.dataset.c);reset();source=d.id;
  const now=await q(db.from("products").select("*"));cart=d.items.map(i=>{const p=now.find(p=>p.id==i.id);return{...i,price:p.price,mrp:p.mrp,discount:Math.min(i.discount,i.qty*p.price)}});
  draft={name:d.name,mobile:d.mobile,vehicle:d.vehicle};page="bill";render()});
}
async function dues(){
 const r=await q(db.from("balances").select("*").order("balance",{ascending:false}));
 main.innerHTML=`<h2>${t("dues")}</h2>`+table(["name","mobile","vehicle","due"].map(t).concat(""),r.map(c=>[esc(c.name),esc(c.mobile),esc(c.vehicle),rs(c.balance),(c.balance>0?`<button data-id="${c.id}">${t("receive")}</button> `:"")+`<button data-s="${c.id}">${t("state")}</button>`]));
 main.querySelectorAll("[data-s]").forEach(b=>b.onclick=async()=>{const c=r.find(c=>c.id==b.dataset.s);
  const l=await q(db.from("ledger").select("*,docs(no)").eq("customer_id",c.id).order("id"));let bal=0;
  const h=`<h2>${esc(C.shop.name)}</h2><h3>${t("state")}: ${esc(c.name)} ${esc(c.mobile)}</h3>`+table(["date","invoice","amt","due"].map(t),l.map(x=>{bal+=x.amount;return[new Date(x.created_at).toLocaleDateString("en-IN"),esc(x.docs?.no),rs(x.amount),rs(bal)]}));
  $("#print").innerHTML=h;main.innerHTML=h+`<button class="p" id="pr">${t("print")}</button> <button id="sh" disabled>${t("share")}</button>`;sharer($("#sh"),`<div class="paper">${h}</div>`,"statement-"+c.mobile);$("#pr").onclick=()=>print()});
 main.querySelectorAll("[data-id]").forEach(b=>{const id=crypto.randomUUID();b.onclick=async()=>{const a=paise(prompt(t("ask")));if(a<=0||!confirm(t("sure")+a/100))return;
  try{await q(db.rpc("receive_payment",{p_request:id,p_customer:b.dataset.id,p_amount:a}));alert(t("saved"));render()}catch(x){alert(t("fail")+"\n"+x.message)}}});
}
async function stock(){
 const r=await q(db.from("products").select("*").order("name"));
 const F=[["name","product"],["sku","sku"],["hsn","hsn"],["gst","gst","number"],["mrp","mrp","number"],["price","price","number"],["min_stock","min","number"]];
 main.innerHTML=`<h2>${t("stock")}</h2><div class="g">${F.map(f=>field(f[0],f[1],f[2])).join("")}<button class="p" id="np">${t("save")}</button></div>`+
 table(["product","sku","price","have"].map(t).concat(""),r.map(p=>[esc(p.name),esc(p.sku),rs(p.price),p.stock+(p.stock<=p.min_stock?` <em class="badge">${t("low")}</em>`:""),`<button data-id="${p.id}">${t("add")}</button>`]));
 $("#np").onclick=async()=>{const o=Object.fromEntries(F.map(f=>[f[0],$("#"+f[0]).value.trim()]));
  o.mrp=paise(o.mrp);o.price=paise(o.price);o.gst=+o.gst;o.min_stock=+o.min_stock;
  try{if(!o.name||!o.sku||o.price<=0)throw Error(t("product")+", "+t("sku")+", "+t("price"));await q(db.from("products").insert(o));render()}catch(x){alert(t("fail")+"\n"+x.message)}};
 main.querySelectorAll("[data-id]").forEach(b=>b.onclick=async()=>{const n=Math.floor(+prompt(t("add")));if(!n)return;
  try{await q(db.rpc("add_stock",{p_product:b.dataset.id,p_qty:n}));render()}catch(x){alert(t("fail")+"\n"+x.message)}});
}
async function buy(){
 const[p,h]=await Promise.all([q(db.from("products").select("id,name").order("name")),q(db.from("purchases").select("*,products(name)").order("created_at",{ascending:false}).limit(100))]);
 main.innerHTML=`<h2>${t("buy")}</h2><div class="g">${field("sup","supplier")}<select id="pid">${p.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select>${field("n","qty","number")}${field("cost","cost","number")}<button class="p" id="go">${t("save")}</button></div>`+
 table(["date","supplier","product","qty","total"].map(t),h.map(x=>[new Date(x.created_at).toLocaleDateString("en-IN"),esc(x.supplier),esc(x.products?.name),x.qty,rs(x.cost)]));
 const id=crypto.randomUUID();
 $("#go").onclick=async()=>{try{await q(db.rpc("add_purchase",{p_id:id,p_supplier:$("#sup").value.trim()||"-",p_product:$("#pid").value,p_qty:Math.floor(+$("#n").value),p_cost:paise($("#cost").value)}));render()}catch(x){alert(t("fail")+"\n"+x.message)}};
}
async function spend(){
 const h=await q(db.from("expenses").select("*").order("created_at",{ascending:false}).limit(100));
 main.innerHTML=`<h2>${t("spend")}</h2><div class="g">${field("note","note")}${field("val","amt","number")}<button class="p" id="go">${t("save")}</button></div>`+table(["date","note","amt"].map(t),h.map(x=>[new Date(x.created_at).toLocaleDateString("en-IN"),esc(x.note),rs(x.amount)]));
 const id=crypto.randomUUID();
 $("#go").onclick=async()=>{const{error}=await db.from("expenses").insert({id,note:$("#note").value.trim(),amount:paise($("#val").value)});
  if(error&&error.code!="23505")alert(t("fail")+"\n"+error.message);else render()};
}
const P={home:"M3 11l9-8 9 8M5 10v10h14V10",bill:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",est:"M5 3h10l4 4v14H5zM9 13h6M12 10v6",docs:"M12 7v5l3 3M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",dues:"M3 6h18v12H3zM3 10h18",stock:"M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10",buy:"M2 6h12v10H2zM14 10h4l3 3v3h-7M6 19h.1M17 19h.1",spend:"M12 3v18M17 7H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6",reports:"M4 20V10M10 20V4M16 20v-7M22 20H2",settings:"M4 7h16M4 17h16M9 4v6M15 14v6",out:"M10 4H4v16h6M15 8l4 4-4 4M19 12H9"};
const icon=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[p]}"/></svg>`;
async function home(){
 const[docs,led,prod]=await Promise.all([all("docs"),all("ledger"),all("products")]);
 const day=new Date().setHours(0,0,0,0),is=x=>new Date(x.created_at)>=day,inv=docs.filter(d=>d.kind=="invoice"&&!d.cancelled_at&&is(d));
 const got=inv.reduce((a,d)=>a+d.paid,0)-led.filter(l=>l.amount<0&&!l.doc_id&&is(l)).reduce((a,l)=>a+l.amount,0);
 const low=prod.filter(p=>p.stock<=p.min_stock);
 main.innerHTML=`<h2>${t("home")}</h2><div class="stats">${[[t("today")+" · "+t("sales"),rs(inv.reduce((a,d)=>a+d.total,0))],[t("today")+" · "+t("coll"),rs(got)],[t("due"),rs(led.reduce((a,l)=>a+l.amount,0))],[t("low"),low.length]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join("")}</div>
 <div class="quick">${["bill","est","dues","stock","buy","spend"].map(p=>`<button data-go="${p}">${icon(p)}<span>${t(p)}</span></button>`).join("")}</div><h2>${t("low")}</h2>`+table(["product","have"].map(t),low.map(p=>[esc(p.name),p.stock]));
 main.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{page=b.dataset.go;reset();render()});
}
async function settings(){
 const F=[["name","shop"],["address","address"],["phone","phone"],["gstin","gstin"],["pan","pan"],["state","state"],["email","email"],["upi","upiid"],["bank","bank"],["terms","terms"]];
 main.innerHTML=`<h2>${t("settings")}</h2><div class="g">${F.map(([f,k])=>`<label>${t(k)}<input id="s_${f}" value="${esc(C.shop[f])}"></label>`).join("")}
 <label>${t("language")}<select id="s_doc">${[["2",t("both")],["0","English"],["1","ગુજરાતી"]].map(([v,n])=>`<option value="${v}">${n}</option>`).join("")}</select></label></div>
 <button class="p" id="s_save">${t("save")}</button> <button id="s_pw">${t("chpw")}</button>`;
 $("#s_doc").value=get("doc","2");$("#s_doc").onchange=e=>set("doc",e.target.value);
 $("#s_save").onclick=async()=>{const data=Object.fromEntries(F.map(([f])=>[f,$("#s_"+f).value.trim()]));
  const{error}=await db.from("shop_settings").upsert({id:1,data});if(error)return alert(t("fail")+"\n"+error.message);Object.assign(C.shop,data);alert(t("saved"))};
 $("#s_pw").onclick=()=>auth("new");
}
async function all(n){let out=[];for(let f=0;;f+=1000){const d=await q(db.from(n).select("*").order("id").range(f,f+999));out=out.concat(d);if(d.length<1000)return out}}
function csv(name,rows){if(!rows.length)return alert(t("empty"));
 const cell=v=>{let x=v&&typeof v=="object"?JSON.stringify(v):String(v??"");if(/^[=+@]|^-(?!\d)/.test(x))x="'"+x;return `"${x.replace(/"/g,'""')}"`};
 const k=Object.keys(rows[0]),money=["total","paid","amount","balance","mrp","price","cost"];
 const body=[k,...rows.map(o=>k.map(c=>money.includes(c)?o[c]/100:o[c]))].map(r=>r.map(cell).join(",")).join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+body],{type:"text/csv"}));a.download=name+".csv";a.click()}
async function reports(){
 const[docs,led,exps]=await Promise.all([all("docs"),all("ledger"),all("expenses")]);
 const now=new Date(),day=new Date(now.getFullYear(),now.getMonth(),now.getDate()),mon=new Date(now.getFullYear(),now.getMonth(),1);
 const row=(k,from)=>{const inv=docs.filter(d=>d.kind=="invoice"&&!d.cancelled_at&&new Date(d.created_at)>=from);
  const got=inv.reduce((a,d)=>a+d.paid,0)-led.filter(l=>l.amount<0&&!l.doc_id&&new Date(l.created_at)>=from).reduce((a,l)=>a+l.amount,0);
  return[t(k),rs(inv.reduce((a,d)=>a+d.total,0)),rs(got),rs(exps.filter(e=>new Date(e.created_at)>=from).reduce((a,e)=>a+e.amount,0))]};
 main.innerHTML=`<h2>${t("reports")}</h2>`+table(["",t("sales"),t("coll"),t("spend")],[row("today",day),row("month",mon)])+
 `<h3>${t("due")}: ${rs(led.reduce((a,l)=>a+l.amount,0))}</h3><h3>${t("exp")}</h3><div class="g">${[["docs","docs"],["ledger","dues"],["balances","name"],["products","stock"],["purchases","buy"],["expenses","spend"]].map(([n,k])=>`<button data-x="${n}">${n=="ledger"?t("credit"):t(k)}</button>`).join("")}</div>`;
 main.querySelectorAll("[data-x]").forEach(b=>b.onclick=async()=>{try{csv(b.dataset.x,await all(b.dataset.x))}catch(x){alert(x.message)}});
}
chrome();
if(C.url&&C.key&&window.supabase){db=window.supabase.createClient(C.url,C.key);
 db.auth.onAuthStateChange(e=>{if(e=="PASSWORD_RECOVERY"){recovery=true;setTimeout(render)}})}
render();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
let ask;const ib=$("#install");
if(matchMedia("(display-mode: standalone)").matches||navigator.standalone)ib.hidden=true;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ask=e});
addEventListener("appinstalled",()=>ib.hidden=true);
ib.onclick=async()=>{if(ask){ask.prompt();await ask.userChoice;ask=null;return}
 alert(L?"iPhone: Safari > Share > Add to Home Screen\nAndroid: Chrome મેનૂ > Install app\nલેપટોપ: Chrome/Edge એડ્રેસ બારમાં Install આઇકન":"iPhone: Safari > Share > Add to Home Screen\nAndroid: Chrome menu > Install app\nLaptop: Install icon in the Chrome/Edge address bar")};
