/*
	BLKPAPER POS - Google Apps Script (copy-paste ready)

	Features:
	- setupBLKPAPERPOS(): creates spreadsheet and sheets with headers and saves the ID to script properties
	- doGet / doPost handlers for actions: getProducts, getOrders, getRecipients, getSummary, appendOrder, addRecipient, removeRecipient, seedProducts, createProduct, sendReport, sendBill, debugSend
	- Defensive checks and helpful error messages so you can paste this into the Apps Script editor and run `setupBLKPAPERPOS()` once to initialize.

	Deployment:
	- Deploy as Web App (Execute as: Me, Who has access: Anyone) and paste the URL into frontends.
	- Run `runSendTestEmailForEditor()` once from the editor to grant MailApp permissions.
*/

const PROPS = PropertiesService.getScriptProperties();
const SPREADSHEET_KEY = 'BLKPAPER_POS_SPREADSHEET_ID';
// Hardcoded spreadsheet ID - update this if using a different sheet
const HARDCODED_SPREADSHEET_ID = '1NsiaM3eY9FtIYDUj8HfkjRo44pNpD7cDPsVGHCq2MTk';

function validateToken(token){
	// Token protection disabled by default for ease of use. Return true to accept all requests.
	// To re-enable, check against PROPS.getProperty('BLKPAPER_API_TOKEN')
	return true;
}

function createNewSpreadsheet(){
	// Create a brand new spreadsheet and save its ID
	const ss = SpreadsheetApp.create('BLKPAPER_POS_Data');
	const id = ss.getId();
	PROPS.setProperty(SPREADSHEET_KEY, id);
	Logger.log('Created new spreadsheet with ID: ' + id);
	Logger.log('Spreadsheet URL: ' + ss.getUrl());
	Logger.log('Direct link: https://docs.google.com/spreadsheets/d/' + id + '/edit');
	return { spreadsheetId: id, url: ss.getUrl() };
}

function setupBLKPAPERPOS(){
	// Use existing spreadsheet if available, otherwise create new one
	let id = HARDCODED_SPREADSHEET_ID;
	let ss;
	try{
		ss = SpreadsheetApp.openById(id);
		Logger.log('Using existing spreadsheet: ' + id);
	}catch(e){
		// If hardcoded ID doesn't exist, create a new one
		Logger.log('Hardcoded spreadsheet not found, creating new one');
		const result = createNewSpreadsheet();
		id = result.spreadsheetId;
		ss = SpreadsheetApp.openById(id);
	}
	PROPS.setProperty(SPREADSHEET_KEY, id);

	// Products sheet
	let prod = ss.getSheetByName('Products');
	if(!prod) prod = ss.insertSheet('Products');
	prod.clear();
	prod.appendRow(['id','name','category','price','buyingPrice','stock','image']);

	// Orders sheet
	let ord = ss.getSheetByName('Orders');
	if(!ord) ord = ss.insertSheet('Orders');
	ord.clear();
	ord.appendRow(['orderId','createdAt','cashier','payment','customerName','customerEmail','customerPhone','customerAddress','itemsJson','subtotal','tax','total','profit','stockChangesJson']);

	// Recipients sheet
	let rec = ss.getSheetByName('Recipients');
	if(!rec) rec = ss.insertSheet('Recipients');
	rec.clear();
	rec.appendRow(['email']);

	Logger.log('');
	Logger.log('=== SETUP COMPLETE ===');
	Logger.log('Spreadsheet ID: ' + id);
	Logger.log('Spreadsheet URL: ' + ss.getUrl());
	Logger.log('======================');
	
	return { status: 'ok', spreadsheetId: id, url: ss.getUrl() };
}

function getSpreadsheet(){
	let id = PROPS.getProperty(SPREADSHEET_KEY);
	if(!id) id = HARDCODED_SPREADSHEET_ID;
	if(!id) throw new Error('Spreadsheet not configured. Run setupBLKPAPERPOS() from the Apps Script editor.');
	return SpreadsheetApp.openById(id);
}

