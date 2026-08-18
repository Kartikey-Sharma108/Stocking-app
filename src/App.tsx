import React, { useState, useEffect, useMemo } from 'react';
import { Item, QuantityLog, FilterStatus, SortOrder, BoardStats } from './types';
import { storageService } from './services/storage';
import { soundService } from './services/sound';
import { Header } from './components/Header';
import { BoardRow } from './components/BoardRow';
import { AddItemDrawer } from './components/AddItemDrawer';
import { EditItemModal } from './components/EditItemModal';
import { QuantityAdjustModal } from './components/QuantityAdjustModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { EmptyBoard } from './components/EmptyBoard';

export function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [logs, setLogs] = useState<QuantityLog[]>([]);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [sort, setSort] = useState<SortOrder>('time-asc');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals / Drawers State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyFilterItemId, setHistoryFilterItemId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  // Adjust Modal State
  const [adjustTarget, setAdjustTarget] = useState<{
    item: Item;
    mode: 'add' | 'remove';
  } | null>(null);

  // Load initial items & logs from persistent storage
  useEffect(() => {
    const loadedItems = storageService.getItems();
    const loadedLogs = storageService.getLogs();
    setItems(loadedItems);
    setLogs(loadedLogs);
  }, []);

  // Save items on change
  const updateItemsAndPersist = (newItems: Item[]) => {
    setItems(newItems);
    storageService.saveItems(newItems);
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setIsAddOpen(true);
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setIsHistoryOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Add Item
  const handleAddItem = (name: string, time: string, quantity: number) => {
    const newItem: Item = {
      id: 'item-' + Date.now(),
      name,
      time,
      quantity,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const updated = [...items, newItem];
    updateItemsAndPersist(updated);

    // Initial stock creation log
    if (quantity > 0) {
      const newLog = storageService.addLog({
        item_id: newItem.id,
        item_name: newItem.name,
        change: quantity,
        previous_quantity: 0,
        resulting_quantity: quantity,
      });
      setLogs((prev) => [newLog, ...prev]);
    }
  };

  // Edit Item
  const handleSaveEdit = (id: string, name: string, time: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, name, time, updated_at: new Date().toISOString() } : item
    );
    updateItemsAndPersist(updated);
  };

  // Delete Item
  const handleDeleteItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    if (window.confirm(`Delete "${target.name}" from the stocking board?`)) {
      soundService.playButtonPress('remove');
      const updated = items.filter((item) => item.id !== id);
      updateItemsAndPersist(updated);
    }
  };

  // Adjust Quantity (Custom delta or +1 / -1)
  const handleApplyDelta = (itemId: string, delta: number) => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;

    const previousQty = target.quantity;
    const newQty = Math.max(0, previousQty + delta);
    const actualDelta = newQty - previousQty;

    if (actualDelta === 0) return;

    const updated = items.map((item) =>
      item.id === itemId
        ? { ...item, quantity: newQty, updated_at: new Date().toISOString() }
        : item
    );
    updateItemsAndPersist(updated);

    // Log the transaction
    const newLog = storageService.addLog({
      item_id: target.id,
      item_name: target.name,
      change: actualDelta,
      previous_quantity: previousQty,
      resulting_quantity: newQty,
    });
    setLogs((prev) => [newLog, ...prev]);
  };

  // Undo Log Transaction
  const handleUndoLog = (log: QuantityLog) => {
    const target = items.find((i) => i.id === log.item_id);
    if (!target) {
      alert('Target item no longer exists on the board.');
      return;
    }

    const revertedQty = Math.max(0, log.previous_quantity);
    const delta = revertedQty - target.quantity;

    const updated = items.map((item) =>
      item.id === target.id
        ? { ...item, quantity: revertedQty, updated_at: new Date().toISOString() }
        : item
    );
    updateItemsAndPersist(updated);

    // Remove this log and add a revert log
    const filteredLogs = logs.filter((l) => l.id !== log.id);
    const revertLog = storageService.addLog({
      item_id: target.id,
      item_name: `${target.name} [UNDO]`,
      change: delta,
      previous_quantity: target.quantity,
      resulting_quantity: revertedQty,
    });
    setLogs([revertLog, ...filteredLogs]);
  };

  // Clear Logs
  const handleClearLogs = () => {
    storageService.clearLogs();
    setLogs([]);
  };

  // Export JSON
  const handleExport = () => {
    const jsonStr = storageService.exportJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timequant-board-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = storageService.importJSON(content);
      if (res.success) {
        setItems(storageService.getItems());
        setLogs(storageService.getLogs());
        alert(res.message);
      } else {
        alert(res.message);
      }
    };
    reader.readAsText(file);
  };

  // Filter & Sort Logic
  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    // Filter by status
    if (filter === 'active') {
      result = result.filter((i) => i.quantity > 0);
    } else if (filter === 'zero') {
      result = result.filter((i) => i.quantity === 0);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (i) => i.name.toLowerCase().includes(q) || i.time.toLowerCase().includes(q)
      );
    }

    // Sort order
    result.sort((a, b) => {
      if (sort === 'time-asc') {
        return a.time.localeCompare(b.time);
      }
      if (sort === 'time-desc') {
        return b.time.localeCompare(a.time);
      }
      if (sort === 'qty-desc') {
        return b.quantity - a.quantity;
      }
      if (sort === 'qty-asc') {
        return a.quantity - b.quantity;
      }
      if (sort === 'name-asc') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

    return result;
  }, [items, filter, searchQuery, sort]);

  // Board Stats calculation
  const stats: BoardStats = useMemo(() => {
    const totalItems = items.length;
    const totalUnits = items.reduce((acc, i) => acc + i.quantity, 0);
    const zeroStockCount = items.filter((i) => i.quantity === 0).length;
    const activeCount = totalItems - zeroStockCount;
    return { totalItems, totalUnits, zeroStockCount, activeCount };
  }, [items]);

  return (
    <div className="min-h-screen bg-board-bg text-board-ink flex flex-col font-sans pb-16">
      {/* Header */}
      <Header
        stats={stats}
        filter={filter}
        onFilterChange={setFilter}
        sort={sort}
        onSortChange={setSort}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAdd={() => setIsAddOpen(true)}
        onOpenHistory={() => {
          setHistoryFilterItemId(null);
          setIsHistoryOpen(true);
        }}
        onExport={handleExport}
        onImport={handleImport}
      />

      {/* Main Board Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-6">
        {/* Departure Board Column Headers */}
        <div className="hidden sm:flex items-center justify-between px-4 pb-2 text-xs font-mono font-semibold uppercase tracking-wider text-board-ink-muted/70 border-b border-board-hairline mb-3">
          <div className="flex items-center gap-6">
            <span className="w-16">TIME</span>
            <span>ITEM DESCRIPTION</span>
          </div>
          <div className="flex items-center gap-14">
            <span className="text-right">QUANTITY (UNITS)</span>
            <span className="w-20 text-right">CONTROLS</span>
          </div>
        </div>

        {/* Board Rows */}
        {filteredAndSortedItems.length === 0 ? (
          items.length === 0 ? (
            <EmptyBoard onAddItem={() => setIsAddOpen(true)} />
          ) : (
            <div className="py-16 text-center text-board-ink-muted">
              <p className="text-base font-medium">No items match your filter criteria.</p>
              <button
                onClick={() => {
                  setFilter('all');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs font-mono text-board-amber underline hover:text-white"
              >
                Reset filters
              </button>
            </div>
          )
        ) : (
          <div className="space-y-2.5">
            {filteredAndSortedItems.map((item) => (
              <BoardRow
                key={item.id}
                item={item}
                onOpenAdjust={(targetItem, mode) =>
                  setAdjustTarget({ item: targetItem, mode })
                }
                onQuickDelta={handleApplyDelta}
                onEdit={(targetItem) => setEditingItem(targetItem)}
                onDelete={handleDeleteItem}
                onViewHistory={(itemId) => {
                  setHistoryFilterItemId(itemId);
                  setIsHistoryOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </main>

      {/* Slide-Up Add Item Panel */}
      <AddItemDrawer
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddItem}
      />

      {/* Quantity Adjust Modal */}
      <QuantityAdjustModal
        isOpen={!!adjustTarget}
        item={adjustTarget?.item || null}
        mode={adjustTarget?.mode || 'add'}
        onClose={() => setAdjustTarget(null)}
        onApply={handleApplyDelta}
      />

      {/* Edit Item Modal */}
      <EditItemModal
        isOpen={!!editingItem}
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onSave={handleSaveEdit}
      />

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => {
          setIsHistoryOpen(false);
          setHistoryFilterItemId(null);
        }}
        logs={logs}
        filterItemId={historyFilterItemId}
        onUndoLog={handleUndoLog}
        onClearLogs={handleClearLogs}
      />

      {/* Board Footer status bar */}
      <footer className="fixed bottom-0 left-0 right-0 bg-[#0E131A]/90 backdrop-blur-sm border-t border-board-hairline py-1.5 px-4 z-20 text-[11px] font-mono text-board-ink-muted/70 flex items-center justify-between max-w-4xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-board-add inline-block" />
          <span>FLAP ENGINE ONLINE</span>
        </div>
        <div className="hidden sm:flex items-center gap-4">
          <span>[N] NEW ITEM</span>
          <span>[H] HISTORY</span>
          <span>[CLICK QTY] BULK ADJUST</span>
        </div>
        <div>TIMEQUANT v1.0</div>
      </footer>
    </div>
  );
}

export default App;
