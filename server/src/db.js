const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'schoollink.sqlite'));
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('admin','lecturer','student'))
);
CREATE TABLE IF NOT EXISTS students (
 id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, student_no TEXT UNIQUE NOT NULL,
 programme TEXT NOT NULL, year_level INTEGER DEFAULT 1,
 FOREIGN KEY(user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS courses (
 id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT UNIQUE NOT NULL, title TEXT NOT NULL,
 lecturer_id INTEGER, FOREIGN KEY(lecturer_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS attendance (
 id INTEGER PRIMARY KEY AUTOINCREMENT, student_id INTEGER NOT NULL, course_id INTEGER NOT NULL,
 attendance_date TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('Present','Absent','Late')),
 FOREIGN KEY(student_id) REFERENCES students(id), FOREIGN KEY(course_id) REFERENCES courses(id)
);
CREATE TABLE IF NOT EXISTS results (
 id INTEGER PRIMARY KEY AUTOINCREMENT, student_id INTEGER NOT NULL, course_id INTEGER NOT NULL,
 assessment TEXT NOT NULL, score REAL NOT NULL, max_score REAL NOT NULL,
 FOREIGN KEY(student_id) REFERENCES students(id), FOREIGN KEY(course_id) REFERENCES courses(id)
);
`);

const count = db.prepare('SELECT COUNT(*) n FROM users').get().n;
if (!count) {
 const hash = bcrypt.hashSync('School@123', 10);
 const addUser = db.prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)');
 const admin = addUser.run('System Administrator','admin@school.test',hash,'admin').lastInsertRowid;
 const lecturer = addUser.run('Mary Banda','lecturer@school.test',hash,'lecturer').lastInsertRowid;
 const studentUser = addUser.run('Peter Phiri','student@school.test',hash,'student').lastInsertRowid;
 const student = db.prepare('INSERT INTO students(user_id,student_no,programme,year_level) VALUES(?,?,?,?)')
   .run(studentUser,'STU001','Diploma in Information Technology',2).lastInsertRowid;
 const course = db.prepare('INSERT INTO courses(code,title,lecturer_id) VALUES(?,?,?)')
   .run('ICT201','Database Systems',lecturer).lastInsertRowid;
 db.prepare('INSERT INTO attendance(student_id,course_id,attendance_date,status) VALUES(?,?,date("now"),?)')
   .run(student,course,'Present');
 db.prepare('INSERT INTO results(student_id,course_id,assessment,score,max_score) VALUES(?,?,?,?,?)')
   .run(student,course,'Coursework 1',78,100);
}
module.exports = db;
