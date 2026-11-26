/* Kettlewick demo store: all pages are static shells; this file renders content,
   keeps the cart in localStorage and pushes events to dataLayer (GTM) and adobeDataLayer (Adobe Launch). */
const CUR='SGD', fmt=n=>'S$'+n.toFixed(2);
const P=[
 {id:'KW-101',name:'Gooseneck Kettle 0.9L',cat:'Brewing',price:89,a:'#2B4EFF',b:'#FFD23F',d:'Precise pour spout, keeps temperature for 60 minutes.'},
 {id:'KW-102',name:'Burr Hand Grinder',cat:'Grinding',price:64,a:'#15202B',b:'#FFD23F',d:'Steel burrs with 30 grind settings, fits a daypack.'},
 {id:'KW-103',name:'Ceramic Pour-over Dripper',cat:'Brewing',price:28,a:'#FFD23F',b:'#2B4EFF',d:'Glazed ceramic cone for one to two cups.'},
 {id:'KW-104',name:'Brew Scale 0.1g',cat:'Tools',price:42,a:'#7A8CA3',b:'#fff',d:'Built-in timer and flow-rate display.'},
 {id:'KW-105',name:'Double-wall Glass Mugs, set of 2',cat:'Serveware',price:24,a:'#BFD0FF',b:'#2B4EFF',d:'Heat-safe borosilicate glass, 250 ml each.'},
 {id:'KW-106',name:'Paper Filters, 200 pack',cat:'Tools',price:9,a:'#E4E8ED',b:'#7A8CA3',d:'Size 02 cone filters, unbleached.'},
 {id:'KW-107',name:'Stovetop Moka Pot, 3 cup',cat:'Brewing',price:35,a:'#E0553A',b:'#15202B',d:'Aluminium moka pot with a heat-resistant handle.'},
 {id:'KW-108',name:'Cold Brew Pitcher 1.2L',cat:'Serveware',price:31,a:'#1E8E6E',b:'#EEF1F4',d:'Fine mesh filter and an airtight lid.'}];
const CATS=['Brewing','Grinding','Tools','Serveware'];
const $=(s,r=document)=>r.querySelector(s);
const rd=(s,k)=>{try{return JSON.parse(s.getItem(k))}catch(e){return null}};
const wr=(s,k,v)=>{try{s.setItem(k,JSON.stringify(v))}catch(e){}};
let cart=rd(localStorage,'kw_cart')||[];
const page=document.body.dataset.page, qs=new URLSearchParams(location.search);
const lines=()=>cart.map(l=>({p:P.find(x=>x.id===l.id),qty:l.qty})).filter(l=>l.p);
const count=()=>cart.reduce((a,l)=>a+l.qty,0);
const sub=()=>lines().reduce((a,l)=>a+l.p.price*l.qty,0);
const ship=()=>(sub()>=80||!sub())?0:6.9;
const item=(p,q=1)=>({item_id:p.id,item_name:p.name,item_category:p.cat,price:p.price,quantity:q,currency:CUR});
const save=()=>{wr(localStorage,'kw_cart',cart);const c=$('#cc');if(c)c.textContent=count()};

/* ---- tracking: same payload to both data layers, plus an on-page event log ---- */
const logs=[];
function track(event,data={}){
  const e=Object.assign({event},data);
  (window.dataLayer=window.dataLayer||[]).push(e);
  (window.adobeDataLayer=window.adobeDataLayer||[]).push(e);
  logs.unshift(event+' '+JSON.stringify(data));
  const pre=$('#dbg pre');if(pre)pre.textContent=logs.join('\n\n');
}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');setTimeout(()=>el.classList.remove('on'),1800)}

/* ---- chrome ---- */
$('#hdr').innerHTML=`<header><div class="wrap nav"><a class="logo" href="index.html">Kettlewick</a>
<a href="shop.html">Shop all</a><a href="shop.html?cat=Brewing">Brewing</a><a href="shop.html?cat=Grinding">Grinding</a><span class="sp"></span>
<a class="cart-link" href="cart.html">Cart (<span id="cc">${count()}</span>)</a></div></header>`;
$('#ftr').innerHTML=`<footer><div class="wrap"><div>Kettlewick, a demo store for testing tags. No real orders are placed.</div>
<div><a href="shop.html">Shop</a><a href="cart.html">Cart</a><a href="checkout.html">Checkout</a></div></div></footer>
<div id="toast" role="status"></div><div id="dbg"><button type="button">Event log</button><pre></pre></div>`;
$('#dbg button').onclick=()=>$('#dbg').classList.toggle('open');

