const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const egp=n=>n.toLocaleString("en-US")+" EGP";
let cart=load("ff_cart",{});
const count=()=>{const c=$("#count");if(c)c.textContent=Object.values(cart).reduce((a,b)=>a+b,0)};
$("#menu").onclick=e=>e.target.setAttribute("aria-expanded",$("#nav").classList.toggle("open"));

function card(p){
  const st=p.s===0?["out","Out of stock"]:p.s<=5?["low",`Only ${p.s} left`]:["stock",`${p.s} in stock`];
  return `<article class="card"><img src="${p.img}" alt="${p.n} (illustrative photo)" loading="lazy" onerror="this.onerror=null;this.src='hero-gpu.svg'">
  <h3>${p.n}</h3><div>${p.m}</div><p class="price">${egp(p.p)}</p><p class="${st[0]}">${st[1]}</p>
  <button class="btn" data-add="${p.id}" ${p.s?"":"disabled"}>Add to cart</button></article>`;
}
const list=$("#list");
function render(){
  const b=list.dataset.brand;
  let a=PRODUCTS.filter(p=>b==="picks"?[1,3,5,7,9,14,19,21].includes(p.id):p.b===b);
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
