// BLKPAPER POS frontend logic
// Requirements: set GOOGLE_SHEETS_CONFIG.scriptURL in index.html after deploying Apps Script web app

const STORAGE_KEYS = {
  cart: 'blkpaperpos_cart',
  recentOrders: 'blkpaperpos_recent_orders',
  retryQueue: 'blkpaperpos_retry_queue'
};

let PRODUCTS = [];
let CART = {};
let recentOrders = [];
let DISCOUNT = 0;

const elements = {};

function qs(id){return document.getElementById(id)}

function init(){
  elements.productGrid = qs('productGrid');
  elements.categoryFilter = qs('categoryFilter');
  elements.search = qs('search');
  elements.cartItems = qs('cartItems');
  elements.subtotal = qs('subtotal');
  elements.tax = qs('tax');
  elements.total = qs('total');
  elements.checkoutBtn = qs('checkoutBtn');
  elements.clearFormBtn = qs('clearFormBtn');
  elements.discountAmount = qs('discountAmount');
  elements.cashier = qs('cashier');
  elements.paymentMethod = qs('paymentMethod');
  elements.recentOrders = qs('recentOrders');
  
  // Discount input listener
  if(elements.discountAmount) elements.discountAmount.addEventListener('change', (e)=>{
    DISCOUNT = Number(e.target.value||0);
    renderCart();
  });

  qs('refreshBtn').addEventListener('click', loadProducts);
  qs('addProductBtn').addEventListener('click', openAddProductModal);
  const testBtn = qs('testApiBtn'); if(testBtn) testBtn.addEventListener('click', testApiEndpoint);
  const adminBtn = qs('adminBtn'); if(adminBtn) adminBtn.addEventListener('click', ()=>{ window.open('admin.html','_blank'); });
  qs('clearFilters').addEventListener('click', ()=>{elements.categoryFilter.value=''; renderProducts();});
  const reportBtn = qs('reportBtn'); if(reportBtn) reportBtn.addEventListener('click', generateWeeklyReport);
  elements.search.addEventListener('input', debounce(()=>renderProducts(),200));
  elements.checkoutBtn.addEventListener('click', onCheckout);
  if(elements.clearFormBtn) elements.clearFormBtn.addEventListener('click', clearCheckoutForm);
  qs('printLast').addEventListener('click', printLastReceipt);

  loadCartFromStorage();
  loadRecentFromStorage();
  processRetryQueue();
  loadProducts();
}

/* Add Product UI handlers */
function openAddProductModal(){
  document.getElementById('addProductModal').classList.remove('hidden');
}
function closeAddProductModal(){
  document.getElementById('addProductModal').classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', ()=>{
  // wire modal buttons
  const saveBtn = document.getElementById('saveProductBtn');
  const cancelBtn = document.getElementById('cancelProductBtn');
  if(saveBtn) saveBtn.addEventListener('click', onSaveNewProduct);
  if(cancelBtn) cancelBtn.addEventListener('click', closeAddProductModal);
});

