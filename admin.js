// Admin dashboard logic for BLKPAPER POS
// Single consolidated implementation (duplicates removed, braces balanced)

// Configuration: ensure script URL is set. Update this with your deployed Apps Script URL if missing.
const GOOGLE_SHEETS_CONFIG = window.GOOGLE_SHEETS_CONFIG || { scriptURL: (window.BLKPAPER_SCRIPT_URL || '') };

// Fetch orders (optionally filtered by ISO date 'since' YYYY-MM-DD)
async function fetchOrders(sinceIso){
  let url = GOOGLE_SHEETS_CONFIG.scriptURL + '?action=getOrders';
  if(sinceIso) url += '&since=' + encodeURIComponent(sinceIso);
  const res = await fetch(url);
  const text = await res.text();
  try{ const j = JSON.parse(text); return j.orders || []; }catch(e){ console.error('Invalid orders response', text); return []; }
}

// Fetch products for inventory / out-of-stock counts
async function fetchProducts(){
  try{
    const url = GOOGLE_SHEETS_CONFIG.scriptURL + '?action=getProducts';
    const resp = await fetch(url);
    const txt = await resp.text();
    const j = JSON.parse(txt);
    return j.products || [];
  }catch(e){ console.warn('fetchProducts failed', e); return []; }
}

// Fetch aggregated summary from server (fast-path for metrics)
async function fetchSummary(){
  try{
    const url = GOOGLE_SHEETS_CONFIG.scriptURL + '?action=getSummary';
    const resp = await fetch(url);
    const txt = await resp.text(); const j = JSON.parse(txt);
    return j || {};
  }catch(e){ console.warn('fetchSummary failed', e); return {}; }
}

// --- Recipients management (stored in spreadsheet) ---
async function loadRecipients(){
  try{
    const url = GOOGLE_SHEETS_CONFIG.scriptURL + '?action=getRecipients';
    const resp = await fetch(url);
    const text = await resp.text();
    let j; try{ j = JSON.parse(text); }catch(e){ j = { recipients: [] }; }
    const list = j.recipients || [];
    renderRecipients(list);
    return list;
  }catch(e){ console.error('loadRecipients failed', e); renderRecipients([]); return []; }
}

function renderRecipients(list){
  const el = document.getElementById('recipientList');
  if(!el) return;
  if(!list || !list.length){ el.innerHTML = '<div class="muted">No recipients stored yet</div>'; return; }
  el.innerHTML = list.map(r=>`<div class="recipient-item"><div class="email">${escapeHtml(r)}</div><div><button class="removeRecipientBtn remove" data-email="${escapeHtml(r)}">Remove</button></div></div>`).join('');
  // wire remove buttons
  Array.from(el.getElementsByClassName('removeRecipientBtn')).forEach(btn=>{
    btn.addEventListener('click', (ev)=>{
      const email = ev.currentTarget.getAttribute('data-email');
      if(!email) return;
      if(!confirm('Remove recipient '+email+'?')) return;
      removeRecipient(email);
    });
  });
}

async function addRecipient(){
  const input = document.getElementById('recipientEmailInput');
  if(!input) return;
  const email = (input.value||'').trim();
  if(!email) return showToast('Enter an email', 'error');
  if(!email.includes('@')) return showToast('Email looks invalid', 'error');
  try{
    const resp = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL, { method:'POST', headers:{'Content-Type':'text/plain; charset=utf-8'}, body: JSON.stringify({ action:'addRecipient', email }) });
    const text = await resp.text(); let j; try{ j = JSON.parse(text); }catch(e){ j = { status:'error', raw:text }; }
    if(resp && !resp.ok){
      console.error('addRecipient HTTP error', resp.status, text);
      showToast('Failed to add recipient — server HTTP '+resp.status, 'error');
      return;
    }
    if(j && j.status === 'ok'){
      input.value = '';
      await loadRecipients();
      if(j.inserted === false && j.message === 'exists'){
        showToast('Recipient already exists', 'info');
      } else {
        showToast('Recipient saved', 'success');
      }
    } else {
      console.error('addRecipient failed', j);
      // surface server message and raw response for easier debugging
      const msg = (j && j.message) ? j.message : (j && j.raw) ? String(j.raw).slice(0,300) : JSON.stringify(j);
      showToast('Failed to add recipient: ' + msg, 'error');
    }
  }catch(err){ console.error('addRecipient error', err); showToast('Failed to add recipient — check console', 'error'); }
}

