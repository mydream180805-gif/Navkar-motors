import C from "./config.js";
const W={bill:["New bill","નવું બિલ"],est:["New estimate","નવો અંદાજ"],docs:["History","ઇતિહાસ"],dues:["Credit","ઉધાર"],stock:["Products","માલ"],
name:["Customer name","ગ્રાહકનું નામ"],mobile:["Mobile","મોબાઇલ"],vehicle:["Vehicle number","વાહન નંબર"],product:["Product","વસ્તુ"],search:["Search","શોધો"],
qty:["Qty","નંગ"],mrp:["MRP","એમ.આર.પી."],price:["Price","ભાવ"],disc:["Discount ₹","છૂટ ₹"],amt:["Amount","રકમ"],total:["Total","કુલ"],paid:["Amount received","મળેલ રકમ"],due:["Outstanding","બાકી"],
cash:["Cash","રોકડ"],upi:["UPI","યુ.પી.આઈ."],mixed:["Mixed","મિશ્ર"],credit:["Credit","ઉધાર"],save:["Save","સાચવો"],saved:["Saved","સચવાયું"],print:["Print / PDF","પ્રિન્ટ / PDF"],share:["WhatsApp","વોટ્સએપ"],
convert:["Make bill","બિલ બનાવો"],receive:["Receive payment","ચુકવણી લો"],ask:["Amount received (₹)","મળેલ રકમ (₹)"],sure:["Confirm payment of ₹","ચુકવણી પાકી કરો ₹"],
sku:["Code","કોડ"],hsn:["HSN","HSN"],gst:["GST %","GST %"],min:["Minimum stock","ઓછામાં ઓછો સ્ટોક"],stock:["Products","માલ"],have:["Stock","સ્ટોક"],add:["Add stock","સ્ટોક ઉમેરો"],low:["Low stock","ઓછો સ્ટોક"],
email:["Email","ઇમેઇલ"],pass:["Password","પાસવર્ડ"],login:["Sign in","લૉગ ઇન"],out:["Sign out","લૉગ આઉટ"],invoice:["Invoice","બિલ"],estimate:["Estimate","અંદાજ"],
nottax:["NOT A TAX INVOICE","આ ટેક્સ ઇન્વૉઇસ નથી"],incl:["GST included","GST સહિત"],reports:["Reports","રિપોર્ટ"],today:["Today","આજે"],month:["This month","આ મહિને"],sales:["Sales","વેચાણ"],coll:["Collections","વસૂલાત"],exp:["Export CSV","CSV ડાઉનલોડ"],
buy:["Purchases","ખરીદી"],spend:["Expenses","ખર્ચ"],supplier:["Supplier","સપ્લાયર"],cost:["Total cost ₹","કુલ ખરીદ કિંમત ₹"],note:["Details","વિગત"],cancel:["Cancel bill","બિલ રદ કરો"],cancelled:["CANCELLED","રદ કરેલ"],reason:["Reason for cancelling","રદ કરવાનું કારણ"],state:["Statement","ખાતાની વિગત"],date:["Date","તારીખ"],
create:["Create account","નવું ખાતું બનાવો"],forgot:["Forgot password?","પાસવર્ડ ભૂલી ગયા?"],back:["Back to sign in","લૉગ ઇન પર પાછા"],sendlink:["Send reset link","રીસેટ લિંક મોકલો"],newpw:["New password (8+ characters)","નવો પાસવર્ડ (8+ અક્ષર)"],mail:["Check your email","તમારો ઇમેઇલ તપાસો"],pending:["Account created. Waiting for the owner to give access.","ખાતું બની ગયું. માલિકની મંજૂરીની રાહ છે."],
empty:["Nothing here yet","હજુ કંઈ નથી"],fail:["Not saved. Check your entries and connection.","સચવાયું નથી. વિગતો અને ઇન્ટરનેટ તપાસો."],setup:["Add your Supabase URL and key in config.js","config.js માં Supabase URL અને કી ઉમેરો"],
light:["Light","લાઇટ"],dark:["Dark","ડાર્ક"],system:["System","સિસ્ટમ"],language:["Bill language","બિલની ભાષા"],both:["Gujarati + English","ગુજરાતી + English"]};
const $=s=>document.querySelector(s),main=$("main");
const get=(k,d)=>{try{return localStorage[k]??d}catch{return d}},set=(k,v)=>{try{localStorage[k]=v}catch{}};
let L=+get("lang",0),page="bill",cart=[],source=null,req=crypto.randomUUID(),db,products=[];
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
let mode="login",recovery=recoveryHash;
function auth(m){
 mode=m;$("nav").innerHTML="";
 const title={login:"login",up:"create",forgot:"forgot",new:"newpw"}[m],btn={login:"login",up:"create",forgot:"sendlink",new:"save"}[m];
 main.innerHTML=`<div class="login"><aside><img src="logo.jpg" alt="Navkar Motors"></aside><form class="auth"><h2>${t(title)}</h2>
 ${m!="new"?`<input id="em" type="email" required autocomplete="email" placeholder="${t("email")}">`:""}
 ${m!="forgot"?`<input id="pw" type="password" required ${m=="login"?"":'minlength="8"'} autocomplete="${m=="login"?"current-password":"new-password"}" placeholder="${t(m=="new"?"newpw":"pass")}">`:""}
 <button class="p">${t(btn)}</button><p id="msg" role="status"></p>
 ${m=="login"?`<button type="button" data-m="forgot">${t("forgot")}</button><button type="button" data-m="up">${t("create")}</button>`:m=="new"?"":`<button type="button" data-m="login">${t("back")}</button>`}</form></div>`;
 main.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>auth(b.dataset.m));
 $("form").onsubmit=async e=>{e.preventDefault();const b=$("form .p");b.disabled=true;
  const email=$("#em")?.value,password=$("#pw")?.value,url=location.origin+location.pathname;
  const{data,error}=m=="login"?await db.auth.signInWithPassword({email,password}):m=="up"?await db.auth.signUp({email,password,options:{emailRedirectTo:url}}):
   m=="forgot"?await db.auth.resetPasswordForEmail(email,{redirectTo:url}):await db.auth.updateUser({password});
  b.disabled=false;
  if(error){$("#msg").textContent=error.message;return}
  if(m=="forgot"||m=="up"&&!data.session){$("#msg").textContent=t("mail");return}
  recovery=false;mode="login";render()};
}
async function render(){
 if(!db){main.innerHTML=`<p>${t("setup")}</p>`;return}
 const{data:{session}}=await db.auth.getSession();
 if(recovery){auth("new");return}
 if(!session){auth(mode);return}
 const{data:mine}=await db.from("staff").select("user_id");
 if(mine&&!mine.length){$("nav").innerHTML="";main.innerHTML=`<div class="auth"><p>${t("pending")}</p><button id="bye">${t("out")}</button></div>`;$("#bye").onclick=async()=>{await db.auth.signOut();render()};return}
 $("nav").innerHTML=["bill","est","docs","dues","stock","buy","spend","reports","out"].map(p=>`<button data-p="${p}" class="${p==page?"on":""}">${t(p)}</button>`).join("");
 $("nav").onclick=async e=>{const p=e.target.dataset.p;if(!p)return;if(p=="out"){await db.auth.signOut()}else{page=p;reset()}render()};
 try{await({bill:form,est:form,docs:history,dues,stock,buy,spend,reports})[page]()}catch(e){main.innerHTML=`<p>${esc(e.message)}</p>`}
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
function view(d){
 const lang=get("doc","2"),w=k=>lang=="2"?`${W[k][1]} / ${W[k][0]}`:W[k][+lang],s=C.shop;
 const gst=d.items.reduce((a,i)=>a+Math.round((i.qty*i.price-i.discount)*i.gst/(100+i.gst)),0);
 $("#print").innerHTML=`<img src="logo.jpg" alt="" width="160"><h2>${esc(s.name)}</h2><p>${esc(s.address)} ${esc(s.phone)} ${s.gstin&&"GSTIN: "+esc(s.gstin)}</p>
 <h3>${w(d.kind)} ${esc(d.no)}</h3>${d.cancelled_at?`<h2>${w("cancelled")}</h2>`:""}${d.kind=="estimate"?`<b>${w("nottax")}</b>`:""}<p>${new Date(d.created_at).toLocaleDateString("en-IN")}<br>${esc(d.name)} ${esc(d.mobile)} ${esc(d.vehicle)}</p>
 ${table(["product","hsn","qty","mrp","price","disc","amt"].map(w),d.items.map(i=>[esc(i.name),esc(i.hsn),i.qty,rs(i.mrp),rs(i.price),rs(i.discount),rs(i.qty*i.price-i.discount)]))}
 <h3>${w("total")}: ${rs(d.total)}</h3><p>${w("incl")}: ${rs(gst)}</p>${d.kind=="invoice"?`<p>${w("paid")}: ${rs(d.paid)}<br>${w("due")}: ${rs(d.total-d.paid)}</p>`:""}<p>${esc(s.terms)}</p>`;
 main.innerHTML=`<p>${t("saved")}: <b>${esc(d.no)}</b></p><div class="g"><label>${t("language")} <select id="dl">${[["2",t("both")],["0","English"],["1","ગુજરાતી"]].map(([v,n])=>`<option value="${v}">${n}</option>`).join("")}</select></label>
 <button class="p" id="pr">${t("print")}</button><button id="wa">${t("share")}</button></div><div class="wrap">${$("#print").innerHTML}</div>`;
 $("#dl").value=lang;$("#dl").onchange=e=>{set("doc",e.target.value);view(d)};$("#pr").onclick=()=>print();
 $("#wa").onclick=()=>open(`https://wa.me/${d.mobile?"91"+d.mobile:""}?text=${encodeURIComponent(`${s.name}\n${w(d.kind)} ${d.no}\n${w("total")}: ${rs(d.total)}`)}`);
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
  $("#print").innerHTML=h;main.innerHTML=h+`<button class="p" id="pr">${t("print")}</button>`;$("#pr").onclick=()=>print()});
 main.querySelectorAll("[data-id]").forEach(b=>{const id=crypto.randomUUID();b.onclick=async()=>{const a=paise(prompt(t("ask")));if(a<=0||!confirm(t("sure")+a/100))return;
  try{await q(db.rpc("receive_payment",{p_request:id,p_customer:b.dataset.id,p_amount:a}));alert(t("saved"));render()}catch(x){alert(t("fail")+"\n"+x.message)}}});
}
async function stock(){
 const r=await q(db.from("products").select("*").order("name"));
 const F=[["name","product"],["sku","sku"],["hsn","hsn"],["gst","gst","number"],["mrp","mrp","number"],["price","price","number"],["min_stock","min","number"]];
 main.innerHTML=`<h2>${t("stock")}</h2><div class="g">${F.map(f=>field(f[0],f[1],f[2])).join("")}<button class="p" id="np">${t("save")}</button></div>`+
 table(["product","sku","price","have"].map(t).concat(""),r.map(p=>[esc(p.name),esc(p.sku),rs(p.price),p.stock+(p.stock<=p.min_stock?` ⚠ ${t("low")}`:""),`<button data-id="${p.id}">${t("add")}</button>`]));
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