/* ---- pieces ---- */
const tile=p=>`<div class="tile" style="--a:${p.a};--b:${p.b}"><i></i><b></b></div>`;
const card=p=>`<a class="card" href="product.html?id=${p.id}" data-sel="${p.id}">${tile(p)}<h3>${p.name}</h3><p>${p.cat}</p><span class="pr">${fmt(p.price)}</span></a>`;
const summary=()=>`<div class="panel"><h3 style="margin-top:0">Order summary</h3>${lines().map(l=>`<div class="t"><span>${l.p.name} x ${l.qty}</span><span>${fmt(l.p.price*l.qty)}</span></div>`).join('')}
<div class="t"><span>Shipping</span><span>${ship()?fmt(ship()):'Free'}</span></div><div class="t g"><span>Total</span><span>${fmt(sub()+ship())}</span></div></div>`;
const app=$('#app'), listName=()=>qs.get('cat')||'All products';
const cartItems=()=>lines().map(l=>item(l.p,l.qty));

/* ---- pages ---- */
const views={
home(){
  app.innerHTML=`<div class="wrap"><section class="hero"><div><h1>Better coffee starts at home.</h1>
  <p>Kettles, grinders and drippers picked for daily brewing. Free shipping on orders over S$80.</p>
  <a class="shop-all-btn btn" href="shop.html">Shop all gear</a><a class="btn alt" href="shop.html?cat=Brewing">Browse brewing</a></div>
  <div class="tiles">${P.slice(0,4).map(tile).join('')}</div></section>
  <h2>Bestsellers</h2><div class="grid" id="list">${P.slice(0,4).map(card).join('')}</div>
  <div class="strip"><div><strong>Free shipping over S$80</strong>Delivered in 2 to 4 working days.</div><div><strong>30-day returns</strong>Unused gear goes back, no questions.</div><div><strong>Two-year warranty</strong>On every kettle and grinder.</div></div></div>`;
  track('view_item_list',{item_list_name:'Bestsellers',items:P.slice(0,4).map(p=>item(p))});
},
shop(){
  const c=qs.get('cat'), list=c?P.filter(p=>p.cat===c):P;
  app.innerHTML=`<div class="wrap"><h2 style="margin-top:40px">${c||'All products'}</h2>
  <div class="filters"><a href="shop.html" class="${c?'':'on'}">All</a>${CATS.map(x=>`<a href="shop.html?cat=${x}" class="${x===c?'on':''}">${x}</a>`).join('')}</div>
  <div class="grid" id="list">${list.map(card).join('')}</div></div>`;
  track('view_item_list',{item_list_name:listName(),items:list.map(p=>item(p))});
},
product(){
  const p=P.find(x=>x.id===qs.get('id'))||P[0];
  app.innerHTML=`<div class="wrap"><div class="two"><div class="big">${tile(p)}</div><div><p style="margin:0">${p.cat}</p><h1 style="font-size:44px">${p.name}</h1>
  <div class="price">${fmt(p.price)}</div><p>${p.d}</p><div class="row"><label>Quantity<select id="q">${[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select></label>
  <button class="btn" id="add" type="button" style="margin-bottom:12px">Add to cart</button></div></div></div>
  <h2 style="margin-top:8px">More from ${p.cat}</h2><div class="grid" id="list">${P.filter(x=>x.cat===p.cat&&x!==p).concat(P.filter(x=>x.cat!==p.cat)).slice(0,4).map(card).join('')}</div></div>`;
  $('#add').onclick=()=>add(p,+$('#q').value);
  track('view_item',{currency:CUR,value:p.price,items:[item(p)]});
},
cart(){
  const L=lines();
  app.innerHTML=`<div class="wrap"><h2 style="margin-top:40px">Your cart</h2>`+(L.length?`<div class="cols"><div>${L.map(l=>`<div class="line">${tile(l.p)}
  <div><strong>${l.p.name}</strong><br>${fmt(l.p.price)}<br><button class="link" data-act="rm" data-id="${l.p.id}" type="button">Remove</button></div>
  <div><button data-act="dec" data-id="${l.p.id}" type="button" aria-label="Less">-</button> ${l.qty} <button data-act="inc" data-id="${l.p.id}" type="button" aria-label="More">+</button></div>
  <strong>${fmt(l.p.price*l.qty)}</strong></div>`).join('')}</div><div>${summary()}<p><a class="btn" href="checkout.html" id="go">Go to checkout</a></p></div></div>`
  :`<p>Your cart is empty.</p><p><a class="btn" href="shop.html">Start shopping</a></p>`)+`</div>`;
  if(!document.body.dataset.v){document.body.dataset.v=1;track('view_cart',{currency:CUR,value:sub(),items:cartItems()})}
},
checkout(){
  if(!lines().length){location.replace('cart.html');return}
  app.innerHTML=`<div class="wrap"><h2 style="margin-top:40px">Checkout</h2><div class="cols"><form id="f" class="panel"><label>Email<input name="email" type="email" required></label>
  <label>Full name<input name="name" required></label><label>Address<input name="addr" required></label>
  <label>Card number (any digits work)<input name="card" inputmode="numeric" required></label><button class="btn" type="submit">Place order</button></form>${summary()}</div></div>`;
  track('begin_checkout',{currency:CUR,value:sub(),items:cartItems()});
  $('#f').onsubmit=e=>{e.preventDefault();
    track('add_payment_info',{currency:CUR,value:sub(),payment_type:'card',items:cartItems()});
    wr(sessionStorage,'kw_order',{transaction_id:'KW-'+Date.now().toString().slice(-8),value:+(sub()+ship()).toFixed(2),shipping:ship(),currency:CUR,items:cartItems()});
    location.href='thank-you.html'};
},
'thank-you'(){
  const o=rd(sessionStorage,'kw_order');
  if(!o){app.innerHTML=`<div class="wrap"><h2>No recent order</h2><p><a class="btn" href="shop.html">Back to shop</a></p></div>`;return}
  app.innerHTML=`<div class="wrap"><h1 style="margin-top:56px;font-size:56px">Thanks, your order is in.</h1><p>Order number <strong>${o.transaction_id}</strong>. Total ${fmt(o.value)}.</p><p><a class="btn" href="shop.html">Keep shopping</a></p></div>`;
  if(!o.sent){track('purchase',o);o.sent=1;wr(sessionStorage,'kw_order',o);cart=[];save()}
}};

