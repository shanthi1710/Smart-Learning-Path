const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const dbPath = path.join(__dirname, 'db.json');  

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST','PATCH',"DELETE"],
  allowedHeaders: ['Content-Type']
}));

app.use(bodyParser.json());
 
function readDB() {
  try {
    return JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  } catch (e) {
    return { users: [], courses: [], quizzes: [], mycourses: [] };
  }
}
function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

if (!fs.existsSync(dbPath)) {
  writeDB({ users: [], courses: [], quizzes: [], mycourses: [] });
}


app.post('/signup', (req, res) => {

  const { fullname, email, password, location } = req.body;

  const db = readDB();
  const existingUser = db.users.find(u => u.email === email);

  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const newUser = {
    id: Date.now(),
    fullname,
    email,
    password,
    location: location || "Unknown"   
  };

  db.users.push(newUser);
  writeDB(db);

  return res.status(201).json({ message: "Signup successful" });
});


app.post('/signin', (req, res) => {

  const { email, password } = req.body;

  const db = readDB();
  const user = db.users.find(u => u.email === email && u.password === password);

  if (!user){
     return res.status(401).send({ message: "Invalid credentials" });
  }
  res.status(200).send(user);

});


app.get('/courses', (req, res) => {

  const db = readDB();
  return res.json(db.courses || []);

});

app.get('/courses/:id', (req, res) => {

  const db = readDB();

  const c = (db.courses || []).find(x => String(x.id) === String(req.params.id));

  if (!c){
     return res.status(404).json({ message: 'Course not found' });
  }

  res.json(c);
});

app.get('/quiz', (req, res) => {

  const level = req.query.level || 'medium';

  const db = readDB();

  const pool = (db.quizzes || []).filter(q => q.level === level);

  function shuffle(a) { 
    return a.sort(() => Math.random() - 0.5); 
  }

  const questions = shuffle(pool).slice(0, 10).map(q => ({
    id: q.id,
    question: q.question,
    options: q.options
  }));
  res.json({ level, questions });

});

app.post('/submit-quiz', (req, res) => {

  const { userId, courseId, level, answers } = req.body;

  if (!userId || !level || !answers)
  {
    return res.status(400).json({ message: 'Missing fields' });
  }

  const db = readDB();

  const questionPool = db.quizzes.filter(q => q.level === level);

  const qMap = new Map(questionPool.map(q => [q.id, q]));

  let correct = 0, total = 0;
  for (const a of answers) {
    const q = qMap.get(a.qid);
    if (!q){
       continue;
    }

    total++;
    if (q.answerIndex === a.answerIndex){
       correct++;
    }
    
  }

  const score = total === 0 ? 0 : Math.round((correct / total) * 10);

  let assignedLevel = null;
  let recommendation = null;

  const currentCourse = db.courses.find(c => c.id == courseId);

  if (!currentCourse){
    return res.json({ score });
  }

  const techName = currentCourse.title 
    .replace(/advanced|medium|intermediate|beginner/gi, "")  
    .trim()
    .toLowerCase();

  if (level === "advanced") {
    if (score >= 8){
      assignedLevel = "advanced";
    }
    else if (score >= 5 && score < 8 ) {
      recommendation = "medium";
    }else {
      recommendation = "beginner";
    }
  } else if (level === "medium") {
    if (score >= 6){
      assignedLevel = "medium";
    }else{
      recommendation = "beginner";
    }
  } else {
    assignedLevel = "beginner";
  }

  let mycourse = null;
  if (assignedLevel) {
    const already = db.mycourses.find(
      c => c.userId == userId && c.courseId == courseId
    );

    if (!already) {
      mycourse = {
        id: Date.now(),
        userId,
        courseId,
        progress: 0,
        assignedLevel,
        createdAt: new Date().toISOString()
      };
      db.mycourses.push(mycourse);
      writeDB(db);
    }
  }

  let recommendedCourses = [];
  if (recommendation) {
    recommendedCourses = db.courses.filter(
      c =>
        c.level === recommendation &&
        c.title.toLowerCase().includes(techName)
    );

    // if (recommendedCourses.length === 0) {
    //   recommendedCourses = db.courses.filter(c => c.level === recommendation);
    // }
  }

  res.json({
    score,
    assigned: !!assignedLevel,
    assignedLevel,
    mycourse,
    recommendedCourses
  });
});

app.post('/assign-beginner', (req, res) => {

  const { userId, courseId } = req.body;

  if (typeof userId === 'undefined' || typeof courseId === 'undefined') {

    return res.status(400).json({ assigned: false, message: 'Missing fields' });

  }

  const db = readDB();

  const uid = Number(userId);
  const cid = Number(courseId);

 
  const already = db.mycourses.find(mc => Number(mc.userId) === uid && Number(mc.courseId) === cid);

  if (already) {
    return res.json({ assigned: false, message: 'Course already assigned to this user' });
  }
 
  const newAssignment = {
    id: Date.now(),
    userId: uid,
    courseId: cid,
    progress: 0,
    assignedLevel: 'beginner',
    createdAt: new Date().toISOString(),
  };

  db.mycourses.push(newAssignment);
  writeDB(db);

  return res.json({ assigned: true, mycourse: newAssignment });

});


app.post('/assign-course', (req, res) => {
  const { userId, courseId, level } = req.body;

  if (!userId || !courseId)
  {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const db = readDB();

  const course = db.courses.find(c => c.id == courseId);

  if (!course)
  {
    return res.status(404).json({ message: "Course not found" });
  }

  const finalLevel = level || course.level || "beginner";

  const exists = db.mycourses.find(
    c => c.userId == userId && c.courseId == courseId
  );

  if (exists)
  {
    return res.json({ assigned: true, message: "Already assigned", mycourse: exists });
  }

  const newAssigned = {
    id: Date.now(),
    userId,
    courseId,
    assignedLevel: finalLevel,
    progress: 0,
    createdAt: new Date().toISOString(),
  };

  db.mycourses.push(newAssigned);
  writeDB(db);

  res.status(201).json({
    assigned: true,
    message: "Course assigned successfully",
    mycourse: newAssigned,
  });
});

 
app.get('/mycourses/:userId', (req, res) => {

  const db = readDB();

  const list = db.mycourses.filter(m => String(m.userId) === String(req.params.userId));

  res.json(list);
});

app.delete('/mycourses/:userId/:courseId', (req, res) => {
  const db = readDB();

  const userId = String(req.params.userId);
  const courseId = Number(req.params.courseId);

  const before = db.mycourses.length;

  db.mycourses = db.mycourses.filter(
    m => !(String(m.userId) === userId && m.courseId === courseId)
  );

  if (db.mycourses.length === before) {
    return res.status(404).json({ message: "Course not found" });
  }

  writeDB(db);
  res.json({ message: "Course removed successfully" });
});

 
app.get('/users', (req, res) => {

  const db = readDB();
  res.json(db.users || []);

});
 
app.get('/users/:id', (req, res) => {
  const db = readDB();
  const id = Number(req.params.id);
  const user = db.users.find(u => u.id === id);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json(user);
});


app.patch('/users/:id', (req, res) => {
  const db = readDB();
  const id = Number(req.params.id);
  const user = db.users.find(u => u.id === id);
  if (!user){
    return res.status(404).json({ message: 'User not found' });
  }

  Object.assign(user, req.body);
  writeDB(db);
  res.json(user);
});

 

app.listen(5000, () => console.log('server is running on port : 5000'));
