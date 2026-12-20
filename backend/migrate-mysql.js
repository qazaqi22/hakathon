// Run against a NEW, empty Neon database, with the application stopped.
require('dotenv').config();
const mysql=require('mysql2/promise');
const db=require('./db');
const tables=['products','shop_users','shop_categories','shop_hidden_products','shop_orders','shop_order_items','shop_favorites','shop_designs','shop_notifications','shop_addresses','shop_verified_emails','shop_admin_settings','shop_inventory','shop_coupons','shop_audit'];
const ident=s=>{if(!/^[a-z_][a-z0-9_]*$/i.test(s))throw Error('Unexpected identifier');return '"'+s+'"';};
async function main(){
 const source=await mysql.createConnection({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD,database:process.env.DB_NAME||'ghurza_db',dateStrings:true});
 let target;
 try{
 const [existing]=await source.query('SHOW TABLES');const names=new Set(existing.map(r=>Object.values(r)[0]));
 if(!names.has('products'))throw Error('Source products table missing');
 const unknown=[...names].filter(n=>!tables.includes(n)&&!['shop_sessions','shop_email_codes'].includes(n));if(unknown.length)throw Error('Unmapped source tables: '+unknown.join(', '));
 const [before]=await db.query("SELECT tablename FROM pg_tables WHERE schemaname='public'");if(before.length)throw Error('Use a fresh empty Neon database; existing tables found');
 // Avoid creating a new admin before copying existing user IDs.
 delete process.env.ADMIN_EMAIL;delete process.env.ADMIN_PASSWORD;
 await require('./shop').init();
 target=await db.getConnection();await target.beginTransaction();
 await source.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');await source.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
 for(const table of tables){if(!names.has(table))continue;
 const [columns]=await target.execute('SELECT column_name,data_type,is_identity FROM information_schema.columns WHERE table_schema=? AND table_name=?',['public',table]);
 const [rows]=await source.query('SELECT * FROM `'+table+'`');
 if(table==='shop_admin_settings')await target.query('DELETE FROM shop_admin_settings');
 for(const row of rows){const keys=Object.keys(row);for(const k of keys)if(!columns.some(c=>c.column_name===k))throw Error('Unmapped column '+table+'.'+k);
 const values=keys.map(k=>{const v=row[k],type=columns.find(c=>c.column_name===k).data_type;if(v==null)return v;if(type==='boolean')return Boolean(Number(v));if(type==='json'||type==='jsonb')return typeof v==='string'?v:JSON.stringify(v);return v;});
 await target.execute('INSERT INTO '+ident(table)+' ('+keys.map(ident).join(',')+') VALUES ('+keys.map(()=>'?').join(',')+')',values);}
 const [[count]]=await target.query('SELECT COUNT(*)::int n FROM '+ident(table));if(count.n!==rows.length)throw Error('Count mismatch '+table);
 for(const col of columns.filter(c=>c.is_identity==='YES'))await target.execute('SELECT setval(pg_get_serial_sequence(?,?), COALESCE(MAX('+ident(col.column_name)+'),1), COUNT(*)>0) FROM '+ident(table),[table,col.column_name]);
 console.log(table+': '+rows.length+' rows');}
 await target.query('INSERT INTO shop_categories SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category <> \'\' ON CONFLICT DO NOTHING');
 await target.commit();console.log('Migration complete. Users must sign in again.');
 }catch(e){if(target)await target.rollback();throw e;}finally{if(target)target.release();await source.end();await db.end();}
}
main().catch(e=>{console.error('Migration failed:',e.message);process.exitCode=1;});
