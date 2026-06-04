'use strict';

/* ══ FIREBASE CONFIG ══
   Replace these with your Firebase project values.
   Get them from: https://console.firebase.google.com
   → Project Settings → Your Apps → Firebase SDK snippet
*/
const FB_CONFIG = {
  apiKey: "ABC123xyz...",
  authDomain: "canteenq-12345.firebaseapp.com",
  projectId: "canteenq-12345",
  storageBucket: "canteenq-12345.appspot.com",
  messagingSenderId: "9876543210",
  appId: "1:9876543210:web:abcdef123456"
};
let db = null, fbReady = false;
function initFB() {
  try {
    if (FB_CONFIG.apiKey === 'YOUR_API_KEY') { console.warn('⚠️ Firebase not configured — using local storage.'); return; }
    firebase.initializeApp(FB_CONFIG);  
    db = firebase.firestore();
    fbReady = true;
    console.log('✅ Firebase ready');
  } catch(e) { console.warn('Firebase failed:', e); }
}

async function fbSaveOrder(order) {
  const local = JSON.parse(localStorage.getItem('gnc_orders')||'[]');
  local.unshift(order);
  localStorage.setItem('gnc_orders', JSON.stringify(local.slice(0,50)));
  if (!fbReady || !db) return;
  try { await db.collection('orders').add(order); } catch(e) {}
}

async function fbGetOrders(sid) {
  const local = JSON.parse(localStorage.getItem('gnc_orders')||'[]').filter(o=>o.studentId===sid);
  if (!fbReady || !db) return local;
  try {
    const snap = await db.collection('orders').where('studentId','==',sid).orderBy('createdAt','desc').limit(20).get();
    return snap.docs.map(d=>({...d.data(),id:d.id}));
  } catch(e) { return local; }
}

/* ══ MENU DATA ══ */
const MENU = [
  {id:'m1', name:'Masala Dosa',        price:80,  cat:'Breakfast',emoji:'🥞',rating:'4.3',veg:true,desc:'Crispy dosa with spiced potato filling & chutneys',img:'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m2', name:'Idli (2 pcs)',        price:40,  cat:'Breakfast',emoji:'🫓',rating:'4.5',veg:true,desc:'Soft steamed rice cakes with sambar & coconut chutney',img:'https://images.unsplash.com/photo-1630383249896-424e482df921?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m3', name:'Vada Sambar',         price:35,  cat:'Breakfast',emoji:'🍩',rating:'4.1',veg:true,desc:'Crispy medu vada dunked in hot tangy sambar',img:'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m4', name:'Poha',               price:30,  cat:'Breakfast',emoji:'🍚',rating:'4.0',veg:true,desc:'Flattened rice with onions, peas & spices',img:'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m5', name:'Paneer Butter Masala',price:180, cat:'Lunch',    emoji:'🥘',rating:'4.6',veg:true,desc:'Rich tomato-cream gravy with soft paneer cubes',img:'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m6', name:'Dal Tadka',           price:120, cat:'Lunch',    emoji:'🍲',rating:'4.4',veg:true,desc:'Yellow dal tempered with cumin, garlic & butter',img:'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m7', name:'Jeera Rice',          price:90,  cat:'Lunch',    emoji:'🍚',rating:'4.2',veg:true,desc:'Fragrant basmati rice cooked with cumin seeds',img:'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m8', name:'Butter Naan',         price:45,  cat:'Lunch',    emoji:'🫓',rating:'4.5',veg:true,desc:'Soft oven-baked flatbread brushed with butter',img:'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m9', name:'Rajma Chawal',        price:100, cat:'Lunch',    emoji:'🫘',rating:'4.3',veg:true,desc:'Kidney bean curry over steamed rice — comfort food!',img:'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m10',name:'Fresh Lime Soda',     price:50,  cat:'Snacks',   emoji:'🍹',rating:'4.7',veg:true,desc:'Fizzy lime soda, sweet or salted, ice cold',img:'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m11',name:'Masala Chai',         price:25,  cat:'Snacks',   emoji:'☕',rating:'4.8',veg:true,desc:'Strong ginger-cardamom tea with milk',img:'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m12',name:'Gulab Jamun (2)',     price:60,  cat:'Snacks',   emoji:'🍮',rating:'4.6',veg:true,desc:'Soft milk-solid dumplings in rose sugar syrup',img:'https://images.unsplash.com/photo-1605197788044-9f7b70b2ad4f?w=200&h=180&fit=crop&auto=format&q=80'},
  {id:'m13',name:'Samosa (2 pcs)',      price:30,  cat:'Snacks',   emoji:'🥟',rating:'4.4',veg:true,desc:'Crispy fried pastry stuffed with spiced potatoes',img:'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=200&h=180&fit=crop&auto=format&q=80'},
];

