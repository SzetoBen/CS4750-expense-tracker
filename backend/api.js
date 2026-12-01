const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./config/db');
const router = express.Router();

function fail(status, message) { throw Object.assign(new Error(message), {status}); }
function text(v, max) {
    if (typeof v !== 'string' || !v.trim() || v.trim().length > max) fail(400, 'Invalid text field');
    return v.trim();
}
function id(v) {
    if (!/^[1-9]\d*$/.test(String(v)) || Number(v) > 2147483647) fail(400, 'Invalid ID');
    return Number(v);
}
function amount(v) {
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(String(v)) || Number(v) <= 0) fail(400, 'Invalid amount');
    return String(v);
}
function date(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) fail(400, 'Invalid date');
    const d = new Date(v + 'T00:00:00Z');
    if (!Number.isFinite(+d) || d.toISOString().slice(0,10) !== v || v < '1000-01-01') fail(400, 'Invalid date');
    return v;
}
function description(v) {
    if (v == null || v === '') return null;
    return text(v, 10000);
}
function password(v) {
    if (typeof v !== 'string' || v.length < 8 || Buffer.byteLength(v) > 72) fail(400, 'Password must be at least 8 characters and at most 72 bytes');
    return v;
}
function email(v) {
    const e = text(v, 255).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) fail(400, 'Invalid email');
    return e;
}
async function rows(sql, args = [], conn = db) {
    const [result] = await conn.execute(sql, args);
    return result;
}
async function transaction(fn) {
    const conn = await db.getConnection();
    try { await conn.beginTransaction(); const result = await fn(conn); await conn.commit(); return result; }
    catch (e) { await conn.rollback(); throw e; }
    finally { conn.release(); }
}
function secret() {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) fail(500, 'Authentication not configured');
    return process.env.JWT_SECRET;
}
function token(user) {
    return jwt.sign({sub: String(user.user_id)}, secret(), {algorithm:'HS256', expiresIn:'2h'});
}
function auth(req, res, next) {
    const key = secret();
    try {
        const match = /^Bearer (\S+)$/.exec(req.headers.authorization || '');
        if (!match) throw new Error();
        const claims = jwt.verify(match[1], key, {algorithms:['HS256']});
        req.userId = id(claims.sub);
    } catch { return res.status(401).json({message:'Invalid or missing token'}); }
    next();
}
router.post('/auth/signup', async (req,res) => {
    secret();
    const b = req.body || {};
    const name = text(b.name,100), address = email(b.email);
    const hash = await bcrypt.hash(password(b.password),12);
    const user = await transaction(async conn => {
        // The schema requires one account at registration; no actual bank number is collected.
        const a = await rows('INSERT INTO Account (type,name,number) VALUES (?,?,?)',
            ['Other','Personal account','Not provided'],conn);
        const u = await rows('INSERT INTO User (name,email,password,account_id) VALUES (?,?,?,?)',
            [name,address,hash,a.insertId],conn);
        return {user_id:u.insertId,name,email:address,account_id:a.insertId};
    });
    res.status(201).json({user,token:token(user)});
});
router.post('/auth/login', async (req,res) => {
    secret();
    const b = req.body || {};
    const address = email(b.email);
    if (typeof b.password !== 'string' || Buffer.byteLength(b.password)>72) fail(401,'Invalid credentials');
    const [u] = await rows('SELECT user_id,name,email,password,account_id FROM User WHERE email=?',[address]);
    if (!u || !/^\$2[aby]\$/.test(u.password) || !await bcrypt.compare(b.password,u.password)) fail(401,'Invalid credentials');
    delete u.password;
    res.json({user:u,token:token(u)});
});
router.get('/auth/me',auth,async(req,res)=>{
    const [user]=await rows('SELECT user_id,name,email,account_id FROM User WHERE user_id=?',[req.userId]);
    if(!user) fail(404,'User not found');
    res.json(user);
});

for (const [route,table,key] of [['categories','Category','category_id'],['merchants','Merchant','merchant_id'],['payment-methods','PaymentMethod','method_id']]) {
    router.get('/'+route,async(req,res)=>res.json(await rows('SELECT '+key+',name FROM '+table+' ORDER BY name')));
}
router.use(auth);

router.post('/merchants', async (req, res) => {
    const name = text(req.body?.name, 100);
    const merchant = await transaction(async conn => {
        const [existing] = await rows('SELECT merchant_id, name FROM Merchant WHERE LOWER(name) = LOWER(?) LIMIT 1', [name], conn);
        if (existing) return { ...existing, created: false };
        const r = await rows('INSERT INTO Merchant (name) VALUES (?)', [name], conn);
        return { merchant_id: r.insertId, name, created: true };
    });
    res.status(merchant.created ? 201 : 200).json({ merchant_id: merchant.merchant_id, name: merchant.name });
});