async function removeRecipient(email){
  if(!email) return;
  try{
    const resp = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL, { method:'POST', headers:{'Content-Type':'text/plain; charset=utf-8'}, body: JSON.stringify({ action:'removeRecipient', email }) });
    const text = await resp.text(); let j; try{ j = JSON.parse(text); }catch(e){ j = { status:'error', raw:text }; }
    if(j && j.status === 'ok'){
      await loadRecipients();
      showToast('Recipient removed', 'success');
    } else {
      console.error('removeRecipient failed', j);
        showToast('Failed to remove recipient: ' + (j && j.message ? j.message : JSON.stringify(j)), 'error');
    }
  }catch(err){ console.error('removeRecipient error', err); showToast('Failed to remove recipient — check console', 'error'); }
}

function showLoading(msg){
  const o = document.getElementById('loadingOverlay');
  if(!o) return;
  o.style.display = 'flex';
  const m = document.getElementById('loadingMsg');
  if(m) m.textContent = msg||'Working…';
}
function hideLoading(){
  const o = document.getElementById('loadingOverlay');
  if(!o) return;
  o.style.display = 'none';
}

// Toast helper
let __toastTimer = null;
function showToast(msg, type){
  try{
    const t = document.getElementById('toast');
    if(!t) return alert(msg);
    t.textContent = msg;
    t.className = 'toast ' + (type || 'info') + ' show';
    t.style.display = 'block';
    if(__toastTimer) clearTimeout(__toastTimer);
    __toastTimer = setTimeout(()=>{ try{ t.className = 'toast'; t.style.display = 'none'; }catch(e){} }, 3500);
  }catch(e){ console.warn('showToast failed', e); }
}

function formatMoney(n){ return '৳'+(Number(n)||0).toFixed(2); }