// Run this function once from Apps Script editor to grant permissions
function grantSpreadsheetPermissions(){
	try{
		Logger.log('Testing spreadsheet access...');
		Logger.log('Spreadsheet ID: ' + HARDCODED_SPREADSHEET_ID);
		Logger.log('Direct link: https://docs.google.com/spreadsheets/d/' + HARDCODED_SPREADSHEET_ID + '/edit');
		
		const ss = SpreadsheetApp.openById(HARDCODED_SPREADSHEET_ID);
		Logger.log('✓ Successfully accessed spreadsheet: ' + ss.getName());
		Logger.log('✓ Spreadsheet URL: ' + ss.getUrl());
		
		// Test reading sheets
		const sheets = ss.getSheets();
		Logger.log('✓ Found ' + sheets.length + ' sheets: ' + sheets.map(s=>s.getName()).join(', '));
		
		// Test writing to Products sheet
		const prodSheet = ss.getSheetByName('Products');
		if(prodSheet){
			Logger.log('✓ Products sheet exists with ' + prodSheet.getLastRow() + ' rows');
		}else{
			Logger.log('⚠ Products sheet not found - run setupBLKPAPERPOS() first');
		}
		
		// Save to properties
		PROPS.setProperty(SPREADSHEET_KEY, HARDCODED_SPREADSHEET_ID);
		Logger.log('✓ Saved spreadsheet ID to properties');
		Logger.log('');
		Logger.log('=== COPY THIS LINK TO OPEN YOUR SPREADSHEET ===');
		Logger.log(ss.getUrl());
		Logger.log('===============================================');
		
		return { status: 'ok', message: 'All permissions granted successfully!', url: ss.getUrl() };
	}catch(e){
		Logger.log('✗ ERROR: ' + e.message);
		Logger.log('Make sure:');
		Logger.log('1. The spreadsheet ID is correct: ' + HARDCODED_SPREADSHEET_ID);
		Logger.log('2. You have edit access to this spreadsheet');
		Logger.log('3. The spreadsheet exists at: https://docs.google.com/spreadsheets/d/' + HARDCODED_SPREADSHEET_ID + '/edit');
		Logger.log('4. Click "Review Permissions" when prompted and authorize this script');
		throw e;
	}
}

function safeGetSheet(ss, name){
	if(!ss) throw new Error('Spreadsheet reference missing');
	const sheet = ss.getSheetByName(name);
	if(!sheet) throw new Error('Expected sheet "' + name + '" not found. Run setupBLKPAPERPOS() to initialize.');
	return sheet;
}

function getRecipientsFromSheet(){
	try{
		const ss = getSpreadsheet();
		const sheet = ss.getSheetByName('Recipients');
		if(!sheet) return [];
		const vals = sheet.getDataRange().getValues();
		if(vals.length <= 1) return [];
		vals.shift();
		return vals.map(r=>String(r[0]||'').trim()).filter(Boolean);
	}catch(e){ Logger.log('getRecipientsFromSheet error: %s', String(e && e.message)); return []; }
}

function getProductsFromSheet(){
	try{
		const ss = getSpreadsheet();
		const sheet = ss.getSheetByName('Products');
		if(!sheet) return [];
		const values = sheet.getDataRange().getValues();
		if(values.length <= 1) return [];
		const headers = values.shift().map(h=>String(h||''));
		return values.map(r=>{ const obj = {}; headers.forEach((h,i)=> obj[h]=r[i]); obj.price = Number(obj.price)||0; obj.stock = Number(obj.stock)||0; obj.buyingPrice = Number(obj.buyingPrice)||0; return obj; });
	}catch(e){ Logger.log('getProductsFromSheet error: %s', String(e && e.message)); return []; }
}

