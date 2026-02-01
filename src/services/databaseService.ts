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

    const schema = `
      CREATE TABLE IF NOT EXISTS covenants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        habit_type TEXT NOT NULL, -- 'daily', 'weekly', 'stop', 'once'
        deadline TEXT, -- ISO Date string
        deadline_time TEXT, -- HH:mm string
        constraints TEXT, -- JSON string
        kaffarah_type TEXT,
        kaffarah_amount TEXT,
        signature TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS penalty_definitions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        covenant_id INTEGER NOT NULL,
        description TEXT,
        type TEXT, -- 'amount', 'feeding', 'fasting'
        amount TEXT,
        FOREIGN KEY(covenant_id) REFERENCES covenants(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS penalty_ledger (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        covenant_id INTEGER NOT NULL,
        penalty_def_id INTEGER NOT NULL,
        date_incurred TEXT NOT NULL,
        is_paid INTEGER DEFAULT 0, -- 0 or 1
        paid_date TEXT,
        FOREIGN KEY(covenant_id) REFERENCES covenants(id),
        FOREIGN KEY(penalty_def_id) REFERENCES penalty_definitions(id)
      );

      CREATE TABLE IF NOT EXISTS habit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        covenant_id INTEGER NOT NULL,
        completion_date TEXT NOT NULL,
        status TEXT, -- 'completed', 'skipped', 'failed'
        FOREIGN KEY(covenant_id) REFERENCES covenants(id)
      );
    `;

    await this.db.execute(schema);

    // Attempt to add columns if they don't exist (migrations)
    try {
      await this.db.execute("ALTER TABLE covenants ADD COLUMN constraints TEXT;");
    } catch (e) {
      // Column likely exists
    }

    try {
      await this.db.execute("ALTER TABLE covenants ADD COLUMN deadline_time TEXT;");
    } catch (e) {
      // Column likely exists
    }

    try {
      await this.db.execute("ALTER TABLE covenants ADD COLUMN signature TEXT;");
    } catch (e) {
      // Column likely exists
    }

    console.log('Schema created/verified');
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
      INSERT INTO covenants (title, habit_type, deadline, deadline_time, constraints, kaffarah_type, kaffarah_amount, signature, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
    `;

    // We can use run() or query()
    // Using run for insert
    const res = await this.db.run(insertCovenant, [
      'Daily Ayah',
      'daily',
      null,
      null,
      '[]',
      'charity',
      '10',
      'System',
      new Date().toISOString()
    ]);

    // Assuming changes.lastId gives us the ID
    const covenantId = res.changes?.lastId;

    if (covenantId) {
      const insertPenalty = `
        INSERT INTO penalty_definitions (covenant_id, description, type, amount)
        VALUES (?, ?, ?, ?);
      `;
      await this.db.run(insertPenalty, [covenantId, 'Missed daily ayah', 'amount', '10']);
    }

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