function escapeHtml(s){ if(!s && s!==0) return ''; return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

function aggregateTopProducts(orders){
  const counts = {};
  orders.forEach(o=>{
    (o.items||[]).forEach(it=>{
      const key = it.id||it.name;
      const name = it.name||it.id||key;
      const q = Number(it.qty||0);
      if(!counts[key]) counts[key] = { name:name, qty:0 };
      counts[key].qty += q;
    });
  });
  return Object.values(counts).sort((a,b)=>b.qty-a.qty).slice(0,10);
}

function paymentSummary(orders){
  const sums = {};
  orders.forEach(o=>{ const method = (o.payment||'unknown').toLowerCase(); sums[method] = (sums[method]||0) + (Number(o.total)||0); });
  return sums;
}

function customersBreakdown(orders){
  const byCustomer = {};
  orders.forEach(o=>{
    const c = o.customer||{};
    const key = (c.email && c.email.trim()) || (c.name && c.name.trim()) || ('guest-'+(o.orderId||o.id||Math.random()));
    byCustomer[key] = byCustomer[key]||{count:0, name:c.name||'', email:c.email||''};
    byCustomer[key].count += 1;
  });
  let newCount=0, returningCount=0;
  Object.values(byCustomer).forEach(v=>{ if(v.count>1) returningCount++; else newCount++; });
  return { newCount, returningCount, uniqueCustomers: Object.keys(byCustomer).length };
}

function renderDashboard(orders){
  const el = id => document.getElementById(id);
  if(!el('totalOrders')) return;

  const totalOrders = orders.length;
  const totalSales = orders.reduce((s,o)=>s + (Number(o.total)||0),0);
  const totalProfit = orders.reduce((s,o)=>s + (Number(o.profit)||0),0);

  el('totalOrders').textContent = totalOrders;
  el('totalSales').textContent = formatMoney(totalSales);
  if(el('totalProfit')) el('totalProfit').textContent = formatMoney(totalProfit);

  const cust = customersBreakdown(orders);
  if(el('newCustomers')) el('newCustomers').textContent = cust.newCount;
  if(el('returningCustomers')) el('returningCustomers').textContent = cust.returningCount;

  // Pending deliveries heuristic: orders without status flagged as 'delivered' are pending
  const pending = orders.filter(o=>{
    const s = (o.status||o.orderStatus||'').toString().toLowerCase();
    if(s) return !(s.includes('deliv') || s.includes('shipped') || s.includes('completed'));
    try{ const d = o.createdAt ? new Date(o.createdAt) : null; if(d){ const days = (Date.now() - d.getTime())/ (1000*60*60*24); return days <= 7; } }catch(e){}
    return false;
  }).length;
  if(el('pendingDeliveries')) el('pendingDeliveries').textContent = pending;

  // Out of stock count: use last-loaded products if available
  try{
    const products = window.__BLKPAPER_LAST_PRODUCTS || [];
    const outCount = products.filter(p => Number(p.stock || 0) <= 0).length;
    if(el('outOfStock')) el('outOfStock').textContent = outCount;
  }catch(e){}

  const top = aggregateTopProducts(orders);
  const list = el('topProductsList');
  if(list){
    list.innerHTML = '';
    top.forEach(p=>{
      const li = document.createElement('li');
      li.textContent = `${p.name} — ${p.qty}`;
      list.appendChild(li);
    });
  }

  const pay = paymentSummary(orders);
  const pdiv = el('paymentSummary');
  if(pdiv){
    pdiv.innerHTML = '';
    Object.keys(pay).forEach(k=>{
      const row = document.createElement('div');
      row.innerHTML = `<div>${k.toUpperCase()}</div><div>${formatMoney(pay[k])}</div>`;
      pdiv.appendChild(row);
    });
  }

  const rec = el('recentOrders');
  if(rec){
    rec.innerHTML = '';
    orders.slice().reverse().slice(0,50).forEach(o=>{
      const d = document.createElement('div');
      d.className = 'recent-item';
      const thumb = (o.items && o.items[0] && o.items[0].image) ? `<img src="${escapeHtml(o.items[0].image)}" class="recent-thumb"/>` : `<div class="recent-thumb" style="background:#f3f4f6;display:flex;align-items:center;justify-content:center;color:#9ca3af">🛍️</div>`;
      const name = o.items && o.items[0] ? (o.items[0].name || o.items[0].id) : (o.orderId||o.id);
      const customer = o.customer && (o.customer.name||o.customer.email) ? escapeHtml((o.customer.name||o.customer.email)) : 'Guest';
      d.innerHTML = `${thumb}<div class="recent-meta"><div class="name">${escapeHtml(name)}</div><div class="sub">${customer} • ${escapeHtml(o.createdAt||'')}</div></div><div class="recent-right"><div class="amount">${formatMoney(o.total)}</div><div class="status ${((o.status||'').toString().toLowerCase().includes('deliv'))? 'delivered': ((o.status||'').toString().toLowerCase().includes('ship')? 'shipped':'processing')}">${escapeHtml(o.status||o.orderStatus||'Processing')}</div></div>`;
      rec.appendChild(d);
    });
  }

  try{ renderCharts(orders); }catch(e){ console.warn('renderCharts failed', e); }
}

let salesChart = null, paymentChart = null;

function renderCharts(orders){
  if(typeof Chart === 'undefined') return;
  const sel = document.getElementById('rangeSelect');
  const rangeDays = sel ? Number(sel.value||7) : 7;
  const now = new Date();
  const labels = [];
  const daily = {};
  for(let i=rangeDays-1;i>=0;i--){
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate()-i);
    const key = d.toISOString().slice(0,10);
    labels.push(d.toLocaleDateString());
    daily[key] = 0;
  }
  orders.forEach(o=>{
    const dt = o.createdAt ? new Date(o.createdAt) : null;
    if(!dt) return;
    const key = dt.toISOString().slice(0,10);
    if(daily.hasOwnProperty(key)) daily[key] += Number(o.total)||0;
  });
  const data = Object.keys(daily).map(k=>daily[k]);

  const salesCtx = document.getElementById('salesTrendChart');
  if(salesCtx){
    if(salesChart) salesChart.destroy();
    salesChart = new Chart(salesCtx.getContext('2d'), {
      type: 'line',
      data: { labels, datasets:[{ label:'Revenue', data, backgroundColor:'rgba(14,165,163,0.12)', borderColor:'#0ea5a3', fill:true, tension:0.3 }] },
      options: { responsive:true, plugins:{ legend:{ display:false } }, scales:{ y:{ ticks:{ callback: v=>'৳'+Number(v).toFixed(0) } } } }
    });
  }

  const payObj = paymentSummary(orders);
  const pLabels = Object.keys(payObj).map(k=>k.toUpperCase());
  const pData = Object.keys(payObj).map(k=>payObj[k]);
  const pCtx = document.getElementById('paymentPieChart');
  const palette = ['#0ea5a3','#6366f1','#f97316','#ef4444','#06b6d4','#8b5cf6'];
  if(pCtx){
    if(paymentChart) paymentChart.destroy();
    paymentChart = new Chart(pCtx.getContext('2d'), {
      type:'pie',
      data: { labels: pLabels, datasets: [{ data: pData, backgroundColor: palette.slice(0,pData.length) }] },
      options: { responsive:true, plugins:{ legend:{ position:'bottom' } } }
    });
  }
}

