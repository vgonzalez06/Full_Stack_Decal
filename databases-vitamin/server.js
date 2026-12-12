const express = require('express');
const mysql = require('mysql2');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;

app.use(express.json());

// ----- MySQL -----
// The password comes from the MYSQL_PASSWORD environment variable, never from this file.
const mysqlConnection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: 'company_db',
});

const verifyMySQLConnection = () => {
  mysqlConnection.connect((err) => {
    if (err) {
      console.error('Error connecting to MySQL:', err.message);
      return;
    }
    console.log('MySQL connected as id ' + mysqlConnection.threadId);
  });
};

// ----- MongoDB -----
mongoose
  .connect('mongodb://localhost:27017/companyDB')
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.error('MongoDB connection error:', err.message));

const ProjectSchema = new mongoose.Schema({
  name: String,
  budget: Number,
});

const ProjectModel = mongoose.model('Project', ProjectSchema);

// ----- MongoDB routes -----
app.get('/projects', async (req, res) => {
  try {
    const projects = await ProjectModel.find({});
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/projects', async (req, res) => {
  try {
    const project = new ProjectModel(req.body);
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/projects/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: 'Invalid project id' });
  }

  try {
    const deleted = await ProjectModel.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.status(200).json({ message: 'Project deleted', project: deleted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----- MySQL routes -----
app.get('/employees', (req, res) => {
  mysqlConnection.query('SELECT * FROM employees', (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

app.post('/employees', (req, res) => {
  const { name, position, salary } = req.body ?? {};
  if (!name || !position || salary === undefined || salary === null || salary === '') {
    return res.status(400).json({ error: 'name, position, and salary are required' });
  }

  mysqlConnection.query(
    'INSERT INTO employees (name, position, salary) VALUES (?, ?, ?)',
    [name, position, salary],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ id: results.insertId });
    }
  );
});

app.delete('/employees/:id', (req, res) => {
  mysqlConnection.query('DELETE FROM employees WHERE id = ?', [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.status(200).json({ message: 'Employee deleted' });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  verifyMySQLConnection();
});
