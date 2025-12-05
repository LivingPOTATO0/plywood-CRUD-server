import express from 'express';
import cors from 'cors';
import connection from './db.js';

const app = express();
app.use(express.json());
app.use(cors());

// GET all plywoods
app.get('/plywoods', (req, res) => {
    connection.query('SELECT * FROM plywoods', (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ plywoods: results });
    });
});

// GET single plywood by ID
app.get('/plywoods/:id', (req, res) => {
    const id = req.params.id;
    connection.query(
        'SELECT * FROM plywoods WHERE id = ?',
        [id],
        (err, results) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            if (results.length === 0) return res.status(404).json({ error: 'Plywood not found' });
            res.json({ plywood: results[0] });
        }
    );
});

// INSERT (Create plywood)
app.post('/plywoods', (req, res) => {
    const { name, type, grade, thickness_mm, price, stock } = req.body;

    if (!name || !type || !grade || !thickness_mm || !price || !stock) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const sql = `
    INSERT INTO plywoods (name, type, grade, thickness_mm, price, stock)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

    connection.query(
        sql,
        [name, type, grade, thickness_mm, price, stock],
        (err, results) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            res.status(201).json({ message: 'Plywood created', id: results.insertId });
        }
    );
});

// UPDATE (Update plywood)
app.put('/plywoods/:id', (req, res) => {
    const id = req.params.id;
    const { name, type, grade, thickness_mm, price, stock } = req.body;

    if (!name || !type || !grade || !thickness_mm || !price || !stock) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const sql = `
    UPDATE plywoods
    SET name = ?, type = ?, grade = ?, thickness_mm = ?, price = ?, stock = ?
    WHERE id = ?
  `;

    connection.query(
        sql,
        [name, type, grade, thickness_mm, price, stock, id],
        (err, results) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            if (results.affectedRows === 0) return res.status(404).json({ error: 'Plywood not found' });
            res.json({ message: 'Plywood updated' });
        }
    );
});

// DELETE (Remove plywood)
app.delete('/plywoods/:id', (req, res) => {
    const id = req.params.id;
    connection.query(
        'DELETE FROM plywoods WHERE id = ?',
        [id],
        (err, results) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            if (results.affectedRows === 0) return res.status(404).json({ error: 'Plywood not found' });
            res.json({ message: 'Plywood deleted' });
        }
    );
});

const SERVERPORT = process.env.SERVER_PORT || 3000;

app.listen(SERVERPORT, () => {
    console.log(`Server running on http://localhost:${SERVERPORT}`);
});