async function loadAndRender(){
  const btn = document.getElementById('refreshBtn');
  if(btn) btn.disabled = true;
  try{
    const sel = document.getElementById('rangeSelect');
    const rangeDays = sel ? Number(sel.value||7) : 7;
    const now = new Date();
    const sinceDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (rangeDays - 1));
    const sinceIso = sinceDate.toISOString().slice(0,10);
    showLoading('Loading dashboard...');
    const [orders, products, summary] = await Promise.all([ fetchOrders(sinceIso), fetchProducts(), fetchSummary() ]);
    // store last-loaded lists for search/filter and potential re-use
    window.__BLKPAPER_LAST_ORDERS = orders || [];
    window.__BLKPAPER_LAST_PRODUCTS = products || [];
    // show server-side summary if available (fast)
    if(summary && typeof summary.totalOrders !== 'undefined'){
      if(document.getElementById('totalOrders')) document.getElementById('totalOrders').textContent = summary.totalOrders;
      if(document.getElementById('totalSales')) document.getElementById('totalSales').textContent = formatMoney(summary.totalSales);
      if(document.getElementById('pendingDeliveries')) document.getElementById('pendingDeliveries').textContent = summary.pendingDeliveries;
      if(document.getElementById('outOfStock')) document.getElementById('outOfStock').textContent = summary.outOfStock;
    }
    renderDashboard(orders);
  }catch(e){
    console.error('loadAndRender failed', e);
  }finally{
    if(btn) btn.disabled = false;
    hideLoading();
  }
}