/* ══ STATE ══ */
let cart=[], currentCat='All', searchQ='', user=null, payMethod='upi';
const $=id=>document.getElementById(id);
const fmt=n=>'₹'+n.toFixed(2);
const fi=id=>MENU.find(i=>i.id===id);
const gc=id=>cart.find(c=>c.id===id);

/* ══ TOAST ══ */
function toast(msg, type='default', icon='') {
  const tc=$('toast-container');
  const t=document.createElement('div');
  t.className=`toast ${type}`;
  const ico = icon||(type==='success'?'✓':type==='info'?'ℹ':'🔔');
  t.innerHTML=`${ico} ${msg}`;
  tc.appendChild(t);
  setTimeout(()=>t.remove(),3000);
}

/* ══ NOTIFICATIONS ══ */
async function askNotifs() {
  if(!('Notification' in window)){toast('Notifications not supported','default','😔');return;}
  const p=await Notification.requestPermission();
  if(p==='granted'){
    $('notif-status').textContent='On ✓'; $('notif-status').style.color='var(--green)';
    toast('Notifications enabled!','success');
    new Notification('GNC Canteen 🍽️',{body:"You'll get order updates now!"});
  } else { toast('Enable notifications in browser settings','default','🔕'); }
}
function pushNotif(orderId, total) {
  if(Notification.permission==='granted')
    new Notification('Order Confirmed! 🎉',{body:`Order #${orderId} · ${fmt(total)} · Ready in 15–20 mins`});
}

/* ══ LOGIN ══ */
function doLogin() {
  const name=$('ln').value.trim(), id=$('li').value.trim(), phone=$('lp').value.trim();
  let ok=true;
  const set=(el,err,cond)=>{$(err).classList.toggle('show',!cond);$(el).classList.toggle('err',!cond);if(!cond)ok=false;};
  set('ln','en',name.length>=2); set('li','ei',id.length>=2); set('lp','ep',/^\d{10}$/.test(phone));
  if(!ok)return;
  user={name,id,phone};
  localStorage.setItem('gnc_user',JSON.stringify(user));
  enterApp();
}
function enterApp() {
  $('login-screen').classList.add('gone');
  $('main-app').classList.add('show');
  const ini=user.name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
  $('uav').textContent=ini; $('uname').textContent=user.name.split(' ')[0];
  $('pav').textContent=ini; $('pnm').textContent=user.name; $('pid').textContent='ID: '+user.id;
  if(Notification.permission==='granted'){$('notif-status').textContent='On ✓';$('notif-status').style.color='var(--green)';}
  setTimeout(()=>{if(Notification.permission==='default')toast('Enable notifications for order updates!','info');},2000);
  refreshUI();
}
function logout() {
  if(!confirm('Logout?'))return;
  localStorage.removeItem('gnc_user'); user=null; cart=[];
  $('main-app').classList.remove('show'); $('login-screen').classList.remove('gone'); closeAll();
}

/* ══ CART ══ */
function addToCart(id){const e=gc(id);if(e)e.qty++;else{cart.push({id,qty:1});toast('Added to cart','success');}refreshUI();}
function changeQty(id,d){const l=gc(id);if(!l)return;l.qty+=d;if(l.qty<=0){cart=cart.filter(x=>x.id!==id);toast('Removed','default','🗑️');}refreshUI();}
function sub(){return cart.reduce((s,l)=>{const it=fi(l.id);return s+(it?it.price*l.qty:0);},0);}
function tqty(){return cart.reduce((s,l)=>s+l.qty,0);}