/* ---- cart actions ---- */
function add(p,q){const l=cart.find(x=>x.id===p.id);l?l.qty+=q:cart.push({id:p.id,qty:q});save();
  track('add_to_cart',{currency:CUR,value:p.price*q,items:[item(p,q)]});toast(p.name+' added to cart')}
document.addEventListener('click',e=>{
  const s=e.target.closest('[data-sel]');
  if(s){const p=P.find(x=>x.id===s.dataset.sel);track('select_item',{item_list_name:page==='home'?'Bestsellers':listName(),items:[item(p)]})}
  const b=e.target.closest('[data-act]');if(!b)return;
  const l=cart.find(x=>x.id===b.dataset.id),p=P.find(x=>x.id===b.dataset.id);
  if(b.dataset.act==='inc'){l.qty++;track('add_to_cart',{currency:CUR,value:p.price,items:[item(p,1)]})}
  if(b.dataset.act==='dec'&&l.qty>1){l.qty--;track('remove_from_cart',{currency:CUR,value:p.price,items:[item(p,1)]})}
  if(b.dataset.act==='rm'){cart=cart.filter(x=>x!==l);track('remove_from_cart',{currency:CUR,value:p.price*l.qty,items:[item(p,l.qty)]})}
  save();views.cart();
});

/* ---- boot ---- */
track('page_view',{page_name:page,page_url:location.href,page_title:document.title});
views[page]();