// --- Sidebar / section handling ---
function attachSidebarHandlers(){
  const buttons = document.querySelectorAll('.menu-item[data-action]');
  buttons.forEach(btn => btn.addEventListener('click', (e) => {
    const action = btn.getAttribute('data-action');
    // toggle active class
    document.querySelectorAll('.menu-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    showSection(action);
  }));
}

function showSection(action){
  const sections = document.querySelectorAll('main .section');
  sections.forEach(s => s.classList.add('hidden'));
  const target = document.getElementById('section-' + action);
  if (target) target.classList.remove('hidden');

  // call specific loaders
  switch (action) {
    case 'dashboard':
      loadAndRender();
      break;
    case 'orders':
      showOrders();
      break;
    case 'products':
      showProducts();
      break;
    case 'inventory':
      showInventory();
      break;
    case 'customers':
      showCustomers();
      break;
    case 'analytics':
      showAnalytics();
      break;
    case 'settings':
      loadRecipients();
      break;
    default:
      break;
  }
}

async function showOrders(){
  const container = document.getElementById('ordersList');
  if(!container) return;
  container.innerHTML = 'Loading orders...';
  try{
    const orders = await fetchOrders(30);
    if(!orders || orders.length === 0){ container.innerHTML = '<p>No orders found.</p>'; return; }
    const html = orders.map(o => `\n      <div class="order-row">\n        <div><strong>#${o.id||o.orderId||''}</strong> ${o.customer && (o.customer.name||'')}</div>\n        <div>${new Date(o.createdAt||o.time||Date.now()).toLocaleString()}</div>\n        <div>Total: ${formatMoney(o.total)}</div>\n      </div>\n    `).join('');
    container.innerHTML = html;
  }catch(err){ container.innerHTML = '<p>Error loading orders.</p>'; console.error(err); }
}

async function showProducts(){
  const container = document.getElementById('productsList');
  if(!container) return;
  container.innerHTML = 'Loading products...';
  try{
    const products = await fetchProducts();
    if(!products || products.length === 0){ container.innerHTML = '<p>No products found.</p>'; return; }
    const rows = products.map(p => `<tr><td>${escapeHtml(p.title||p.name||'')}</td><td>${formatMoney(p.price||p.rate||0)}</td><td>${p.stock||0}</td></tr>`).join('');
    container.innerHTML = `<table class="simple-table"><thead><tr><th>Name</th><th>Price</th><th>Stock</th></tr></thead><tbody>${rows}</tbody></table>`;
  }catch(err){ container.innerHTML = '<p>Error loading products.</p>'; console.error(err); }
}

async function showInventory(){
  const container = document.getElementById('inventoryList');
  if(!container) return;
  container.innerHTML = 'Loading inventory...';
  try{
    const products = await fetchProducts();
    if(!products || products.length === 0){ container.innerHTML = '<p>No inventory data.</p>'; return; }
    const low = products.filter(p => Number(p.stock) <= 5);
    const html = `<p>Low stock items (<=5): ${low.length}</p><ul>` + low.map(p => `<li>${escapeHtml(p.title||p.name)} — ${p.stock}</li>`).join('') + `</ul>`;
    container.innerHTML = html;
  }catch(err){ container.innerHTML = '<p>Error loading inventory.</p>'; console.error(err); }
}

async function showCustomers(){
  const container = document.getElementById('customersList');
  if(!container) return;
  container.innerHTML = 'Loading customers...';
  try{
    const orders = await fetchOrders(180);
    if(!orders || orders.length === 0){ container.innerHTML = '<p>No customers yet.</p>'; return; }
    const map = {};
    orders.forEach(o => {
      const key = (o.customer && (o.customer.email || o.customer.name)) || ('guest-'+(o.id||o.orderId||Math.random()));
      if(!map[key]) map[key] = { name: (o.customer && o.customer.name) || 'Guest', email: (o.customer && o.customer.email) || '', orders:0, total:0 };
      map[key].orders += 1;
      map[key].total += Number(o.total||0);
    });
    const list = Object.values(map).sort((a,b)=>b.total-a.total);
    const html = '<ul>' + list.map(c=>`<li><strong>${escapeHtml(c.name)}</strong> ${c.email?`(${escapeHtml(c.email)})`:''} — orders: ${c.orders}, spent: ${formatMoney(c.total)}</li>`).join('') + '</ul>';
    container.innerHTML = html;
  }catch(err){ container.innerHTML = '<p>Error loading customers.</p>'; console.error(err); }
}

function showAnalytics(){
  // focus the sales chart area in dashboard
  showSection('dashboard');
  const el = document.getElementById('salesTrendChart');
  if(el) el.scrollIntoView({behavior:'smooth'});
}


async function generateWeeklyReport(rangeOverride){
  try{
    const sel = document.getElementById('rangeSelect');
    const rangeDays = typeof rangeOverride !== 'undefined' ? Number(rangeOverride) : (sel ? Number(sel.value||7) : 7);
    const now = new Date();
    const sinceDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (rangeDays - 1));
    const sinceIso = sinceDate.toISOString().slice(0,10);
    showLoading('Generating report...');
    const orders = await fetchOrders(sinceIso);
    const recent = orders || [];
    const totalOrders = recent.length;
    const totalSales = recent.reduce((s,o)=>s + (Number(o.total)||0),0);
    const totalProfit = recent.reduce((s,o)=>s + (Number(o.profit)||0),0);

    const prodMap = {};
    recent.forEach(o=>{ (o.items||[]).forEach(it=>{ const id = it.id||it.name; const name = it.name||id; const q = Number(it.qty||0); if(!prodMap[id]) prodMap[id] = { name, qty:0 }; prodMap[id].qty += q; }); });
    const topProducts = Object.values(prodMap).sort((a,b)=>b.qty-a.qty).slice(0,10);

    const pay = {};
    recent.forEach(o=>{ const m = (o.payment||'unknown').toString().toLowerCase(); pay[m] = (pay[m]||0) + (Number(o.total)||0); });

    const customers = {};
    recent.forEach(o=>{ const c = o.customer||{}; const key = (c.email && c.email.trim()) || (c.name && c.name.trim()) || ('guest-'+(o.orderId||o.id||Math.random())); customers[key] = (customers[key]||0) + 1; });
    let newCust = 0, returningCust = 0;
    Object.values(customers).forEach(cnt=> cnt>1 ? returningCust++ : newCust++);

    const reportHtml = `<html><head><meta charset="utf-8"><title>BLKPAPER Report</title><style>body{font-family:Arial,Helvetica,sans-serif;padding:18px;color:#111}h1{font-size:20px}table{width:100%;border-collapse:collapse}th,td{padding:6px;border:1px solid #ddd;text-align:left}.section{margin-bottom:18px}</style></head><body><h1>BLKPAPER — Business Report</h1><div class="section"><strong>Period:</strong> ${sinceDate.toLocaleDateString()} — ${now.toLocaleDateString()}</div><div class="section"><strong>Total Orders:</strong> ${totalOrders} &nbsp; <strong>Total Sales:</strong> ${formatMoney(totalSales)} &nbsp; <strong>Total Profit:</strong> ${formatMoney(totalProfit)}</div><div class="section"><h3>Top Products</h3><table><tr><th>Product</th><th>Qty Sold</th></tr>${topProducts.map(p=>`<tr><td>${escapeHtml(p.name)}</td><td>${p.qty}</td></tr>`).join('')} </table></div><div class="section"><h3>Payment Summary</h3><table><tr><th>Method</th><th>Total</th></tr>${Object.keys(pay).map(k=>`<tr><td>${escapeHtml(k)}</td><td>${formatMoney(pay[k])}</td></tr>`).join('')} </table></div><div class="section"><h3>Customers</h3><div>New: ${newCust} — Returning: ${returningCust} — Unique: ${Object.keys(customers).length}</div></div><div class="section"><h3>Recent Orders</h3><table><tr><th>Order</th><th>Customer</th><th>Total</th><th>Date</th></tr>${recent.slice().reverse().slice(0,30).map(o=>`<tr><td>${escapeHtml(o.orderId||o.id||'')}</td><td>${escapeHtml((o.customer && (o.customer.name||o.customer.email))||'Guest')}</td><td>${formatMoney(o.total)}</td><td>${escapeHtml(o.createdAt||'')}</td></tr>`).join('')} </table></div></body></html>`;

    // Prefer client-side PDF if jsPDF available, otherwise open printable window
    try{
      if(window.jspdf && window.jspdf.jsPDF){
        const win = window.open('about:blank','_blank');
        if(win){ win.document.write('<p>Generating PDF, please wait...</p>'); win.document.close(); }
        const doc = new window.jspdf.jsPDF({ orientation:'portrait', unit:'pt', format:'a4' });
        const wrapper = document.createElement('div');
        wrapper.style.padding = '12px';
        wrapper.innerHTML = reportHtml;
        document.body.appendChild(wrapper);
        await new Promise(r=>setTimeout(r,50));
        await doc.html(wrapper, { callback: function(doc){ try{ doc.save('BLKPAPER_report.pdf'); }catch(e){} try{ wrapper.remove(); }catch(e){} if(win){ try{ win.close(); }catch(e){} } }, x:20, y:20, html2canvas:{ scale:1 } });
        hideLoading();
        return;
      }
    }catch(e){ console.warn('jsPDF generation failed', e); }

    const w = window.open('','_blank','width=900,height=700');
    if(w){
      w.document.write(reportHtml);
      w.document.close();
      w.focus();
      setTimeout(()=>{ try{ w.print(); }catch(e){} }, 500);
    }
    hideLoading();
  }catch(err){
    console.error('generateWeeklyReport failed', err);
    alert('Failed to generate report — check console');
    hideLoading();
  }
}

