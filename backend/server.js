require('dotenv').config({path: require('path').join(__dirname,'.env')});
const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const api = require('./api');
const app = express();
app.use(cors({origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173'}));
app.use(express.json({limit:'100kb'}));
app.get('/', (req,res) => res.json({message:'Expense Tracker API is running'}));
app.get('/api/health', async (req,res) => {
    try { await db.query('SELECT 1'); res.json({status:'success',database:'connected'}); }
    catch (err) { console.error('Database health:',err.code); res.status(500).json({status:'error',database:'disconnected'}); }
});
app.use('/api',api);
app.use((req,res)=>res.status(404).json({message:'Endpoint not found'}));
app.use((err,req,res,next)=>{
    if(res.headersSent) return next(err);
    if(err.status===400||err.status===413) return res.status(err.status).json({message:'Invalid request body'});
    console.error('Server error:',err.code||err.message);
    res.status(500).json({message:'Internal server error'});
});
if(require.main===module){
    if(!process.env.JWT_SECRET || process.env.JWT_SECRET.length<32) throw new Error('Set JWT_SECRET to a random secret of at least 32 characters');
    app.listen(process.env.PORT||3000,()=>console.log('Server running on port '+(process.env.PORT||3000)));
}
module.exports=app;