/* ══ RENDER MENU ══ */
function renderMenu() {
  const el=$('menu-list'); el.innerHTML='';
  const q=searchQ.toLowerCase();
  const items=MENU.filter(i=>(currentCat==='All'||i.cat===currentCat)&&(i.name.toLowerCase().includes(q)||i.cat.toLowerCase().includes(q)));
  if(!items.length){el.innerHTML=`<div class="empty-state"><div class="empty-state-icon">🔍</div><p>No items found for "${searchQ}"</p></div>`;return;}
  const grps={};items.forEach(i=>{(grps[i.cat]=grps[i.cat]||[]).push(i);});
  const co=['Breakfast','Lunch','Snacks'];
  (currentCat==='All'?co.filter(c=>grps[c]):[currentCat]).forEach(cat=>{
    if(!grps[cat])return;
    if(currentCat==='All'){const l=document.createElement('div');l.className='grp-label';l.textContent={'Breakfast':'🌅 Breakfast','Lunch':'🍱 Lunch','Snacks':'🧃 Snacks'}[cat];el.appendChild(l);}
    grps[cat].forEach(item=>el.appendChild(mkCard(item)));
  });
}
function mkCard(item){
  const qty=gc(item.id)?.qty||0;
  const c=document.createElement('div');c.className=`food-card ${item.veg?'veg':'nonveg'}`;
  const btn=qty>0?`<div class="qty-ctrl"><button class="qty-btn" data-action="dec" data-id="${item.id}">−</button><span class="qty-num">${qty}</span><button class="qty-btn" data-action="inc" data-id="${item.id}">+</button></div>`:`<button class="add-btn" data-id="${item.id}">ADD</button>`;
  const img=item.img?`<img src="${item.img}" alt="${item.name}" loading="lazy" onload="this.classList.add('loaded');this.closest('.food-img').classList.add('rdy')" onerror="this.style.display='none';this.closest('.food-img').classList.add('rdy')"/><span class="ifb">${item.emoji}</span>`:`<span class="ifb">${item.emoji}</span>`;
  c.innerHTML=`<div class="food-info"><div class="fdot ${item.veg?'veg':'nonveg'}"></div><div class="fname">${item.name}</div><div class="frating">★ ${item.rating}</div><div class="fdesc">${item.desc}</div><div class="fprice">₹${item.price}</div></div><div class="food-img-wrap"><div class="food-img">${img}</div>${btn}</div>`;
  return c;
}

/* ══ RENDER CART ══ */
function renderCart(){
  const el=$('cart-items'),ee=$('cart-empty'),bb=$('bill-box'),sc=$('savings-chip');
  el.innerHTML='';
  if(!cart.length){ee.hidden=false;bb.style.display='none';sc.style.display='none';return;}
  ee.hidden=true;bb.style.display='block';
  cart.forEach(l=>{
    const item=fi(l.id);if(!item)return;
    const r=document.createElement('div');r.className='cir';
    r.innerHTML=`<div class="cil">${item.img?`<img class="cthumb" src="${item.img}" alt="${item.name}" loading="lazy" onerror="this.style.display='none'"/>`:`<span style="font-size:1.4rem">${item.emoji}</span>`}<div><div class="cin">${item.name}</div><div class="cip">${fmt(item.price)} each</div></div></div><div style="display:flex;align-items:center;gap:10px"><div class="qty-ctrl" style="width:80px;height:28px"><button class="qty-btn" style="font-size:1rem" data-action="dec" data-id="${l.id}">−</button><span class="qty-num" style="font-size:.82rem">${l.qty}</span><button class="qty-btn" style="font-size:1rem" data-action="inc" data-id="${l.id}">+</button></div><span class="cit">${fmt(item.price*l.qty)}</span></div>`;
    el.appendChild(r);
  });
  const s=sub();
  $('bsub').textContent=fmt(s);$('btotal').textContent=fmt(s);$('ctotal').textContent=fmt(s)+' →';
  if(s>100){sc.style.display='flex';$('savamt').textContent=fmt(s*.05);}else sc.style.display='none';
}
function updateBar(){
  const qty=tqty(),s=sub();
  const bar=$('cart-bar'),bdg=$('cart-badge');
  if(qty>0){bar.classList.remove('hidden');bdg.classList.add('show');bdg.textContent=qty;$('cbcount').textContent=`${qty} item${qty>1?'s':''}`;$('cbtotal').textContent=fmt(s);}
  else{bar.classList.add('hidden');bdg.classList.remove('show');}
}
function refreshUI(){renderMenu();renderCart();updateBar();}

