const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const egp=n=>n.toLocaleString("en-US")+" EGP";
let cart=load("ff_cart",{});
const count=()=>{const c=$("#count");if(c)c.textContent=Object.values(cart).reduce((a,b)=>a+b,0)};
$("#menu").onclick=e=>e.target.setAttribute("aria-expanded",$("#nav").classList.toggle("open"));

let fav=load("ff_fav",[]);
const img=(p,u)=>`<img src="${u||p.img}" alt="${p.n}" loading="lazy" onerror="this.onerror=null;this.src='hero-gpu.svg'">`;
const stock=p=>p.s===0?["out","Out of stock"]:p.s<=5?["low",`Only ${p.s} left`]:["stock",`${p.s} in stock`];
function card(p){const st=stock(p);
  return `<article class="card"><a href="product.html?id=${p.id}">${img(p)}<h3>${p.n}</h3></a><div>${p.m}</div><p class="price">${egp(p.p)}</p><p class="${st[0]}">${st[1]}</p>
  <a class="btn alt" href="product.html?id=${p.id}">Details</a> <button class="btn" data-add="${p.id}" ${p.s?"":"disabled"}>Add to cart</button>
  <button class="heart" data-fav="${p.id}" aria-label="Favourite" aria-pressed="${fav.includes(p.id)}">♥</button></article>`;}
const list=$("#list");
function render(){
  const b=list.dataset.brand;
  let a=PRODUCTS.filter(p=>b==="picks"?[0,1,3,9,10,11,12,16].includes(p.id):p.b===b);
  const q=$("#q");
  if(q){
    a=a.filter(p=>p.n.toLowerCase().includes(q.value.toLowerCase())&&(!$("#avail").checked||p.s));
    const s=$("#sort").value;
    if(s) a.sort((x,y)=>s==="low"?x.p-y.p:s==="high"?y.p-x.p:y.s-x.s);
  }
  list.innerHTML=a.map(card).join("")||"<p>No products match. Try another name.</p>";
}
if(list){render();$$("#q,#sort,#avail").forEach(e=>e.oninput=render)}

document.addEventListener("click",e=>{
  const add=e.target.dataset.add, del=e.target.dataset.del;
  if(add){const p=PRODUCTS[add];
    if((cart[add]||0)<p.s){cart[add]=(cart[add]||0)+1;e.target.textContent="Added ✓"}else e.target.textContent="No more stock";}
  if(del){delete cart[del];showCart()}
  if(add||del){save("ff_cart",cart);count()}
});
function showCart(){
  const box=$("#cart");if(!box)return;
  let sum=0;
  box.innerHTML=Object.entries(cart).map(([id,q])=>{const p=PRODUCTS[id];sum+=p.p*q;
    return `<div class="row"><span>${p.n} ${p.m} × ${q}</span><span>${egp(p.p*q)} <button class="btn alt" data-del="${id}">Remove</button></span></div>`}).join("")
    ||'<p>Your cart is empty. <a href="index.html">Browse products</a></p>';
  $("#total").textContent=sum?"Total: "+egp(sum):"";$("#order").hidden=!sum;
}
showCart();count();
if($("#order"))$("#order").onclick=()=>{cart={};save("ff_cart",cart);showCart();count();$("#omsg").textContent="Order placed (demo). No payment was taken."};

const budget=$("#budget");
if(budget){const f=()=>{const v=+budget.value;$("#bout").textContent=egp(v);
  const best=PRODUCTS.filter(p=>p.b!=="parts"&&p.s&&p.p<=v).sort((a,b)=>b.p-a.p)[0];
  $("#bres").textContent=best?`Suggested: ${best.n} ${best.m} for ${egp(best.p)}`:"No card in this budget yet."};budget.oninput=f;f()}

$$("[data-lang]").forEach(b=>b.onclick=()=>{
  const l=b.dataset.lang;$$(".lang").forEach(s=>s.hidden=s.lang!==l);});

async function hash(t){
  if(!crypto.subtle)return btoa(encodeURIComponent(t));
  const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));
  return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
function onForm(id,fn){const f=$(id);if(f)f.onsubmit=async e=>{e.preventDefault();
  f.querySelector(".msg").textContent=await fn(Object.fromEntries(new FormData(f)),f)}}
onForm("#signupf",async(d,f)=>{
  if(d.pw!==d.pw2)return "Passwords do not match.";
  const u=load("ff_users",{}),m=d.email.toLowerCase();
  if(u[m])return "This email already has an account.";
  u[m]={name:d.name,pw:await hash(d.pw)};save("ff_users",u);f.reset();return "Account created. You can sign in now.";
});
onForm("#signinf",async d=>{
  const u=load("ff_users",{})[d.email.toLowerCase()];
  return u&&u.pw===await hash(d.pw)?`Welcome back, ${u.name}!`:"Wrong email or password.";
});
onForm("#contactf",async(d,f)=>{f.reset();return `Thank you ${d.name}. Your message was recorded (demo).`});

document.addEventListener("click",e=>{const t=e.target,f=t.dataset.fav,th=t.closest(".thumb");
  if(f){const i=+f;fav=fav.includes(i)?fav.filter(x=>x!==i):[...fav,i];save("ff_fav",fav);t.setAttribute("aria-pressed",fav.includes(i))}
  if(th)$("#big").src=th.querySelector("img").src;});