async function onSaveNewProduct(){
  const id = (document.getElementById('newProdId').value||'').trim();
  const name = (document.getElementById('newProdName').value||'').trim();
  const category = (document.getElementById('newProdCategory').value||'').trim();
  const price = Number(document.getElementById('newProdPrice').value||0);
  const buyingPrice = Number(document.getElementById('newProdBuyingPrice').value||0);
  const stock = Number(document.getElementById('newProdStock').value||0);
  const image = (document.getElementById('newProdImage').value||'').trim();
  if(!id || !name){ return alert('Please provide at least Product ID and Name'); }
  const product = {id,name,category,price,buyingPrice,stock,image};
  try{
    const resp = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL, {method:'POST', headers:{'Content-Type':'text/plain; charset=utf-8'}, body:JSON.stringify({action:'createProduct',product})});
    console.log('Response status:', resp.status, resp.statusText);
    const text = await resp.text();
    console.log('Response text:', text);
    let j;
    try{
      j = JSON.parse(text);
    }catch(e){
      console.error('Failed to parse response as JSON:', text);
      alert('Server returned invalid response. Check console for details.');
      return;
    }
    if(j && j.status==='ok'){
      alert('Product added');
      closeAddProductModal();
      // Clear form fields
      document.getElementById('newProdId').value = '';
      document.getElementById('newProdName').value = '';
      document.getElementById('newProdCategory').value = '';
      document.getElementById('newProdPrice').value = '';
      document.getElementById('newProdBuyingPrice').value = '';
      document.getElementById('newProdStock').value = '';
      document.getElementById('newProdImage').value = '';
      // refresh products
      loadProducts();
    } else {
      console.error('createProduct failed',j);
      const errorMsg = j && j.message ? j.message : JSON.stringify(j);
      alert('Failed to add product: ' + errorMsg + '\nCheck console for full details.');
    }
  }catch(err){ 
    console.error('Exception during createProduct:', err); 
    alert('Failed to add product: '+err.message); 
  }
}

function loadProducts(){
  const url = GOOGLE_SHEETS_CONFIG.scriptURL + '?action=getProducts';
  fetch(url).then(r=>r.json()).then(data=>{
    PRODUCTS = data.products || [];
    populateCategoryFilter();
    renderProducts();
  }).catch(err=>{
    console.error('Failed to load products from cloud',err);
    // fallback: try local products if any
    PRODUCTS = getLocalProductsFallback();
    populateCategoryFilter();
    renderProducts();
  });
}

function getLocalProductsFallback(){
  // minimal demo fallback
  return [
    {id:'p1',name:'Black T-shirt',category:'Tops',price:450.00,stock:25,image:'../blkpaper/pic/tshirt/1.jpg'},
    {id:'p2',name:'Saree - Classic',category:'Saree',price:3200.00,stock:8,image:'../blkpaper/pic/saree/1.jpg'}
  ];
}

function populateCategoryFilter(){
  const cats = Array.from(new Set(PRODUCTS.map(p=>p.category).filter(Boolean)));
  elements.categoryFilter.innerHTML = '<option value="">All</option>' + cats.map(c=>`<option>${c}</option>`).join('');
  elements.categoryFilter.addEventListener('change', renderProducts);
}

function renderProducts(){
  const q = elements.search.value.trim().toLowerCase();
  const cat = elements.categoryFilter.value;
  const filtered = PRODUCTS.filter(p=>{
    if(cat && p.category !== cat) return false;
    if(!q) return true;
    return p.name.toLowerCase().includes(q) || (p.id && p.id.toLowerCase().includes(q));
  });
  elements.productGrid.innerHTML = '';
  const tpl = document.getElementById('productCard');
  filtered.forEach(p=>{
    const node = tpl.content.cloneNode(true);
    const card = node.querySelector('.card');
    card.querySelector('.card-img').src = p.image || 'placeholder.png';
    card.querySelector('.card-title').textContent = p.name;
    card.querySelector('.card-price').textContent = formatMoney(p.price);
    card.querySelector('.card-stock').textContent = p.stock ? ('Stock: '+p.stock) : '';
    const addBtn = node.querySelector('.addBtn');
    addBtn.addEventListener('click', ()=>addToCart(p.id,1));
    elements.productGrid.appendChild(node);
  });
}

function addToCart(productId, qty=1){
  const product = PRODUCTS.find(p=>p.id===productId);
  if(!product) return alert('Product not found');
  const current = CART[productId] || {product:product, qty:0};
  current.qty += qty;
  CART[productId] = current;
  saveCartToStorage();
  renderCart();
}

function updateCartQty(productId, qty){
  if(qty<=0){ delete CART[productId]; }
  else CART[productId].qty = qty;
  saveCartToStorage();
  renderCart();
}

