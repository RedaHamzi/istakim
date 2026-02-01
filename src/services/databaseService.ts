import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
// import { JeepSqlite } from 'jeep-sqlite';

export class DatabaseService {
  private static instance: DatabaseService;
  private sqlite: SQLiteConnection;
  private db: SQLiteDBConnection | null = null;
  private dbName: string = 'istakim_db';

  private constructor() {
    this.sqlite = new SQLiteConnection(CapacitorSQLite);
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  public async initializeDatabase(): Promise<void> {
    try {
      // Define the web custom element for jeep-sqlite if running on web
      if (Capacitor.getPlatform() === 'web') {
        const jeepSqlite = document.createElement('jeep-sqlite');
        document.body.appendChild(jeepSqlite);
        await customElements.whenDefined('jeep-sqlite');
        await this.sqlite.initWebStore();
      }

      // Create connection
      const ret = await this.sqlite.checkConnectionsConsistency();
      const isConnected = await this.sqlite.isConnection(this.dbName, false);

      if (ret.result && isConnected.result) {
        this.db = await this.sqlite.retrieveConnection(this.dbName, false);
      } else {
        this.db = await this.sqlite.createConnection(
          this.dbName,
          false,
          'no-encryption',
          1,
          false
        );
      }

      await this.db.open();
      console.log(`Database ${this.dbName} opened`);

      await this.createSchema();
      await this.seedDatabase();

    } catch (err) {
      console.error('Error initializing database:', err);
      throw err;
    }
  }

  private async createSchema(): Promise<void> {
    if (!this.db) return;

    // Note: Do NOT drop tables in production - this causes data loss!
    // Only use CREATE TABLE IF NOT EXISTS to preserve existing data.

    const schema = `
      CREATE TABLE IF NOT EXISTS covenants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        habit_type TEXT NOT NULL, -- 'gain', 'stop'
        deadline_date TEXT, -- ISO Date string
        deadline_time TEXT, -- HH:mm string
        constraints TEXT, -- JSON string
        penalty TEXT,
        signature TEXT,
        streak_count INTEGER DEFAULT 0,
        status TEXT DEFAULT 'active', -- 'completed','broken','active'
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS penalty_ledger (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        covenant_id INTEGER NOT NULL,
        penalty TEXT NOT NULL,
        date_incurred TEXT NOT NULL,
        is_paid INTEGER DEFAULT 0,
        paid_date TEXT,
        FOREIGN KEY(covenant_id) REFERENCES covenants(id)
      );

      CREATE TABLE IF NOT EXISTS habit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        covenant_id INTEGER NOT NULL,
        check_date TEXT NOT NULL, -- ISO format DD/MM/YYYY
        check_time TEXT NOT NULL, -- HH:MM
        status TEXT, -- 'done', 'broken'
        FOREIGN KEY(covenant_id) REFERENCES covenants(id)
      );
    `;

    await this.db.execute(schema);
    console.log('Schema created (New Structure)');
  }

  private async seedDatabase(): Promise<void> {
    if (!this.db) return;

    // Check if we have any covenants
    const existing = await this.db.query('SELECT count(*) as count FROM covenants');
    if (existing.values && existing.values[0].count > 0) {
      return; // Already seeded
    }

    // Seed "Daily Ayah"
    const insertCovenant = `
      INSERT INTO covenants (title, habit_type, deadline_date, deadline_time, constraints, penalty, signature, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    `;

    // Using run for insert
    await this.db.run(insertCovenant, [
      'Daily Ayah',
      'gain',
      null,
      null,
      '[]',
      'Give Charity (10)',
      'System',
      new Date().toISOString()
    ]);

    console.log('Database seeded');
    await this.save();
  }

  public async save(): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      await this.sqlite.saveToStore(this.dbName);
      console.log('Saved to store');
    }
  }

  public getDB(): SQLiteDBConnection | null {
    return this.db;
  }
}