/* ══ PAYMENT ══ */
function openPayment(){
  if(!cart.length){toast('Add items first!','default','🛒');return;}
  const s=sub();
  $('pay-chip').textContent=fmt(s);
  const upiUrl=`upi://pay?pa=gnc.canteen@upi&pn=GNC+Canteen&am=${s.toFixed(2)}&cu=INR&tn=Canteen+Order`;
  const qel=$('qr-code');qel.innerHTML='';
  try{new QRCode(qel,{text:upiUrl,width:176,height:176,correctLevel:QRCode.CorrectLevel.M});}
  catch(e){qel.innerHTML=`<div style="text-align:center;padding:20px;font-size:.78rem;color:var(--text3)">QR unavailable<br>Use UPI ID below</div>`;}
  $('pay-modal').classList.add('show');
  $('overlay').classList.add('show');
}
async function confirmOrder(){
  const btn=$('pay-now-btn');btn.disabled=true;btn.textContent='Processing…';
  const orderId='GNC'+Date.now().toString().slice(-6);
  const s=sub();
  const order={id:orderId,studentId:user.id,studentName:user.name,studentPhone:user.phone,
    items:cart.map(l=>{const it=fi(l.id);return{id:l.id,name:it?.name,price:it?.price,qty:l.qty,total:(it?.price||0)*l.qty};}),
    total:s,paymentMethod:payMethod,status:'confirmed',createdAt:new Date().toISOString()};
  await fbSaveOrder(order);
  $('pay-modal').classList.remove('show');
  $('suc-oid').textContent='Order #'+orderId;
  $('suc-modal').classList.add('show');
  pushNotif(orderId,s);
  cart=[];btn.disabled=false;btn.textContent='✓ Confirm & Place Order';
  refreshUI();
}

/* ══ ORDERS ══ */
async function showOrders(){
  $('menu-list').style.display='none';$('orders-screen').classList.add('show');
  $('orders-list').innerHTML='<div style="text-align:center;padding:20px;color:var(--text3);font-weight:700">Loading…</div>';
  const orders=await fbGetOrders(user.id);const el=$('orders-list');
  if(!orders.length){el.innerHTML=`<div class="orders-empty"><div class="oe-icon">🍽️</div><p>No orders yet!<br><small>Your orders will appear here</small></p></div>`;return;}
  el.innerHTML='';
  orders.forEach(o=>{
    const c=document.createElement('div');c.className='ocard';
    const preview=o.items.map(i=>`${i.name} ×${i.qty}`).join(', ');
    const date=new Date(o.createdAt).toLocaleString();
    c.innerHTML=`<div class="ocard-hdr"><div><div class="oid">Order #${o.id}</div><div class="odate">${date}</div></div><span class="ostatus confirmed">Confirmed</span></div><div class="opreview">${preview}</div><div class="oftr"><span class="ototal">${fmt(o.total)}</span><button class="reorder-btn" data-items='${JSON.stringify(o.items)}'>Reorder 🔄</button></div>`;
    el.appendChild(c);
  });
  el.querySelectorAll('.reorder-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      JSON.parse(btn.dataset.items).forEach(i=>{const e=gc(i.id);if(e)e.qty+=i.qty;else cart.push({id:i.id,qty:i.qty});});
      showHome();setTimeout(openCart,300);toast('Items added to cart!','success');refreshUI();
    });
  });
}
function showHome(){$('menu-list').style.display='';$('orders-screen').classList.remove('show');}

/* ══ SHEETS ══ */
function openCart(){$('cart-sheet').classList.add('open');$('overlay').classList.add('show');}
function closeCart(){$('cart-sheet').classList.remove('open');if(!$('pay-modal').classList.contains('show'))$('overlay').classList.remove('show');}
function openAdmin(){$('admin-sheet').classList.add('open');$('overlay').classList.add('show');}
function openProfile(){$('profile-sheet').classList.add('open');$('overlay').classList.add('show');}
function closeAll(){['cart-sheet','admin-sheet','profile-sheet'].forEach(id=>$(id)?.classList.remove('open'));$('pay-modal')?.classList.remove('show');$('overlay').classList.remove('show');}

/* ══ PRINT ══ */
function printBill(){
  const saved=JSON.parse(localStorage.getItem('gnc_orders')||'[]');const o=saved[0];
  if(!o){toast('No orders to print yet!','default','🖨️');return;}
  $('pdate').textContent=new Date(o.createdAt).toLocaleString();
  $('pstu').textContent=`Student: ${o.studentName} (${o.studentId})`;
  const tb=document.querySelector('#ptable tbody');tb.innerHTML='';
  o.items.forEach(i=>{const tr=document.createElement('tr');tr.innerHTML=`<td>${i.name} ×${i.qty}</td><td>${fmt(i.total)}</td>`;tb.appendChild(tr);});
  const tr=document.createElement('tr');tr.className='trow';tr.innerHTML=`<td>TOTAL</td><td>${fmt(o.total)}</td>`;tb.appendChild(tr);
  window.print();
}