function renderCart(){
  elements.cartItems.innerHTML = '';
  let subtotal = 0;
  let totalBuyingPrice = 0;
  
  Object.values(CART).forEach(item=>{
    const div = document.createElement('div');
    div.className = 'cart-item';
    const left = document.createElement('div');
    left.innerHTML = `<strong>${item.product.name}</strong><div class="cart-controls">Qty: <input type="number" min="0" value="${item.qty}" data-id="${item.product.id}" class="qtyinput" style="width:60px"></div>`;
    const right = document.createElement('div');
    right.innerHTML = `<div>${formatMoney(item.product.price * item.qty)}</div><button data-id="${item.product.id}" class="removeBtn">Remove</button>`;
    div.appendChild(left); div.appendChild(right);
    elements.cartItems.appendChild(div);

    subtotal += item.product.price * item.qty;
    totalBuyingPrice += (item.product.buyingPrice || 0) * item.qty;
  });
  
  elements.subtotal.textContent = formatMoney(subtotal);
  const tax = subtotal * 0.05;
  elements.tax.textContent = formatMoney(tax);
  
  // Calculate total with discount applied
  const totalBeforeDiscount = subtotal + tax;
  const discount = DISCOUNT || 0;
  const totalAfterDiscount = Math.max(0, totalBeforeDiscount - discount);
  elements.total.textContent = formatMoney(totalAfterDiscount);

  // attach events
  Array.from(document.getElementsByClassName('qtyinput')).forEach(inp=>{
    inp.addEventListener('change', (e)=>{
      const id = e.target.dataset.id; const v = parseInt(e.target.value||0,10);
      updateCartQty(id, v);
    });
  });
  Array.from(document.getElementsByClassName('removeBtn')).forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = e.target.dataset.id; updateCartQty(id,0);
    });
  });
}

function onCheckout(){
  if(Object.keys(CART).length===0) return alert('Cart is empty');
  const cashier = elements.cashier.value || 'Unknown';
  const payment = elements.paymentMethod.value;
  const order = buildOrder(cashier, payment);
  sendOrder(order).then(res=>{
    if(res && res.status==='ok'){
      recordRecentOrder(order);
      CART = {};
      saveCartToStorage();
      renderCart();
      alert('Sale recorded');
      // refresh products to reflect updated stock
      loadProducts();
      printReceipt(order);
      // attempt to email bill to customer if email provided
      try{ if(order.customer && order.customer.email){ sendBill(order).catch(e=>{ console.warn('sendBill error',e); }); } }catch(e){ console.warn('sendBill scheduling failed',e); }
    } else {
      // if cloud failed, queue
      saveOrderToRetryQueue(order);
      recordRecentOrder(order);
      CART = {}; saveCartToStorage(); renderCart();
      alert('Sale saved locally and will retry in background');
    }
  });
}

// send bill to customer via Apps Script sendBill action
async function sendBill(order){
  if(!order || !order.customer || !order.customer.email) return;
  const recipients = [order.customer.email];
  try{
    const resp = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL, { method:'POST', headers:{'Content-Type':'text/plain; charset=utf-8'}, body: JSON.stringify({ action:'sendBill', recipients: recipients, order: order }) });
    const text = await resp.text();
    let j; try{ j = JSON.parse(text); }catch(e){ j = { status:'error', raw: text }; }
    console.log('sendBill response', j);
    if(j && j.status === 'ok' && Number(j.sentTo) > 0){
      console.log('Invoice emailed to', j.successes);
    } else {
      console.warn('Invoice send returned failures', j);
    }
    return j;
  }catch(err){ console.error('sendBill failed', err); return { status:'error', message: err && err.message }; }
}