// Send report via server-side Apps Script (server will generate PDF & email)
async function sendReport(rangeOverride){
  showLoading('Sending report...');
  const sel = document.getElementById('rangeSelect');
  const rangeDays = typeof rangeOverride !== 'undefined' ? Number(rangeOverride) : (sel ? Number(sel.value||7) : 7);
    try{
    // fetch stored recipients from sheet
    const getResp = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL + '?action=getRecipients');
    const getText = await getResp.text();
    let getJson; try{ getJson = JSON.parse(getText); }catch(e){ getJson = { recipients: [] }; }
    const parts = getJson.recipients || [];
    if(!parts || parts.length === 0){ hideLoading(); return alert('No recipients stored. Add recipients first.'); }
    const resp = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL, { method: 'POST', headers: { 'Content-Type': 'text/plain; charset=utf-8' }, body: JSON.stringify({ action: 'sendReport', recipients: parts, rangeDays }) });
    const text = await resp.text();
    let j;
    try{ j = JSON.parse(text); }catch(e){ j = { status:'error', raw: text }; }
    if(j && j.status === 'ok'){
      const sent = Number(j.sentTo) || 0;
      if(sent > 0){
        alert('Report sent to '+ sent + ' recipient(s)');
      } else {
        // server returned ok but sentTo is 0 — surface details
        console.warn('sendReport returned sentTo=0', j);
        const failList = (j.failures || []).map(f=> `${f.email||'(blank)'}: ${f.error||'unknown'}` ).join('\n');
        alert('No emails were sent (server reported 0). Failures:\n' + (failList || 'none') + '\nCheck server logs and recipient addresses.');
      }
    } else {
      console.error('sendReport failed', j);
      const errMsg = j && j.message ? j.message : JSON.stringify(j);
      alert('Failed to send report — server error: ' + errMsg);
    }
  }catch(err){
    console.error('sendReport error', err);
    alert('Failed to send report — check console');
  }finally{
    hideLoading();
    try{ const btn = document.getElementById('sendReportBtn'); if(btn){ btn.disabled = false; btn.textContent = 'Send Report'; } }catch(e){}
  }
}