function filters(q, userId) {
    const where=['e.user_id=?'], args=[userId];
    for (const k of ['category_id','method_id','merchant_id']) {
        if(q[k]!==undefined){where.push('e.'+k+'=?');args.push(id(q[k]));}
    }
    for (const [param, col] of [['category','c.name'],['method','p.name'],['merchant','m.name']]) {
        if(q[param]!==undefined){where.push('LOCATE(LOWER(?), LOWER('+col+'))=1');args.push(text(q[param],100));}
    }
    if(q.start_date!==undefined){where.push('e.date>=?');args.push(date(q.start_date));}
    if(q.end_date!==undefined){where.push('e.date<=?');args.push(date(q.end_date));}
    if(q.start_date && q.end_date && q.start_date>q.end_date) fail(400,'Invalid date range');
    if(q.search!==undefined){where.push('LOCATE(?, e.description)>0');args.push(text(q.search,255));}
    if(q.tag_id!==undefined){
        where.push('EXISTS (SELECT 1 FROM ExpenseTag et JOIN Tag t ON t.tag_id=et.tag_id WHERE et.expense_id=e.expense_id AND t.user_id=e.user_id AND t.tag_id=?)');
        args.push(id(q.tag_id));
    }
    return {where:where.join(' AND '),args};
}
const expenseSelect='SELECT e.expense_id,e.amount,e.date,e.description,e.user_id,e.category_id,e.method_id,e.merchant_id,c.name AS category,p.name AS payment_method,m.name AS merchant FROM Expense e JOIN Category c ON c.category_id=e.category_id JOIN PaymentMethod p ON p.method_id=e.method_id JOIN Merchant m ON m.merchant_id=e.merchant_id';
router.get('/expenses',async(req,res)=>{
    const f=filters(req.query,req.userId);
    res.json(await rows(expenseSelect+' WHERE '+f.where+' ORDER BY e.date DESC,e.expense_id DESC',f.args));
});
router.get('/expenses/:id',async(req,res)=>{
    const [item]=await rows(expenseSelect+' WHERE e.expense_id=? AND e.user_id=?',[id(req.params.id),req.userId]);
    if(!item) fail(404,'Expense not found');
    res.json(item);
});
function expense(b){return [amount(b.amount),date(b.date),description(b.description),id(b.category_id),id(b.method_id),id(b.merchant_id)];}
router.post('/expenses',async(req,res)=>{
    const r=await rows('INSERT INTO Expense (amount,date,description,category_id,method_id,merchant_id,user_id) VALUES (?,?,?,?,?,?,?)',[...expense(req.body||{}),req.userId]);
    res.status(201).json({expense_id:r.insertId});
});
router.put('/expenses/:id',async(req,res)=>{
    const key=id(req.params.id);
    const r=await rows('UPDATE Expense SET amount=?,date=?,description=?,category_id=?,method_id=?,merchant_id=? WHERE expense_id=? AND user_id=?',[...expense(req.body||{}),key,req.userId]);
    if(!r.affectedRows) fail(404,'Expense not found');
    res.json({expense_id:key});
});
router.delete('/expenses/:id',async(req,res)=>{
    const key=id(req.params.id);
    await transaction(async conn=>{
        const [item]=await rows('SELECT expense_id FROM Expense WHERE expense_id=? AND user_id=? FOR UPDATE',[key,req.userId],conn);
        if(!item) fail(404,'Expense not found');
        await rows('DELETE FROM ExpenseTag WHERE expense_id=?',[key],conn);
        await rows('DELETE FROM Expense WHERE expense_id=? AND user_id=?',[key,req.userId],conn);
    });
    res.sendStatus(204);
});
router.get('/summary',async(req,res)=>{
    const f=filters(req.query,req.userId);
    const [total]=await rows('SELECT COALESCE(SUM(amount),0) AS total_spending,COUNT(*) AS transaction_count FROM Expense WHERE user_id=?',[req.userId]);
    const [month]=await rows("SELECT COALESCE(SUM(amount),0) AS monthly_spending FROM Expense WHERE user_id=? AND date>=DATE_FORMAT(CURRENT_DATE(),'%Y-%m-01') AND date<DATE_ADD(LAST_DAY(CURRENT_DATE()),INTERVAL 1 DAY)",[req.userId]);
    const [filtered]=await rows('SELECT COALESCE(SUM(e.amount),0) AS filtered_spending,COUNT(*) AS filtered_count FROM Expense e JOIN Category c ON c.category_id=e.category_id JOIN PaymentMethod p ON p.method_id=e.method_id JOIN Merchant m ON m.merchant_id=e.merchant_id WHERE '+f.where,f.args);
    const by_category=await rows('SELECT c.category_id,c.name, SUM(e.amount) AS total FROM Expense e JOIN Category c ON c.category_id=e.category_id JOIN PaymentMethod p ON p.method_id=e.method_id JOIN Merchant m ON m.merchant_id=e.merchant_id WHERE '+f.where+' GROUP BY c.category_id,c.name ORDER BY total DESC',f.args);
    res.json({...total,...month,...filtered,by_category});
});