function buildOrder(cashier, payment){
  const customerName = document.getElementById('customerName')?.value || '';
  const customerEmail = document.getElementById('customerEmail')?.value || '';
  const customerPhone = document.getElementById('customerPhone')?.value || '';
  const customerAddress = document.getElementById('customerAddress')?.value || '';

  const items = Object.values(CART).map(it=>({id:it.product.id,name:it.product.name,qty:it.qty,price:it.product.price,amount:it.qty*it.product.price}));
  const subtotal = Object.values(CART).reduce((s,it)=>s + it.qty*it.product.price,0);
  const tax = subtotal * 0.05;
  const discount = DISCOUNT || 0;
  const total = Math.max(0, subtotal + tax - discount);
  const now = new Date();
  return {
    id: 'ORD-'+now.getTime(),
    createdAt: now.toISOString(),
    cashier, payment, discount, customer: { name: customerName, email: customerEmail, phone: customerPhone, address: customerAddress }, items, subtotal, tax, total
  };
}

async function sendOrder(order){
  try{
    const resp = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL, {
      method:'POST', headers:{'Content-Type':'text/plain; charset=utf-8'}, body:JSON.stringify({action:'appendOrder',order})
    });
    const text = await resp.text();
    let json;
    try{ json = JSON.parse(text); }catch(e){ json = {status:'error',raw:text}; }
    if(!resp.ok) console.error('sendOrder HTTP error',resp.status, text);
    console.log('sendOrder response', resp.status, json);
    return json;
  }catch(err){
    console.error('sendOrder failed',err);
    return null;
  }
}

function saveOrderToRetryQueue(order){
  const q = JSON.parse(localStorage.getItem(STORAGE_KEYS.retryQueue)||'[]');
  q.push(order);
  localStorage.setItem(STORAGE_KEYS.retryQueue, JSON.stringify(q));
}

function processRetryQueue(){
  const q = JSON.parse(localStorage.getItem(STORAGE_KEYS.retryQueue)||'[]');
  if(!q.length) return;
  (async ()=>{
    for(const o of q.slice()){
      try{
        const res = await sendOrder(o);
        if(res && res.status==='ok'){
          // remove from queue
          const cur = JSON.parse(localStorage.getItem(STORAGE_KEYS.retryQueue)||'[]');
          const idx = cur.findIndex(x=>x.id===o.id);
          if(idx>-1){ cur.splice(idx,1); localStorage.setItem(STORAGE_KEYS.retryQueue, JSON.stringify(cur)); }
        }
      }catch(e){console.warn('retry failed for',o.id)}
    }
  })();
}

function recordRecentOrder(order){
  recentOrders.unshift(order);
  recentOrders = recentOrders.slice(0,10);
  localStorage.setItem(STORAGE_KEYS.recentOrders, JSON.stringify(recentOrders));
  renderRecentOrders();
}

function loadRecentFromStorage(){
  recentOrders = JSON.parse(localStorage.getItem(STORAGE_KEYS.recentOrders)||'[]');
  renderRecentOrders();
}

function renderRecentOrders(){
  elements.recentOrders.innerHTML = '';
  recentOrders.forEach(o=>{
    const li = document.createElement('li');
    li.textContent = `${o.id} • ${o.cashier} • ${formatMoney(o.total)} • ${new Date(o.createdAt).toLocaleString()}`;
    elements.recentOrders.appendChild(li);
  });
}

function saveCartToStorage(){ localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(CART)); }
function loadCartFromStorage(){ CART = JSON.parse(localStorage.getItem(STORAGE_KEYS.cart)||'{}'); renderCart(); }

function formatMoney(n){ return (Number(n)||0).toFixed(2); }

