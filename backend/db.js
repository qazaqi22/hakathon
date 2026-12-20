require('dotenv').config({path:require('node:path').join(__dirname,'.env')});
const {Pool}=require('pg');
if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required (Neon connection string)');
const pool=new Pool({connectionString:process.env.DATABASE_URL,max:10});
// Preserve the existing route result contract while using PostgreSQL.
function wrap(client){
 async function query(sql,params=[]){let i=0;const result=await client.query(sql.replace(/\?/g,()=>`$${++i}`),params);return [result.command==='SELECT'?result.rows:{insertId:result.rows[0]?.id,affectedRows:result.rowCount}];}
 return {query,execute:query};
}
module.exports={...wrap(pool),end:()=>pool.end(),async getConnection(){const c=await pool.connect();return {...wrap(c),beginTransaction:()=>c.query('BEGIN'),commit:()=>c.query('COMMIT'),rollback:()=>c.query('ROLLBACK'),release:()=>c.release()};}};
