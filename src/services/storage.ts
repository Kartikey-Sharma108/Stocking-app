import { Item, QuantityLog } from '../types';

const ITEMS_KEY = 'timequant_items_v1';
const LOGS_KEY = 'timequant_logs_v1';

export const INITIAL_ITEMS: Item[] = [
  {
    id: 'item-1',
    name: 'Vitamin D (1000 IU)',
    time: '08:00',
    quantity: 12,
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'item-2',
    name: 'Chicken meal portions',
    time: '14:30',
    quantity: 95,
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 'item-3',
    name: 'Packed shipping boxes',
    time: '19:00',
    quantity: 0,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'item-4',
    name: 'Espresso blend batch (g)',
    time: '21:15',
    quantity: 250,
    created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 1).toISOString(),
  }
];

export const storageService = {
  getItems(): Item[] {
    try {
      const data = localStorage.getItem(ITEMS_KEY);
      if (!data) {
        this.saveItems(INITIAL_ITEMS);
        return INITIAL_ITEMS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_ITEMS;
    }
  },

  saveItems(items: Item[]): void {
    try {
      localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save items to localStorage', e);
    }
  },

  getLogs(): QuantityLog[] {
    try {
      const data = localStorage.getItem(LOGS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveLogs(logs: QuantityLog[]): void {
    try {
      // Keep up to latest 500 logs
      const trimmed = logs.slice(0, 500);
      localStorage.setItem(LOGS_KEY, JSON.stringify(trimmed));
    } catch (e) {
      console.error('Failed to save logs to localStorage', e);
    }
  },

  addLog(log: Omit<QuantityLog, 'id' | 'timestamp'>): QuantityLog {
    const newLog: QuantityLog = {
      ...log,
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      timestamp: new Date().toISOString(),
    };
    const currentLogs = this.getLogs();
    const updated = [newLog, ...currentLogs];
    this.saveLogs(updated);
    return newLog;
  },

  clearLogs(): void {
    localStorage.removeItem(LOGS_KEY);
  },

  exportJSON(): string {
    const payload = {
      app: 'TimeQuant',
      version: '1.0',
      exported_at: new Date().toISOString(),
      items: this.getItems(),
      logs: this.getLogs(),
    };
    return JSON.stringify(payload, null, 2);
  },

  importJSON(jsonString: string): { success: boolean; message: string } {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.items || !Array.isArray(parsed.items)) {
        return { success: false, message: 'Invalid format: missing items array' };
      }
      this.saveItems(parsed.items);
      if (Array.isArray(parsed.logs)) {
        this.saveLogs(parsed.logs);
      }
      return { success: true, message: `Successfully imported ${parsed.items.length} items.` };
    } catch {
      return { success: false, message: 'Failed to parse JSON file.' };
    }
  }
};
