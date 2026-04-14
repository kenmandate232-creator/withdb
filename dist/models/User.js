"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const uuid_1 = require("uuid");
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path_1 = __importDefault(require("path"));
class UserModel {
    constructor() {
        const dbPath = path_1.default.join(process.cwd(), 'users.db');
        this.db = new better_sqlite3_1.default(dbPath);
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
    create(userData) {
        const id = (0, uuid_1.v4)();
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
    findById(id) {
        const row = this.selectByIdStmt.get(id);
        if (!row)
            return undefined;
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
    getAllUsers() {
        const rows = this.selectAllStmt.all();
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
exports.UserModel = UserModel;