function escapeHtml(str){ if(!str && str!==0) return ''; return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

function printReceipt(order){
  const w = window.open('','_blank','width=420,height=700');
  // build items rows
  const rows = (order.items || []).map(i => `
      <tr>
        <td class="qty">${i.qty}</td>
        <td class="name">${i.name}</td>
        <td class="price">${formatMoney(i.price)}</td>
        <td class="amount">${formatMoney(i.amount)}</td>
      </tr>
  `).join('');

  const html = `
  <html>
  <head>
    <title>Receipt ${order.id}</title>
    <meta charset="utf-8" />
    <style>
      :root{font-family: Inter, Roboto, Arial, sans-serif;color:#111}
      body{margin:0;padding:18px;width:320px}
      .store{display:flex;align-items:center;gap:12px}
      .logo{height:44px}
      h1{font-size:18px;margin:6px 0}
      .meta{font-size:12px;color:#555;margin-bottom:8px}
      table{width:100%;border-collapse:collapse;font-size:13px}
      th{font-size:12px;text-align:left;padding:6px 0;color:#333}
      td{padding:6px 0}
      td.qty{width:36px;text-align:left}
      td.name{padding-left:6px}
      td.price, td.amount{text-align:right;width:72px}
      .totals{margin-top:8px;border-top:1px dashed #ddd;padding-top:8px}
      .totals div{display:flex;justify-content:space-between;padding:4px 0;font-weight:600}
      .small{font-size:11px;color:#666}
      .center{text-align:center}
      .thankyou{margin-top:12px;text-align:center;font-weight:700}
      @media print{body{width:320px;margin:0} .no-print{display:none}}
    </style>
  </head>
  <body>
    <div class="store">
      <img src="102.png" class="logo" alt="BLKPAPER">
      <div>
        <h1>BLKPAPER</h1>
        <div class="small">Modern fashion & lifestyle</div>
      </div>
    </div>
    <div class="meta">
      <div>Order: ${order.id}</div>
      <div>Date: ${new Date(order.createdAt).toLocaleString()}</div>
      <div>Cashier: ${order.cashier}</div>
      <div>Payment: ${order.payment}</div>
  ${order.customer && order.customer.name ? `<div>Customer: ${escapeHtml(order.customer.name)}</div>` : ''}
  ${order.customer && order.customer.email ? `<div>Email: ${escapeHtml(order.customer.email)}</div>` : ''}
  ${order.customer && order.customer.phone ? `<div>Phone: ${escapeHtml(order.customer.phone)}</div>` : ''}
  ${order.customer && order.customer.address ? `<div>Address: ${escapeHtml(order.customer.address)}</div>` : ''}
    </div>

    <div style="display:flex;gap:12px;align-items:center;margin-bottom:8px">
      <div style="flex:0 0 120px">
        <img src="https://chart.googleapis.com/chart?cht=qr&chs=160x160&chl=${encodeURIComponent(order.id)}&chld=L|1" alt="QR" style="width:100%;height:auto;border:0" />
      </div>
      <div class="small">Scan this QR to view order details<br><strong>Order ID:</strong> ${order.id}</div>
    </div>

    <table>
      <thead>
        <tr><th class="qty">Qty</th><th class="name">Item</th><th class="price">Price</th><th class="amount">Amount</th></tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>

    <div class="totals">
      <div><span>Subtotal</span><span>${formatMoney(order.subtotal)}</span></div>
      <div><span>Tax</span><span>${formatMoney(order.tax)}</span></div>
      <div style="font-size:16px"><span>Total</span><span>${formatMoney(order.total)}</span></div>
    </div>

    <div class="thankyou">Thank you for shopping with BLKPAPER</div>
    <div class="center small">www.blkpaper.example | +880 1XX-XXX-XXXX</div>

    <script>
      window.onload = function(){
        setTimeout(function(){ window.print(); }, 250);
      };
    </script>
  </body>
  </html>`;

  w.document.write(html);
  w.document.close();
}

function printLastReceipt(){ if(!recentOrders.length) return alert('No recent order'); printReceipt(recentOrders[0]); }

function clearCheckoutForm(){
  const cn = document.getElementById('customerName'); if(cn) cn.value = '';
  const ce = document.getElementById('customerEmail'); if(ce) ce.value = '';
  const cp = document.getElementById('customerPhone'); if(cp) cp.value = '';
  const ca = document.getElementById('customerAddress'); if(ca) ca.value = '';
  if(elements.cashier) elements.cashier.value = '';
  if(elements.paymentMethod) elements.paymentMethod.value = 'cash';
  if(elements.discountAmount) { elements.discountAmount.value = '0'; DISCOUNT = 0; }
  // focus the first field
  if(cn) cn.focus();
}

function saveRecentToStorage(){ localStorage.setItem(STORAGE_KEYS.recentOrders, JSON.stringify(recentOrders)); }

// small utils
function debounce(fn, wait){let t; return function(){clearTimeout(t); t=setTimeout(()=>fn.apply(this,arguments),wait);};}

async function generateWeeklyReport(){
  try{
    const url = GOOGLE_SHEETS_CONFIG.scriptURL + '?action=getOrders';
    const resp = await fetch(url);
    const text = await resp.text();
    const data = JSON.parse(text);
    const orders = data.orders || [];
    const now = Date.now();
    const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);
    const recent = orders.filter(o=>{
      const d = o.createdAt ? Date.parse(o.createdAt) : (o.createdAtRaw ? Date.parse(o.createdAtRaw) : 0);
      return d && d >= oneWeekAgo;
    });

    // metrics
    const totalOrders = recent.length;
    const totalSales = recent.reduce((s,o)=>s + (Number(o.total)||0),0);
    const totalProfit = recent.reduce((s,o)=>s + (Number(o.profit)||0),0);

    // top products
    const prodMap = {};
    recent.forEach(o=>{ (o.items||[]).forEach(it=>{ const id = it.id||it.name; const name = it.name||id; const q = Number(it.qty||0); if(!prodMap[id]) prodMap[id]={name,qty:0}; prodMap[id].qty += q; }); });
    const topProducts = Object.values(prodMap).sort((a,b)=>b.qty-a.qty).slice(0,10);

    // payment summary
    const pay = {};
    recent.forEach(o=>{ const m = (o.payment||'unknown').toString().toLowerCase(); pay[m] = (pay[m]||0) + (Number(o.total)||0); });

    // customers new vs returning
    const customers = {};
    recent.forEach(o=>{ const c = o.customer||{}; const key = (c.email && c.email.trim()) || (c.name && c.name.trim()) || ('guest-'+(o.orderId||o.id||Math.random())); customers[key] = (customers[key]||0) + 1; });
    let newCust=0, returningCust=0;
    Object.values(customers).forEach(cnt=> cnt>1 ? returningCust++ : newCust++);

    // build HTML report
    const reportHtml = `
      <html><head><meta charset="utf-8"><title>BLKPAPER Weekly Report</title>
      <style>body{font-family:Arial,Helvetica,sans-serif;padding:18px;color:#111}h1{font-size:20px}table{width:100%;border-collapse:collapse}th,td{padding:6px;border:1px solid #ddd;text-align:left} .section{margin-bottom:18px}</style>
      </head><body>
      <h1>BLKPAPER — Weekly Business Report</h1>
      <div class="section"><strong>Period:</strong> ${new Date(oneWeekAgo).toLocaleDateString()} — ${new Date(now).toLocaleDateString()}</div>
      <div class="section"><strong>Total Orders:</strong> ${totalOrders} &nbsp; <strong>Total Sales:</strong> ${formatMoney(totalSales)} &nbsp; <strong>Total Profit:</strong> ${formatMoney(totalProfit)}</div>
      <div class="section"><h3>Top Products</h3>
        <table><tr><th>Product</th><th>Qty Sold</th></tr>
        ${topProducts.map(p=>`<tr><td>${escapeHtml(p.name)}</td><td>${p.qty}</td></tr>`).join('')}
        </table></div>
      <div class="section"><h3>Payment Summary</h3>
        <table><tr><th>Method</th><th>Total</th></tr>
        ${Object.keys(pay).map(k=>`<tr><td>${escapeHtml(k)}</td><td>${formatMoney(pay[k])}</td></tr>`).join('')}
        </table></div>
      <div class="section"><h3>Customers</h3>
        <div>New: ${newCust} — Returning: ${returningCust} — Unique: ${Object.keys(customers).length}</div>
      </div>
      <div class="section"><h3>Recent Orders</h3>
        <table><tr><th>Order</th><th>Customer</th><th>Total</th><th>Date</th></tr>
        ${recent.slice().reverse().slice(0,30).map(o=>`<tr><td>${escapeHtml(o.orderId||o.id||'')}</td><td>${escapeHtml((o.customer && (o.customer.name||o.customer.email))||'Guest')}</td><td>${formatMoney(o.total)}</td><td>${escapeHtml(o.createdAt||'')}</td></tr>`).join('')}
        </table></div>
      </body></html>`;

    // try to use jsPDF if available
    try{
      if(window.jspdf && window.jspdf.jsPDF){
        const doc = new window.jspdf.jsPDF({orientation:'portrait',unit:'pt',format:'a4'});
        // create temporary container
        const wrapper = document.createElement('div'); wrapper.style.padding='12px'; wrapper.innerHTML = reportHtml;
        document.body.appendChild(wrapper);
        await doc.html(wrapper, {callback: function(doc){ doc.save('BLKPAPER_weekly_report.pdf'); try{ wrapper.remove(); }catch(e){} }, x:20, y:20, html2canvas:{scale:1}});
        return;
      }
    }catch(e){ console.warn('jsPDF generation failed, falling back to print', e); }

    // fallback: open print window (user can Save as PDF)
    const w = window.open('','_blank','width=900,height=700');
    w.document.write(reportHtml);
    w.document.close();
    w.focus();
    // Give user time to see before print dialog
    setTimeout(()=>{ try{ w.print(); }catch(e){} }, 500);

  }catch(err){ console.error('generateWeeklyReport failed', err); alert('Failed to generate report — check console'); }
}

