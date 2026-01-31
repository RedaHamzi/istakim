import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { Capacitor } from '@capacitor/core';
import { defineCustomElements as jeepSqlite } from 'jeep-sqlite/loader';
import { DatabaseService } from './services/databaseService';
import './i18n'; // Import i18n configuration

// Initialize jeep-sqlite for web
if (Capacitor.getPlatform() === 'web') {
    jeepSqlite(window);
}

const initApp = async () => {
    try {
        await DatabaseService.getInstance().initializeDatabase();
    } catch (e) {
        console.error('Database initialization failed', e);
    }

    createRoot(document.getElementById("root")!).render(<App />);
};

initApp();