function fetchOrdersFromSheet(){
	try{
		const ss = getSpreadsheet();
		const sheet = ss.getSheetByName('Orders');
		if(!sheet) return [];
		const values = sheet.getDataRange().getValues();
		if(values.length <= 1) return [];
		const headers = values.shift().map(h=>String(h||''));
		const lower = headers.map(h=>h.toLowerCase());
		return values.map(r=>{
			const obj = {};
			headers.forEach((h,i)=> obj[h]=r[i]);
			obj.subtotal = Number(obj.subtotal) || 0;
			obj.tax = Number(obj.tax) || 0;
			obj.total = Number(obj.total) || 0;
			obj.profit = Number(obj.profit) || 0;
			if(obj.itemsJson){ try{ obj.items = JSON.parse(obj.itemsJson); }catch(e){ obj.items = []; } }
			if(obj.stockChangesJson){ try{ obj.stockChanges = JSON.parse(obj.stockChangesJson); }catch(e){ obj.stockChanges = []; } }
			const nameIdx = lower.indexOf('customername');
			const emailIdx = lower.indexOf('customeremail');
			const phoneIdx = lower.indexOf('customerphone');
			const addrIdx = lower.indexOf('customeraddress');
			obj.customer = {
				name: nameIdx>=0? (r[nameIdx]||'') : '',
				email: emailIdx>=0? (r[emailIdx]||'') : '',
				phone: phoneIdx>=0? (r[phoneIdx]||'') : '',
				address: addrIdx>=0? (r[addrIdx]||'') : ''
			};
			return obj;
		});
	}catch(e){ Logger.log('fetchOrdersFromSheet error: %s', String(e && e.message)); return []; }
}