// Fixed table and column names below are server-owned, never user input.
const resources=[
    {route:'budgets',table:'Budget',key:'budget_id',columns:['start_date','end_date','amount'],values:b=>{
        const start=date(b.start_date),end=date(b.end_date);
        if(start>end) fail(400,'Invalid budget range');
        return [start,end,amount(b.amount)];
    }},
    {route:'recurring-expenses',table:'RecurringExpense',key:'recur_expense_id',columns:['amount','next_date','description','frequency'],values:b=>[amount(b.amount),date(b.next_date),description(b.description),text(b.frequency,50)]},
    {route:'tags',table:'Tag',key:'tag_id',columns:['name'],values:b=>[text(b.name,100)]}
];
for(const {route,table,key,columns,values} of resources){
    const path='/'+route;
    router.get(path,async(req,res)=>res.json(await rows('SELECT * FROM '+table+' WHERE user_id=? ORDER BY '+key,[req.userId])));
    router.get(path+'/:id',async(req,res)=>{
        const [item]=await rows('SELECT * FROM '+table+' WHERE '+key+'=? AND user_id=?',[id(req.params.id),req.userId]);
        if(!item) fail(404,'Record not found');
        res.json(item);
    });
    router.post(path,async(req,res)=>{
        const r=await rows('INSERT INTO '+table+' ('+columns.join(',')+',user_id) VALUES ('+Array(columns.length+1).fill('?').join(',')+')',[...values(req.body||{}),req.userId]);
        res.status(201).json({[key]:r.insertId});
    });
    router.put(path+'/:id',async(req,res)=>{
        const k=id(req.params.id);
        const r=await rows('UPDATE '+table+' SET '+columns.map(c=>c+'=?').join(',')+' WHERE '+key+'=? AND user_id=?',[...values(req.body||{}),k,req.userId]);
        if(!r.affectedRows) fail(404,'Record not found');
        res.json({[key]:k});
    });
    router.delete(path+'/:id',async(req,res)=>{
        const k=id(req.params.id);
        await transaction(async conn=>{
            const [item]=await rows('SELECT '+key+' FROM '+table+' WHERE '+key+'=? AND user_id=? FOR UPDATE',[k,req.userId],conn);
            if(!item) fail(404,'Record not found');
            if(table==='Tag') await rows('DELETE FROM ExpenseTag WHERE tag_id=?',[k],conn);
            await rows('DELETE FROM '+table+' WHERE '+key+'=? AND user_id=?',[k,req.userId],conn);
        });
        res.sendStatus(204);
    });
}
router.get('/expenses/:id/tags',async(req,res)=>{
    const k=id(req.params.id);
    const [e]=await rows('SELECT expense_id FROM Expense WHERE expense_id=? AND user_id=?',[k,req.userId]);
    if(!e) fail(404,'Expense not found');
    res.json(await rows('SELECT t.tag_id,t.name FROM Tag t JOIN ExpenseTag et ON t.tag_id=et.tag_id WHERE et.expense_id=? AND t.user_id=?',[k,req.userId]));
});
router.post('/expenses/:id/tags',async(req,res)=>{
    const k=id(req.params.id),t=id(req.body?.tag_id);
    await transaction(async conn=>{
        const [e]=await rows('SELECT expense_id FROM Expense WHERE expense_id=? AND user_id=? FOR UPDATE',[k,req.userId],conn);
        const [tag]=await rows('SELECT tag_id FROM Tag WHERE tag_id=? AND user_id=? FOR UPDATE',[t,req.userId],conn);
        if(!e||!tag) fail(404,'Expense or tag not found');
        await rows('INSERT INTO ExpenseTag (expense_id,tag_id) VALUES (?,?)',[k,t],conn);
    });
    res.status(201).json({expense_id:k,tag_id:t});
});
router.delete('/expenses/:id/tags/:tagId',async(req,res)=>{
    const r=await rows('DELETE et FROM ExpenseTag et JOIN Expense e ON e.expense_id=et.expense_id JOIN Tag t ON t.tag_id=et.tag_id WHERE et.expense_id=? AND et.tag_id=? AND e.user_id=? AND t.user_id=?',[id(req.params.id),id(req.params.tagId),req.userId,req.userId]);
    if(!r.affectedRows) fail(404,'Tag association not found');
    res.sendStatus(204);
});
router.get('/account',async(req,res)=>{
    const [a]=await rows('SELECT a.account_id,a.type,a.name FROM Account a JOIN User u ON u.account_id=a.account_id WHERE u.user_id=?',[req.userId]);
    if(!a) fail(404,'Account not found');
    res.json(a);
});
router.use((err,req,res,next)=>{
    if(res.headersSent) return next(err);
    if(err.status && err.status<500) return res.status(err.status).json({message:err.message});
    if(err.code==='ER_DUP_ENTRY') return res.status(409).json({message:'Record already exists'});
    if(err.code==='ER_NO_REFERENCED_ROW_2'||err.code==='ER_ROW_IS_REFERENCED_2') return res.status(400).json({message:'Invalid related record'});
    console.error('API error:',err.code||err.message);
    res.status(500).json({message:'Internal server error'});
});
module.exports=router;
