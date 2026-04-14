import { EmergencyUser } from "../types";
import { v4 as uuidv4 } from 'uuid';
import Database from 'better-sqlite3';
import path from 'path';

export class UserModel {
    private db: Database.Database;

    constructor() {
        const dbPath = path.join(process.cwd(), 'users.db');
        this.db = new Database(dbPath);

        // Create table if it doesn't exist
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                parentsName TEXT NOT NULL,
                parentsEmail TEXT NOT NULL,
                parentsContact TEXT NOT NULL,
                createdAt TEXT NOT NULL,
                qrCodeUrl TEXT NOT NULL
            )
        `);

        // Prepare statements
        this.insertStmt = this.db.prepare(`
            INSERT INTO users (id, name, parentsName, parentsEmail, parentsContact, createdAt, qrCodeUrl)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        this.selectByIdStmt = this.db.prepare(`
            SELECT * FROM users WHERE id = ?
        `);

        this.selectAllStmt = this.db.prepare(`
            SELECT * FROM users
        `);
    }

    private insertStmt: Database.Statement;
    private selectByIdStmt: Database.Statement;
    private selectAllStmt: Database.Statement;

    create(userData: Omit<EmergencyUser, 'id' | 'createdAt' | 'qrCodeUrl'>): EmergencyUser {
        const id = uuidv4();
        const createdAt = new Date().toISOString();
        const qrCodeUrl = `/qrcodes/${id}.png`;

        this.insertStmt.run(id, userData.name, userData.parentsName, userData.parentsEmail, userData.parentsContact, createdAt, qrCodeUrl);

        return {
            id,
            ...userData,
            createdAt: new Date(createdAt),
            qrCodeUrl
        };
    }

    findById(id: string): EmergencyUser | undefined {
        const row = this.selectByIdStmt.get(id) as any;
        if (!row) return undefined;

        return {
            id: row.id,
            name: row.name,
            parentsName: row.parentsName,
            parentsEmail: row.parentsEmail,
            parentsContact: row.parentsContact,
            createdAt: new Date(row.createdAt),
            qrCodeUrl: row.qrCodeUrl
        };
    }

    getAllUsers(): EmergencyUser[] {
        const rows = this.selectAllStmt.all() as any[];
        return rows.map(row => ({
            id: row.id,
            name: row.name,
            parentsName: row.parentsName,
            parentsEmail: row.parentsEmail,
            parentsContact: row.parentsContact,
            createdAt: new Date(row.createdAt),
            qrCodeUrl: row.qrCodeUrl
        }));
    }

    close() {
        this.db.close();
    }
}