import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';

import { createServer } from 'http';

const app = express();
const port = 3000;
const db = new sqlite3.Database('dgdb.db');

db.run(`
    CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        dateAdded DATETIME DEFAULT CURRENT_TIMESTAMP,
        dateModified DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

app.use(cors());
app.use(express.json());

type Item = { id: number; name: string, description?: string, price: number, quantity: number, dateAdded: Date, dateModified: Date };

// Create
app.post('/items', (req, res) => {
    const { name, description, price, quantity } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });
    if (!description) return res.status(400).json({ error: 'Description is required' });
    if (!price) return res.status(400).json({ error: 'Price is required' });
    if (!quantity) return res.status(400).json({ error: 'Quantity is required' });

    db.run(
        'INSERT INTO items (name, description, price, quantity) VALUES (?, ?, ?, ?)',
        [name, description, price, quantity]
        , function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            console.log(err.message);
            return;
        }
        res.status(201).json({ id: this.lastID, name, description, price, quantity });
    });
});

// Read all
app.get('/items', (req, res) => {
    db.all('SELECT * FROM items LIMIT 10', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            console.log(err.message);
            return;
        }
        if (!rows)  {
            res.status(404).json({ error: 'No items found' });
            return;
        }

        console.log(rows);
        res.json(rows);
    });
});

// Read one
app.get('/items/:id', (req, res) => {
    const id = Number(req.params.id);
    db.get('SELECT * FROM items WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            console.log(err.message);
            return;
        }
        if (!row)  {
            res.status(404).json({ error: 'Item not found' });
            return;
        }
        res.json(row);
    });
});

// Update
app.patch('/items/:id', (req, res) => {
    const id = Number(req.params.id);
    const { name, description, price, quantity } = req.body;

    var currentItem: Item;

    db.get<Item>('SELECT * FROM items', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            console.log(err.message);
            return;
        }
        if (!rows)  {
            res.status(404).json({ error: 'Item not found' });
            return;
        }
        currentItem = rows;
        
        if (!currentItem) return res.status(404).json({ error: 'Item not found' });

        if (name) currentItem.name = name;
        if (description) currentItem.description = description;
        if (price) currentItem.price = price;
        if (quantity) currentItem.quantity = quantity;

        db.run(
            'UPDATE items SET name = ?, description = ?, price = ?, quantity = ?, dateModified = CURRENT_TIMESTAMP WHERE id = ?',
            [currentItem.name, currentItem.description, currentItem.price, currentItem.quantity, id],
            function(err) {
                if (err) {
                    res.status(500).json({ error: err.message });
                    console.log(err.message);
                    return;
                }
                if (this.changes === 0) {
                    res.status(404).json({ error: 'Item not found' });
                    return;
                }
                res.json({ id, name: currentItem.name, description: currentItem.description, price: currentItem.price, quantity: currentItem.quantity }); 
            }
        );
    });
});

// Delete
app.delete('/items/:id', (req, res) => {
    const id = Number(req.params.id);
    
    db.run('DELETE FROM items WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            console.log(err.message);
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Item not found' });
            return;
        }
        res.status(204).send();
    });
});

const server = createServer(app);

server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
})