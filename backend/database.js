const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const path = require('path');

let db;

function init() {
    return new Promise((resolve, reject) => {
        const dbPath = path.join(__dirname, '..', 'database', 'visitors.db');
        db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err);
                reject(err);
            } else {
                console.log('Connected to SQLite database');
                createTable().then(resolve).catch(reject);
            }
        });
    });
}

function createTable() {
    return new Promise((resolve, reject) => {
        const sql = `
            CREATE TABLE IF NOT EXISTS visitors (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT,
                host TEXT NOT NULL,
                hostEmail TEXT NOT NULL,
                purpose TEXT NOT NULL,
                checkInTime DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;
        
        db.run(sql, (err) => {
            if (err) {
                console.error('Error creating table:', err);
                reject(err);
            } else {
                console.log('Visitors table ready');
                resolve();
            }
        });
    });
}

function addVisitor(visitor) {
    return new Promise((resolve, reject) => {
        const id = uuidv4();
        const { name, email, phone, host, hostEmail, purpose } = visitor;
        const sql = `
            INSERT INTO visitors (id, name, email, phone, host, hostEmail, purpose)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        
        db.run(sql, [id, name, email, phone, host, hostEmail, purpose], function(err) {
            if (err) {
                reject(err);
            } else {
                resolve({
                    id, name, email, phone, host, hostEmail, purpose,
                    checkInTime: new Date().toISOString()
                });
            }
        });
    });
}

function getVisitorById(id) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM visitors WHERE id = ?`;
        
        db.get(sql, [id], (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
}

function checkInVisitor(id) {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE visitors SET checkInTime = CURRENT_TIMESTAMP WHERE id = ?`;
        
        db.run(sql, [id], function(err) {
            if (err) {
                reject(err);
            } else {
                // Return updated visitor
                getVisitorById(id).then(resolve).catch(reject);
            }
        });
    });
}

function getAllVisitors() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM visitors ORDER BY checkInTime DESC`;
        
        db.all(sql, (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

function deleteVisitor(id) {
    return new Promise((resolve, reject) => {
        console.log('Deleting visitor from database with ID:', id);
        
        const sql = `DELETE FROM visitors WHERE id = ?`;
        
        db.run(sql, [id], function(err) {
            if (err) {
                console.error('Database delete error:', err);
                reject(err);
            } else {
                console.log('Database delete result:', {
                    changes: this.changes,
                    lastID: this.lastID
                });
                resolve(this.changes > 0); // Returns true if a row was deleted
            }
        });
    });
}

// Don't forget to export it - add deleteVisitor to your module.exports
module.exports = {
    init,
    addVisitor,
    getVisitorById,
    checkInVisitor,
    getAllVisitors,
    deleteVisitor // Add this line
};