// Wire UI once
window.addEventListener('load', ()=>{
  const refresh = document.getElementById('refreshBtn');
  if(refresh) refresh.addEventListener('click', loadAndRender);
  const sel = document.getElementById('rangeSelect');
  if(sel) sel.addEventListener('change', loadAndRender);
  const repBtn = document.getElementById('reportBtn');
  if(repBtn) repBtn.addEventListener('click', generateWeeklyReport);
  const sendBtn = document.getElementById('sendReportBtn');
  if(sendBtn) sendBtn.addEventListener('click', sendReport);
  const addBtn = document.getElementById('addRecipientBtn');
  if(addBtn) addBtn.addEventListener('click', addRecipient);
  // wire sidebar buttons
  try{ attachSidebarHandlers(); }catch(e){ console.warn('attachSidebarHandlers failed', e); }
  // check backend/spreadsheet status
  (async function checkBackend(){
    try{
      const resp = await fetch(GOOGLE_SHEETS_CONFIG.scriptURL + '?action=info');
      const txt = await resp.text(); const j = JSON.parse(txt||'{}');
      const el = document.getElementById('backendStatus');
      if(!el) return;
      if(j && j.configured){ el.textContent = 'Connected'; el.style.color = '#10b981'; }
      else { el.textContent = 'Not configured'; el.style.color = '#ef4444'; }
    }catch(e){ try{ const el = document.getElementById('backendStatus'); if(el){ el.textContent = 'Offline'; el.style.color = '#ef4444'; } }catch(er){} }
  })();
  // report card buttons
  const previewBtn = document.getElementById('previewReportBtn');
  if(previewBtn) previewBtn.addEventListener('click', ()=>{
    const r = document.getElementById('rangeSelect');
    const val = r ? Number(r.value||7) : 7;
    generateWeeklyReport(val);
  });
  const emailBtn = document.getElementById('emailReportBtn');
  if(emailBtn) emailBtn.addEventListener('click', async (ev)=>{
    try{
      emailBtn.disabled = true; emailBtn.textContent = 'Sending...';
      const r = document.getElementById('rangeSelect');
      const val = r ? Number(r.value||7) : 7;
      await sendReport(val);
    }catch(e){ console.error('email report failed', e); alert('Failed to send report — check console'); }
    finally{ try{ emailBtn.disabled = false; emailBtn.textContent = 'Send'; }catch(e){} }
  });

  // Create Report topbar shortcut
  const createBtn = document.getElementById('createReportBtn');
  if(createBtn) createBtn.addEventListener('click', ()=>{
    try{
      // show dashboard section and scroll to report card
      showSection('dashboard');
      setTimeout(()=>{
        const card = document.querySelector('.report-card');
        if(card){
          card.scrollIntoView({behavior:'smooth', block:'center'});
          // subtle highlight
          const prev = card.style.boxShadow;
          card.style.boxShadow = '0 0 0 4px rgba(14,165,163,0.10)';
          setTimeout(()=>{ card.style.boxShadow = prev; }, 1400);
        }
      }, 300);
    }catch(e){ console.warn('create report click failed', e); }
  });

  // Manage Recipients topbar shortcut
  const manageBtn = document.getElementById('manageRecipientsBtn');
  if(manageBtn) manageBtn.addEventListener('click', ()=>{
    try{
      showSection('settings');
      setTimeout(()=>{
        const input = document.getElementById('recipientEmailInput');
        if(input){ input.focus(); input.scrollIntoView({behavior:'smooth', block:'center'}); }
      }, 250);
    }catch(e){ console.warn('manage recipients click failed', e); }
  });
  // load existing recipients
  setTimeout(loadRecipients, 120);
  setTimeout(loadAndRender, 120);

  // global search filter - filters recent orders client-side
  const gs = document.getElementById('globalSearch');
  if(gs){
    gs.addEventListener('input', (ev)=>{
      const q = (ev.target.value||'').trim().toLowerCase();
      const recEl = document.getElementById('recentOrders');
      const orders = window.__BLKPAPER_LAST_ORDERS || [];
      if(!recEl) return;
      const filtered = orders.slice().reverse().filter(o=>{
        if(!q) return true;
        const hay = [o.orderId||o.id, (o.customer && (o.customer.name||o.customer.email)) || '', ...(o.items||[]).map(it=>it.name||it.id||'')].join(' ').toLowerCase();
        return hay.indexOf(q) >= 0;
      }).slice(0,50);
      recEl.innerHTML = '';
      filtered.forEach(o=>{
        const d = document.createElement('div');
        d.className = 'recent-item';
        const thumb = (o.items && o.items[0] && o.items[0].image) ? `<img src="${escapeHtml(o.items[0].image)}" class="recent-thumb"/>` : `<div class="recent-thumb" style="background:#f3f4f6;display:flex;align-items:center;justify-content:center;color:#9ca3af">🛍️</div>`;
        const name = o.items && o.items[0] ? (o.items[0].name || o.items[0].id) : (o.orderId||o.id);
        const customer = o.customer && (o.customer.name||o.customer.email) ? escapeHtml((o.customer.name||o.customer.email)) : 'Guest';
        d.innerHTML = `${thumb}<div class="recent-meta"><div class="name">${escapeHtml(name)}</div><div class="sub">${customer} • ${escapeHtml(o.createdAt||'')}</div></div><div class="recent-right"><div class="amount">${formatMoney(o.total)}</div><div class="status ${((o.status||'').toString().toLowerCase().includes('deliv'))? 'delivered': ((o.status||'').toString().toLowerCase().includes('ship')? 'shipped':'processing')}">${escapeHtml(o.status||o.orderStatus||'Processing')}</div></div>`;
        recEl.appendChild(d);
      });
    });
  }

  // Theme toggle: persist preference in localStorage
  const themeToggle = document.getElementById('themeToggle');
  function applyTheme(pref){
    if(pref === 'dark') document.body.classList.add('dark'); else document.body.classList.remove('dark');
    // set icon
    if(themeToggle) themeToggle.textContent = pref === 'dark' ? '☀️' : '🌙';
  }
  // Init from localStorage or system
  try{
    const saved = localStorage.getItem('blkpaper_theme');
    if(saved){ applyTheme(saved); }
    else if(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches){ applyTheme('dark'); }
    else applyTheme('light');
  }catch(e){}
  if(themeToggle){ themeToggle.addEventListener('click', ()=>{
    try{
      const isDark = document.body.classList.toggle('dark');
      const newTheme = isDark ? 'dark' : 'light';
      localStorage.setItem('blkpaper_theme', newTheme);
      applyTheme(newTheme);
    }catch(e){ console.warn('theme toggle failed', e); }
  }); }
});