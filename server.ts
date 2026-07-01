import express from 'express';
import Database from 'better-sqlite3';
import path from 'path';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const dbFile = path.resolve(process.cwd(), 'complaints.db');
const db = new Database(dbFile);

db.exec(`
  CREATE TABLE IF NOT EXISTS complaints (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    isAnonymous INTEGER NOT NULL,
    studentName TEXT,
    studentId TEXT,
    email TEXT,
    phoneNumber TEXT,
    createdAt TEXT NOT NULL,
    referenceNumber TEXT NOT NULL,
    status TEXT NOT NULL,
    urgency TEXT NOT NULL,
    updates TEXT NOT NULL
  );
`);

app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const normalizeComplaint = (row: any) => ({
  ...row,
  isAnonymous: Boolean(row.isAnonymous),
  updates: row.updates ? JSON.parse(row.updates) : [],
});

app.get('/api/complaints', (_req, res) => {
  const rows = db.prepare('SELECT * FROM complaints ORDER BY createdAt DESC').all();
  res.json(rows.map(normalizeComplaint));
});

app.post('/api/complaints', (req, res) => {
  const complaint = req.body;

  try {
    const row = {
      id: complaint.id,
      category: complaint.category,
      title: complaint.title,
      description: complaint.description,
      isAnonymous: complaint.isAnonymous ? 1 : 0,
      studentName: complaint.studentName ?? null,
      studentId: complaint.studentId ?? null,
      email: complaint.email ?? null,
      phoneNumber: complaint.phoneNumber ?? null,
      createdAt: complaint.createdAt,
      referenceNumber: complaint.referenceNumber,
      status: complaint.status,
      urgency: complaint.urgency,
      updates: JSON.stringify(complaint.updates ?? []),
    };

    db.prepare(`
      INSERT INTO complaints (
        id,
        category,
        title,
        description,
        isAnonymous,
        studentName,
        studentId,
        email,
        phoneNumber,
        createdAt,
        referenceNumber,
        status,
        urgency,
        updates
      ) VALUES (
        @id,
        @category,
        @title,
        @description,
        @isAnonymous,
        @studentName,
        @studentId,
        @email,
        @phoneNumber,
        @createdAt,
        @referenceNumber,
        @status,
        @urgency,
        @updates
      )
    `).run(row);

    res.status(201).json({ success: true, id: complaint.id });
  } catch (error) {
    console.error('Failed to save complaint:', error);
    res.status(500).json({ error: 'Could not save complaint to SQLite.' });
  }
});

app.listen(port, () => {
  console.log(`SQLite API server running at http://localhost:${port}`);
});
