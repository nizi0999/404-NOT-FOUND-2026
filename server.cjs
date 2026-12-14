const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(path.join(__dirname, 'Feedme.db'));
db.exec(`PRAGMA foreign_keys=ON;
  CREATE TABLE IF NOT EXISTS pantry_detail (
    id INTEGER PRIMARY KEY REFERENCES pantry(id) ON DELETE CASCADE,
    qty TEXT, type TEXT, barcode TEXT, recorded TEXT
  )`);
function pantry() {
  const state = { foods: [], log: [] };
  for (const row of db.prepare('SELECT p.*, d.qty,d.type,d.barcode,d.recorded FROM pantry p LEFT JOIN pantry_detail d USING(id) ORDER BY p.id DESC').all()) {
    const food = { id: row.id, name: row.food, qty: row.qty ?? [row.quantity,row.unit].join(' ').trim(), date: row.expiry_date, type: row.type || 'Best before', barcode: row.barcode };
    if (row.status === 'Available') state.foods.push(food);
    else state.log.push({ ...food, action: row.status, when: row.recorded || row.expiry_date });
  }
  return state;
}
function catalog() {
  const ingredients = db.prepare('SELECT food,per_person,unit FROM ingredients WHERE recipe_id=? ORDER BY rowid');
  return db.prepare('SELECT * FROM recipes ORDER BY id').all().map(r => ({...r, ingredients: ingredients.all(r.id)}));
}
function change({action, item, before, when}) {
  if (!item || !Number.isSafeInteger(item.id) || !['add','edit','Used','Wasted','delete'].includes(action)) throw Error('Invalid change');
  const existing = pantry().foods.find(f => f.id === item.id);
  if (action !== 'add' && (!existing || Object.keys(existing).some(k => existing[k] !== before?.[k]))) throw Error('Item changed. Reload before editing.');
  if (action === 'delete') return db.prepare('DELETE FROM pantry WHERE id=?').run(item.id);
  if (!item.name?.trim() || !item.qty?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !['Use by','Best before'].includes(item.type)) throw Error('Invalid food');
  const parts = item.qty.trim().match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  const quantity = Number(parts?.[1]) || 1, unit = parts?.[2] ?? item.qty;
  const status = ['Used','Wasted'].includes(action) ? action : 'Available';
  const fields = [item.name,quantity,unit,item.date,status,item.id];
  if (action === 'add') db.prepare('INSERT INTO pantry(food,quantity,unit,expiry_date,status,id) VALUES(?,?,?,?,?,?)').run(...fields);
  else db.prepare('UPDATE pantry SET food=?,quantity=?,unit=?,expiry_date=?,status=? WHERE id=?').run(...fields);
  db.prepare('INSERT OR REPLACE INTO pantry_detail VALUES(?,?,?,?,?)').run(item.id,item.qty,item.type,item.barcode || null,when || null);
}
const host = '127.0.0.1:8000';
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png'};
http.createServer(async (req,res) => {
  const json = (status,value) => {res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}); res.end(JSON.stringify(value));};
  if (req.headers.host !== host) return json(403,'Invalid host');
  try {
    if (req.url === '/api/kitchen' && req.method === 'GET') return json(200,{...pantry(),recipes:catalog()});
    if (req.url === '/api/pantry' && req.method === 'POST') {
      if (req.headers.origin !== 'http://' + host || req.headers['content-type'] !== 'application/json') return json(403,'Invalid origin');
      let body = '';
      for await (const chunk of req) { body += chunk; if(body.length > 16384) return json(413,'Too large'); }
      const mutation = JSON.parse(body);
      db.exec('BEGIN IMMEDIATE');
      try { change(mutation); db.exec('COMMIT'); } catch(e) { db.exec('ROLLBACK'); throw e; }
      return json(200,pantry());
    }
    const file = req.url === '/' ? 'index.html' : req.url.slice(1);
    if(req.method !== 'GET' || !/^(index\.html|app\.js|zxing\.js|refresh\.css|images\/[\w.-]+\.(jpg|png))$/.test(file)) return json(404,'Not found');
    const bytes = fs.readFileSync(path.join(__dirname,file));
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]+'; charset=utf-8'}); res.end(bytes);
  } catch(e) { json(400,e.message); }
}).listen(8000,'127.0.0.1',()=>console.log('Feedme ready: http://' + host));
