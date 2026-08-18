export interface Item {
  id: string;
  name: string;
  time: string; // e.g. "08:00", "14:30"
  quantity: number; // current running total (>= 0)
  created_at: string;
  updated_at: string;
}

export interface QuantityLog {
  id: string;
  item_id: string;
  item_name: string;
  change: number; // e.g. +100, -5
  previous_quantity: number;
  resulting_quantity: number;
  timestamp: string;
}

export type FilterStatus = 'all' | 'active' | 'zero';
export type SortOrder = 'time-asc' | 'time-desc' | 'qty-desc' | 'qty-asc' | 'name-asc';

export interface BoardStats {
  totalItems: number;
  totalUnits: number;
  zeroStockCount: number;
  activeCount: number;
}
