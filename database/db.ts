import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// In development or container environment, we keep it in the project root or database folder
const dbPath = path.join(__dirname, 'pharmacy.db');

// Ensure directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

let db: Database.Database;
try {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    
    // Initialize schema
    const schemaPath = path.join(__dirname, 'init.sql');
    if (fs.existsSync(schemaPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf8');
        db.exec(schema);
    }
} catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
}

export default db;