// admin helper to seed products into cloud (must be used after deploying Apps Script and setting scriptURL)
async function adminSeedProducts(sampleProducts){
  if(!confirm('Seed products into Cloud Products sheet?')) return;
  try{
    const resp = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL, {method:'POST', headers:{'Content-Type':'text/plain; charset=utf-8'}, body:JSON.stringify({action:'seedProducts',products:sampleProducts})});
    const text = await resp.text(); let j; try{ j = JSON.parse(text);}catch(e){ j={status:'error',raw:text}; }
    console.log('seed result',resp.status,j);
    if(j.status==='ok') loadProducts();
    else alert('Seed failed — check console for response');
  }catch(err){ console.error('Seed failed',err); alert('Seed failed - see console'); }
}

// Diagnostic: test API endpoint (GET products + POST a small test order)
async function testApiEndpoint(){
  try{
    const getUrl = GOOGLE_SHEETS_CONFIG.scriptURL + '?action=getProducts';
    const g = await fetch(getUrl);
    const gtext = await g.text();
    let gjson; try{ gjson = JSON.parse(gtext);}catch(e){ gjson = {error:'invalid-json',raw:gtext}; }
    console.log('GET products status', g.status, gjson);

    const testOrder = {id:'TEST-'+Date.now(), createdAt:new Date().toISOString(), cashier:'tester', payment:'cash', items:[], subtotal:0, tax:0, total:0};
    const p = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL, {method:'POST', headers:{'Content-Type':'text/plain; charset=utf-8'}, body:JSON.stringify({action:'appendOrder',order:testOrder})});
    const ptext = await p.text(); let pjson; try{ pjson = JSON.parse(ptext);}catch(e){ pjson={error:'invalid-json',raw:ptext}; }
    console.log('POST appendOrder status', p.status, pjson);
    alert('GET status: '+g.status+'; POST status: '+p.status+' — see console for details');
  }catch(err){ console.error('testApiEndpoint failed',err); alert('API test failed — see console'); }
}

// init
window.addEventListener('DOMContentLoaded', init);

// Expose for console
window.BLKPAPERPOS = {addToCart, adminSeedProducts, sendOrder};