/* ══ INIT ══ */
document.addEventListener('DOMContentLoaded',()=>{
  initFB();
  const saved=localStorage.getItem('gnc_user');
  if(saved){user=JSON.parse(saved);enterApp();}

  // Login
  $('login-btn').addEventListener('click',doLogin);
  ['ln','li','lp'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter')doLogin();}));

  // Category
  $('category-tabs').addEventListener('click',e=>{const p=e.target.closest('.cat-pill');if(!p)return;currentCat=p.dataset.cat;document.querySelectorAll('.cat-pill').forEach(x=>x.classList.toggle('active',x===p));renderMenu();});

  // Search
  $('search-input').addEventListener('input',e=>{searchQ=e.target.value;renderMenu();});

  // Cart
  $('cart-bar').addEventListener('click',openCart);$('hcart').addEventListener('click',openCart);$('close-cart').addEventListener('click',closeCart);

  // Overlay
  $('overlay').addEventListener('click',()=>closeAll());

  // ADD/QTY
  document.addEventListener('click',e=>{
    const ab=e.target.closest('.add-btn');if(ab?.dataset.id){addToCart(ab.dataset.id);return;}
    const qb=e.target.closest('.qty-btn[data-action]');if(qb?.dataset.id){qb.dataset.action==='inc'?changeQty(qb.dataset.id,1):changeQty(qb.dataset.id,-1);}
  });

  // Checkout
  $('checkout-btn').addEventListener('click',()=>{closeCart();setTimeout(openPayment,200);});

  // Pay method
  document.querySelectorAll('.pay-method').forEach(m=>{m.addEventListener('click',()=>{document.querySelectorAll('.pay-method').forEach(x=>x.classList.remove('sel'));m.classList.add('sel');payMethod=m.dataset.m;});});

  // Copy UPI
  $('copy-upi').addEventListener('click',()=>{navigator.clipboard?.writeText('gnc.canteen@upi');toast('UPI ID copied!','success');});

  // Confirm pay
  $('pay-now-btn').addEventListener('click',confirmOrder);

  // Success done
  $('suc-done').addEventListener('click',()=>{$('suc-modal').classList.remove('show');showOrders();document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));document.querySelector('[data-nav="orders"]').classList.add('active');});

  // Nav
  document.querySelectorAll('.nav-item').forEach(btn=>{btn.addEventListener('click',()=>{document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const n=btn.dataset.nav;if(n==='home')showHome();else if(n==='search'){showHome();setTimeout(()=>$('search-input').focus(),100);}else if(n==='orders')showOrders();else if(n==='profile')openProfile();});});

  // Profile
  $('user-chip').addEventListener('click',openProfile);
  $('notif-row').addEventListener('click',askNotifs);
  $('print-last-btn').addEventListener('click',()=>{closeAll();printBill();});
  $('logout-btn').addEventListener('click',logout);

  // Admin
  $('admin-fab').addEventListener('click',openAdmin);
  $('admin-submit').addEventListener('click',()=>{
    const name=$('fn').value.trim(),price=parseFloat($('fp').value),cat=$('fc').value;
    if(!name||isNaN(price)||price<=0){toast('Fill all fields correctly','default','⚠️');return;}
    MENU.push({id:'u'+Date.now(),name,price,cat,emoji:{Breakfast:'🍳',Lunch:'🍛',Snacks:'🍟'}[cat],rating:'4.0',veg:true,desc:cat+' item',img:''});
    $('fn').value='';$('fp').value='';closeAll();toast(`${name} added!`,'success');refreshUI();
  });

  if ('serviceWorker' in navigator) {
    if (location.protocol === 'https:' || location.protocol === 'http:') {
      navigator.serviceWorker.register('./sw.js').then(() => {
        console.log('✅ Service worker registered');
      }).catch(e => {
        console.warn('Service worker registration failed:', e);
      });
    } else {
      console.warn('Service worker registration skipped because the page is not served over HTTP/S:', location.protocol);
    }
  }
});