const det=$("#detail");
if(det){
  const p=PRODUCTS[+new URLSearchParams(location.search).get("id")]||PRODUCTS[0], st=stock(p), gpu=p.cores;
  const use=p.b==="parts"?"A dependable part to complete or upgrade your computer.":/Used/.test(p.n)?"An older used card for light work and classic games. It is not meant for new heavy titles.":p.p>60000?"Built for 4K, heavy 3D rendering and local AI work.":p.p>25000?"A strong choice for 1440p, video editing and design.":"Good value for 1080p, study and everyday creative work.";
  const rows=[["Memory",p.m],["Price",egp(p.p)]].concat(gpu?[["Shader cores",p.cores],["Memory bus",p.bus+"-bit"],["Board power (reference)",p.w+" W"],["Suggested power supply",p.psu+" W"],["Release year",p.year]]:[]);
  document.title=p.n+" | FrameForge";
  det.innerHTML=`<section class="head"><div><img id="big" src="${p.img}" alt="${p.n}" onerror="this.onerror=null;this.src='hero-gpu.svg'">
  <div class="thumbs">${p.g.length>1?p.g.map(u=>`<button class="thumb" aria-label="Show photo">${img(p,u)}</button>`).join(""):""}</div>
  <p class="note">${p.exact?"Photo of this card family or model.":"Illustrative photo: it shows a different product."}</p></div>
  <div><h1>${p.n}</h1><p>${use}</p><p class="price">${egp(p.p)}</p><p class="${st[0]}">${st[1]}</p><button class="btn" data-add="${p.id}" ${p.s?"":"disabled"}>Add to cart</button></div></section>
  <h2>Specifications</h2><table>${rows.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join("")}</table>
  <h2>Delivery and warranty</h2><details><summary>Delivery</summary><p>Cairo and Giza in 1 to 2 days, other governorates in 2 to 5 days.</p></details><details><summary>Warranty and returns</summary><p>24 months on new products. Used items: 14-day return.</p></details><h2>Visitor reviews</h2><div id="revs"></div><form id="revf"><label>Your name<input name="name" required></label><label>Rating<select name="rate"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></label><label>Review<textarea name="text" required></textarea></label><button class="btn">Post review</button><p class="msg"></p></form>
  <h2>Similar products</h2><div class="grid">${PRODUCTS.filter(x=>x.b===p.b&&x.id!==p.id).sort((a,b)=>Math.abs(a.p-p.p)-Math.abs(b.p-p.p)).slice(0,4).map(card).join("")}</div>`;
  const key="ff_rev"+p.id, show=()=>{$("#revs").innerHTML=load(key,[]).map(r=>`<div class="row"><span><b>${clean(r.name)}</b>: ${clean(r.text)}</span><span>${"★".repeat(+r.rate)}</span></div>`).join("")||"<p>No reviews yet. Write the first one.</p>"};
  show();
  onForm("#revf",async(d,f)=>{save(key,[d,...load(key,[])]);f.reset();show();return "Review saved in this browser."});
}
function clean(t){const d=document.createElement("div");d.textContent=t;return d.innerHTML}

const c1=$("#c1");
if(c1){const c2=$("#c2"),g=PRODUCTS.filter(p=>p.cores);
  c1.innerHTML=c2.innerHTML=g.map(p=>`<option value="${p.id}">${p.n}</option>`).join("");c2.value=11;
  const run=()=>{const a=PRODUCTS[c1.value],b=PRODUCTS[c2.value];
    $("#ctable").innerHTML=`<table>${[["","n"],["Memory","m"],["Price (EGP)","p"],["Shader cores","cores"],["Bus (bit)","bus"],["Power (W)","w"],["Supply (W)","psu"],["Year","year"],["In stock","s"]].map(([l,k])=>`<tr><th>${l}</th><td>${a[k]}</td><td>${b[k]}</td></tr>`).join("")}</table><p class="note">Core counts from different brands cannot be compared directly.</p>`};
  c1.onchange=c2.onchange=run;run();}

// photo fallback and lightbox
document.addEventListener("error",e=>{const i=e.target;if(i.tagName==="IMG"&&!i.dataset.f){i.dataset.f=1;i.src="hero-gpu.svg"}},true);
document.addEventListener("click",e=>{const t=e.target;
  if(t.closest(".thumbs")&&t.tagName==="IMG")$("#big").src=t.src;
  else if(t.matches(".gal img,#big")){const d=document.createElement("dialog");d.innerHTML=`<img src="${t.src}" alt="${t.alt}"><form method="dialog"><button class="btn">Close</button></form>`;document.body.append(d);d.onclose=()=>d.remove();d.showModal()}});
if($("#build")){
  const gpus=PRODUCTS.filter(p=>p.cores),opts=a=>a.map(p=>`<option value="${p.id}">${p.n} ${p.m}</option>`).join("");
  const groups=[gpus.filter(p=>p.s),PRODUCTS.filter(p=>p.n.includes("Supply")),PRODUCTS.filter(p=>p.n.includes("Case"))];
  $("#build").innerHTML=groups.map((g,i)=>`<label>${["Graphics card","Power supply","Case"][i]} <select>${opts(g)}</select></label>`).join("");
  const S=$$("#build select"),upd=()=>{const [g,s,c]=[...S].map(x=>PRODUCTS[x.value]);
    const need=Math.ceil((+g.w+250)*1.3/50)*50,have=parseInt(s.n.match(/\d+/)[0]);
    $("#btotal").textContent="Total: "+egp(g.p+s.p+c.p);
    $("#psu").textContent=`Suggested power supply: at least ${need}W. ${have>=need?"Your choice is enough.":"Choose a stronger one."}`;
    $("#badd").dataset.add=g.id};
  S.forEach(x=>x.onchange=upd);upd();
}