function buildReportHtml(orders, sinceDate, toDate){
	const totalOrders = orders.length;
	const totalSales = orders.reduce((s,o)=>s + (Number(o.total)||0),0);
	const totalProfit = orders.reduce((s,o)=>s + (Number(o.profit)||0),0);
	const prodMap = {};
	orders.forEach(o=>{ (o.items||[]).forEach(it=>{ const id = it.id||it.name; const name = it.name||id; const q = Number(it.qty||it.quantity||0); if(!prodMap[id]) prodMap[id]={name,qty:0}; prodMap[id].qty += q; }); });
	const topProducts = Object.values(prodMap).sort((a,b)=>b.qty-a.qty).slice(0,10);
	const pay = {};
	orders.forEach(o=>{ const m = (o.payment||'unknown').toString().toLowerCase(); pay[m] = (pay[m]||0) + (Number(o.total)||0); });
	const fmt = function(d){ return Utilities.formatDate(new Date(d), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'); };
	const period = Utilities.formatDate(sinceDate, Session.getScriptTimeZone(), 'yyyy-MM-dd') + ' — ' + Utilities.formatDate(toDate, Session.getScriptTimeZone(), 'yyyy-MM-dd');
	const rows = topProducts.map(p=> `<tr><td>${p.name}</td><td style="text-align:right">${p.qty}</td></tr>`).join('');
	const payRows = Object.keys(pay).map(k=>`<tr><td>${k.toUpperCase()}</td><td style="text-align:right">${pay[k].toFixed(2)}</td></tr>`).join('');
	const recentRows = orders.slice().reverse().slice(0,30).map(o=>`<tr><td>${o.orderId||o.id||''}</td><td>${(o.customer && (o.customer.name||o.customer.email))||'Guest'}</td><td style="text-align:right">${(Number(o.total)||0).toFixed(2)}</td><td>${o.createdAt||''}</td></tr>`).join('');
	return `<!doctype html><html><head><meta charset="utf-8"><title>BLKPAPER Report</title><style>body{font-family:Arial,Helvetica,sans-serif;color:#111;padding:18px}h1{font-size:18px}table{width:100%;border-collapse:collapse}th,td{padding:6px;border:1px solid #ddd;text-align:left}th{background:#f6f7f9}</style></head><body>` +
		`<h1>BLKPAPER — Business Report</h1><div><strong>Period:</strong> ${period}</div>` +
		`<div style="margin-top:12px"><strong>Total Orders:</strong> ${totalOrders} &nbsp; <strong>Total Sales:</strong> ${totalSales.toFixed(2)} &nbsp; <strong>Total Profit:</strong> ${totalProfit.toFixed(2)}</div>` +
		`<h3 style="margin-top:14px">Top Products</h3><table><thead><tr><th>Product</th><th>Qty</th></tr></thead><tbody>${rows}</tbody></table>` +
		`<h3 style="margin-top:14px">Payment Summary</h3><table><thead><tr><th>Method</th><th>Total</th></tr></thead><tbody>${payRows}</tbody></table>` +
		`<h3 style="margin-top:14px">Recent Orders</h3><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Date</th></tr></thead><tbody>${recentRows}</tbody></table>` +
		`<div style="margin-top:18px;font-size:12px;color:#666">Generated: ${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm')}</div></body></html>`;
}

function buildBillHtml(order){
	const tz = Session.getScriptTimeZone();
	const when = order && order.createdAt ? Utilities.formatDate(new Date(order.createdAt), tz, 'yyyy-MM-dd HH:mm') : Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm');
	const itemsRows = (order.items||[]).map(i=>`<tr><td style="padding:6px">${i.qty}</td><td style="padding:6px">${i.name}</td><td style="padding:6px;text-align:right">${Number(i.price||0).toFixed(2)}</td><td style="padding:6px;text-align:right">${Number(i.amount||0).toFixed(2)}</td></tr>`).join('');
	return `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${order.id}</title><style>body{font-family:Arial,Helvetica,sans-serif;color:#111;padding:18px}h1{font-size:18px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #eee}</style></head><body>`+
		`<h1>BLKPAPER — Invoice</h1><div><strong>Order:</strong> ${order.id} &nbsp; <strong>Date:</strong> ${when}</div>`+
		`<div style="margin-top:12px"><strong>Customer:</strong> ${order.customer && order.customer.name ? order.customer.name : 'Guest'} ${order.customer && order.customer.email ? ' — '+order.customer.email : ''}</div>`+
		`<table style="margin-top:12px;border-collapse:collapse"><thead><tr><th style="text-align:left;padding:6px">Qty</th><th style="text-align:left;padding:6px">Item</th><th style="text-align:right;padding:6px">Price</th><th style="text-align:right;padding:6px">Amount</th></tr></thead><tbody>${itemsRows}</tbody></table>`+
		`<div style="margin-top:12px;text-align:right"><div>Subtotal: ${Number(order.subtotal||0).toFixed(2)}</div><div style="font-weight:700">Total: ${Number(order.total||0).toFixed(2)}</div></div>`+
		`<div style="margin-top:18px;font-size:12px;color:#666">Thank you for shopping with BLKPAPER</div></body></html>`;
}

function parseRequest(e){
	try{
		if(e.postData && e.postData.contents){
			return JSON.parse(e.postData.contents);
		} else if(e.parameter && e.parameter.payload){
			return JSON.parse(e.parameter.payload);
		} else {
			return Object.assign({}, e.parameter || {});
		}
	}catch(err){ return {}; }
}

function doGet(e){
	const action = (e.parameter && e.parameter.action) || '';
	try{
		if(action==='getProducts'){
			const products = getProductsFromSheet();
			return ContentService.createTextOutput(JSON.stringify({products})).setMimeType(ContentService.MimeType.JSON);
		}
		if(action==='getOrders'){
			const orders = fetchOrdersFromSheet();
			return ContentService.createTextOutput(JSON.stringify({orders})).setMimeType(ContentService.MimeType.JSON);
		}
		if(action==='getRecipients'){
			const recipients = getRecipientsFromSheet();
			return ContentService.createTextOutput(JSON.stringify({recipients})).setMimeType(ContentService.MimeType.JSON);
		}
		if(action==='getSummary' || action==='info'){
			const orders = fetchOrdersFromSheet();
			const products = getProductsFromSheet();
			const totalOrders = orders.length;
			const totalSales = orders.reduce((s,o)=>s + (Number(o.total)||0),0);
			const totalProfit = orders.reduce((s,o)=>s + (Number(o.profit)||0),0);
			const pending = orders.filter(o=>{ const s = (o.status||o.orderStatus||'').toString().toLowerCase(); if(s) return !(s.includes('deliv') || s.includes('shipped') || s.includes('completed')); const d = o.createdAt ? new Date(o.createdAt) : null; if(d){ return (new Date() - d) / (1000*60*60*24) <= 7; } return false; }).length;
			const outOfStock = products.filter(p=> Number(p.stock||0) <= 0).length;
			return ContentService.createTextOutput(JSON.stringify({ totalOrders, totalSales, totalProfit, pendingDeliveries: pending, outOfStock })).setMimeType(ContentService.MimeType.JSON);
		}
		return ContentService.createTextOutput(JSON.stringify({status:'ok'})).setMimeType(ContentService.MimeType.JSON);
	}catch(err){ return ContentService.createTextOutput(JSON.stringify({status:'error',message:String(err && err.message)})).setMimeType(ContentService.MimeType.JSON); }
}

function doPost(e){
	const body = parseRequest(e) || {};
	const action = (body.action || (e.parameter && e.parameter.action) || '').toString();
	try{
		if(action==='appendOrder'){
			const order = body.order || body;
			try{ Logger.log('appendOrder payload: %s', JSON.stringify(order)); }catch(ee){}
			const ss = getSpreadsheet();
			const sheet = safeGetSheet(ss, 'Orders');
			const stockChanges = [];
			try{
				const pSheet = ss.getSheetByName('Products');
				if(pSheet){
					const values = pSheet.getDataRange().getValues();
					if(values.length < 2){ Logger.log('Stock update: Products sheet has no data rows'); }
					const headers = values[0] || [];
					const lowerHeaders = headers.map(h=>String(h||'').toLowerCase());
					const idCol = lowerHeaders.indexOf('id');
					const stockCol = lowerHeaders.indexOf('stock');
					const buyPriceCol = lowerHeaders.indexOf('buyingprice');
					if(idCol < 0 || stockCol < 0){
						Logger.log('Stock update: Missing required headers. idCol=%s stockCol=%s headers=%s', idCol, stockCol, JSON.stringify(lowerHeaders));
					} else {
						const idToRow = {};
						for(let r=1;r<values.length;r++){
							const rowId = String(values[r][idCol]||'').trim();
							if(rowId) idToRow[rowId]=r+1; // 1-based sheet rows
						}
					order.items = order.items || [];
					let orderProfit = 0;
					order.items.forEach(it=>{
							const pid = String(it.id || it.productId || it.sku || '').trim();
						const qty = Number(it.qty || it.quantity || 0);
						if(!pid || qty<=0) return;
							const rowNum = idToRow[pid];
							if(!rowNum){ Logger.log('Stock update: product ID not found in sheet: %s', pid); return; }
							const cell = pSheet.getRange(rowNum, stockCol+1);
							const curRaw = cell.getValue();
							const cur = Number(curRaw);
							if(isNaN(cur)){
								Logger.log('Stock update: non-numeric stock for ID %s at row %s: %s', pid, rowNum, String(curRaw));
							}
						const next = Math.max(0, cur - qty);
						cell.setValue(next);
						let buyPrice = 0;
						if(buyPriceCol >= 0) buyPrice = Number(values[rowNum-1][buyPriceCol]) || 0;
						const sellPrice = Number(it.price || 0);
						orderProfit += (sellPrice - buyPrice) * qty;
						stockChanges.push({id:pid,old:cur,new:next,qtyTaken:qty,row:rowNum,buyPrice:buyPrice,sellPrice:sellPrice});
					});
					order.profit = Math.round((orderProfit + Number.EPSILON) * 100) / 100;
					}
				}
			}catch(e){ Logger.log('Stock update error: %s', String(e && e.message)); }
			const customer = order.customer || {};
			// Build row in the same column order as the sheet's header to avoid data validation errors
			try{
				const headerRow = sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0].map(h=>String(h||'').toLowerCase());
				const row = headerRow.map(h=>{
					switch(h){
						case 'orderid': return order.id||'';
						case 'createdat': return order.createdAt||new Date().toISOString();
						case 'cashier': return order.cashier||'';
						case 'payment': return order.payment||'';
						case 'status': return order.status||'pending';
						case 'customername': return customer.name||'';
						case 'customeremail': return customer.email||'';
						case 'customerphone': return customer.phone||'';
						case 'customeraddress': return customer.address||'';
						case 'itemsjson': return JSON.stringify(order.items||[]);
						case 'subtotal': return order.subtotal||0;
						case 'tax': return order.tax||0;
						case 'total': return order.total||0;
						case 'profit': return order.profit||0;
						case 'stockchangesjson': return JSON.stringify(stockChanges||[]);
						default: return '';
					}
				});
				sheet.appendRow(row);
			}catch(err){
				// Fallback to previous schema if header parsing fails
				sheet.appendRow([order.id||'', order.createdAt||new Date().toISOString(), order.cashier||'', order.payment||'', customer.name||'', customer.email||'', customer.phone||'', customer.address||'', JSON.stringify(order.items||[]), order.subtotal||0, order.tax||0, order.total||0, order.profit||0, JSON.stringify(stockChanges||[])]);
			}
			return ContentService.createTextOutput(JSON.stringify({status:'ok',stockChanges:stockChanges.length || 0})).setMimeType(ContentService.MimeType.JSON);
		}
		if(action==='seedProducts'){
			const products = body.products || [];
			const ss = getSpreadsheet();
			const sheet = safeGetSheet(ss, 'Products');
			const rows = products.map(p=>[p.id,p.name,p.category,p.price,p.buyingPrice||0,p.stock,p.image||'']);
			if(rows.length) sheet.getRange(sheet.getLastRow()+1,1,rows.length,rows[0].length).setValues(rows);
			return ContentService.createTextOutput(JSON.stringify({status:'ok',inserted:rows.length})).setMimeType(ContentService.MimeType.JSON);
		}
		if(action==='createProduct'){
			const product = body.product || {};
			const ss = getSpreadsheet();
			const sheet = safeGetSheet(ss, 'Products');
			sheet.appendRow([product.id||'', product.name||'', product.category||'', product.price||0, product.buyingPrice||0, product.stock||0, product.image||'']);
			return ContentService.createTextOutput(JSON.stringify({status:'ok'})).setMimeType(ContentService.MimeType.JSON);
		}
		return ContentService.createTextOutput(JSON.stringify({status:'unknown-action'})).setMimeType(ContentService.MimeType.JSON);
	}catch(err){
		return ContentService.createTextOutput(JSON.stringify({status:'error',message:String(err && err.message)})).setMimeType(ContentService.MimeType.JSON);
	}
}

// helper: return spreadsheet info
function getSpreadsheetInfo(){
	const id = PROPS.getProperty(SPREADSHEET_KEY) || '';
	if(!id) return {configured:false};
	const ss = SpreadsheetApp.openById(id);
	return {configured:true,id:id,url:ss.getUrl(),sheets:ss.getSheets().map(s=>s.getName())};
}

// helper to reset stored spreadsheet id (careful)
function resetBLKPAPERPOS(){ PROPS.deleteProperty(SPREADSHEET_KEY); return {status:'ok'}; }
