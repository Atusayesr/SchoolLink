const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || 'DEV_ONLY_change_this_secret_before_deployment';
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', '..', 'web')));

function auth(req,res,next) {
 const token = (req.headers.authorization || '').replace(/^Bearer /,'');
 try { req.user = jwt.verify(token, SECRET); next(); }
 catch { return res.status(401).json({error:'Please sign in again.'}); }
}
function roles(...allowed) {
 return (req,res,next) => allowed.includes(req.user.role) ? next() : res.status(403).json({error:'You do not have permission to access this section.'});
}
app.post('/api/login',(req,res)=>{
 const {email,password,role} = req.body || {};
 const user = db.prepare('SELECT * FROM users WHERE lower(email)=lower(?)').get(email || '');
 if (!user || !bcrypt.compareSync(password || '',user.password_hash))
   return res.status(401).json({error:'Email or password is incorrect.'});
 if (role && role !== user.role) return res.status(403).json({error:'This account does not have the selected role.'});
 const token = jwt.sign({id:user.id,name:user.name,email:user.email,role:user.role},SECRET,{expiresIn:'8h'});
 res.json({token,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
});
app.get('/api/me',auth,(req,res)=>res.json({user:req.user}));
app.get('/api/overview',auth,roles('admin'),(req,res)=>{
 res.json({
  students:db.prepare('SELECT COUNT(*) n FROM students').get().n,
  lecturers:db.prepare("SELECT COUNT(*) n FROM users WHERE role='lecturer'").get().n,
  courses:db.prepare('SELECT COUNT(*) n FROM courses').get().n,
  attendanceToday:db.prepare("SELECT COUNT(*) n FROM attendance WHERE attendance_date=date('now') AND status='Present'").get().n
 });
});
app.get('/api/students',auth,roles('admin','lecturer'),(req,res)=>{
 res.json(db.prepare(`SELECT s.id,s.student_no,s.programme,s.year_level,u.name,u.email
 FROM students s LEFT JOIN users u ON u.id=s.user_id ORDER BY u.name`).all());
});
app.get('/api/courses',auth,(req,res)=>{
 const rows = db.prepare(`SELECT c.id,c.code,c.title,u.name lecturer FROM courses c
 LEFT JOIN users u ON u.id=c.lecturer_id ORDER BY c.code`).all();
 if(req.user.role==='student') {
  const student=db.prepare('SELECT id FROM students WHERE user_id=?').get(req.user.id);
  return res.json({courses:rows,studentId:student?.id || null});
 }
 res.json({courses:rows});
});
app.get('/api/attendance',auth,roles('admin','lecturer'),(req,res)=>{
 res.json(db.prepare(`SELECT a.id,a.attendance_date,a.status,s.student_no,u.name student,c.code course
 FROM attendance a JOIN students s ON s.id=a.student_id JOIN users u ON u.id=s.user_id
 JOIN courses c ON c.id=a.course_id ORDER BY a.attendance_date DESC,a.id DESC LIMIT 200`).all());
});
app.post('/api/attendance',auth,roles('admin','lecturer'),(req,res)=>{
 const {student_id,course_id,attendance_date,status}=req.body || {};
 if(!student_id || !course_id || !attendance_date || !['Present','Absent','Late'].includes(status))
  return res.status(400).json({error:'Complete all attendance fields.'});
 const result=db.prepare('INSERT INTO attendance(student_id,course_id,attendance_date,status) VALUES(?,?,?,?)')
  .run(student_id,course_id,attendance_date,status);
 res.status(201).json({id:result.lastInsertRowid});
});
app.get('/api/results',auth,(req,res)=>{
 let sql=`SELECT r.id,r.assessment,r.score,r.max_score,s.student_no,u.name student,c.code course
 FROM results r JOIN students s ON s.id=r.student_id JOIN users u ON u.id=s.user_id
 JOIN courses c ON c.id=r.course_id`;
 let rows=db.prepare(sql+' ORDER BY r.id DESC LIMIT 200').all();
 if(req.user.role==='student') rows=rows.filter(r=>db.prepare('SELECT user_id FROM students WHERE id=(SELECT student_id FROM results WHERE id=?)').get(r.id)?.user_id===req.user.id);
 if(req.user.role==='student') return res.json(rows);
 res.json(rows);
});
app.post('/api/results',auth,roles('admin','lecturer'),(req,res)=>{
 const {student_id,course_id,assessment,score,max_score}=req.body || {};
 if(!student_id || !course_id || !assessment || !Number.isFinite(Number(score)) || !(Number(max_score)>0) || Number(score)<0 || Number(score)>Number(max_score))
  return res.status(400).json({error:'Enter a valid assessment and score.'});
 const result=db.prepare('INSERT INTO results(student_id,course_id,assessment,score,max_score) VALUES(?,?,?,?,?)')
  .run(student_id,course_id,assessment,Number(score),Number(max_score));
 res.status(201).json({id:result.lastInsertRowid});
});
app.get('/api/reports/attendance',auth,roles('admin'),(req,res)=>{
 res.json(db.prepare(`SELECT status,COUNT(*) count FROM attendance GROUP BY status`).all());
});
app.get('/api/reports/results',auth,roles('admin'),(req,res)=>{
 res.json(db.prepare(`SELECT c.code,c.title,COUNT(r.id) entries,ROUND(AVG(r.score*100.0/r.max_score),1) average_percent
 FROM courses c LEFT JOIN results r ON r.course_id=c.id GROUP BY c.id ORDER BY c.code`).all());
});
app.get('/api/health',(req,res)=>res.json({status:'ok',app:'SchoolLink API'}));
app.listen(PORT,'0.0.0.0',()=>console.log(`SchoolLink running on http://localhost:${PORT}`));
