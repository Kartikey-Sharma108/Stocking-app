import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Clock, Hash, Tag } from 'lucide-react';
import { soundService } from '../services/sound';

interface AddItemDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (name: string, time: string, quantity: number) => void;
}

export const AddItemDrawer: React.FC<AddItemDrawerProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState('');
  const [time, setTime] = useState('12:00');
  const [quantity, setQuantity] = useState('10');
  const [error, setError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      // Default to current HH:MM formatted time
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setTime(`${hours}:${mins}`);
      setQuantity('10');
      setError(null);

      setTimeout(() => {
        nameInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please provide an item name');
      return;
    }
    const cleanTime = time.trim() || '12:00';
    const parsedQty = Math.max(0, parseInt(quantity, 10) || 0);

    soundService.playButtonPress('add');
    onAdd(cleanName, cleanTime, parsedQty);
    onClose();
  };

  const quickTimes = ['08:00', '10:30', '12:00', '14:30', '18:00', '21:00'];
  const quickQuantities = [1, 5, 10, 25, 50, 100];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4 bg-black/70 backdrop-blur-xs transition-opacity duration-200">
      {/* Backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Slide-Up Panel */}
      <div className="relative w-full max-w-lg bg-board-panel border-t sm:border border-board-hairline rounded-t-2xl sm:rounded-xl shadow-2xl p-5 sm:p-6 z-10 animate-slideUp">
        {/* Top Drag Indicator for mobile */}
        <div className="w-12 h-1 bg-board-hairline rounded-full mx-auto mb-4 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-board-hairline">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-7 h-7 rounded bg-board-amber text-board-bg font-bold">
              <Plus size={18} />
            </span>
            <h2 className="text-lg font-bold text-board-ink">Add Board Item</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-board-ink-muted hover:text-board-ink rounded-lg hover:bg-board-bg transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-2.5 rounded bg-board-remove-bg border border-board-remove/40 text-board-remove text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Field 1: Name */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-board-ink-muted mb-1.5">
              <Tag size={13} className="text-board-amber" />
              Item Name
            </label>
            <input
              ref={nameInputRef}
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chicken meal portions, Vitamin D, Shipping boxes"
              className="w-full px-3.5 py-2.5 text-base bg-[#0F151C] border border-board-hairline rounded-lg text-board-ink placeholder-board-ink-muted/50 focus:border-board-amber focus:ring-1 focus:ring-board-amber transition-colors"
            />
          </div>

          {/* Field 2: Time */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-board-ink-muted mb-1.5">
              <Clock size={13} className="text-board-amber" />
              Scheduled Time (HH:MM)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="14:30"
                className="w-36 px-3.5 py-2 text-base font-mono font-bold bg-[#0F151C] border border-board-hairline rounded-lg text-board-amber focus:border-board-amber focus:ring-1 focus:ring-board-amber transition-colors"
              />
              <div className="flex flex-wrap gap-1.5">
                {quickTimes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTime(t)}
                    className={`px-2 py-1 text-xs font-mono rounded border transition-colors ${
                      time === t
                        ? 'bg-board-amber text-board-bg border-board-amber font-bold'
                        : 'bg-board-bg text-board-ink-muted border-board-hairline hover:text-board-ink'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Field 3: Starting Quantity */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-board-ink-muted mb-1.5">
              <Hash size={13} className="text-board-amber" />
              Starting Quantity
            </label>
            <div className="space-y-2">
              <input
                type="number"
                min="0"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xl font-mono font-bold bg-[#0F151C] border border-board-hairline rounded-lg text-board-ink focus:border-board-amber focus:ring-1 focus:ring-board-amber transition-colors"
              />
              <div className="flex flex-wrap gap-1.5">
                {quickQuantities.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuantity(q.toString())}
                    className={`px-2.5 py-1 text-xs font-mono rounded border btn-tactile ${
                      quantity === q.toString()
                        ? 'bg-board-amber text-board-bg border-board-amber font-bold'
                        : 'bg-board-bg text-board-ink-muted border-board-hairline hover:text-board-ink'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-board-hairline">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-board-ink-muted hover:text-board-ink bg-transparent rounded-lg hover:bg-board-bg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-board-bg bg-board-amber hover:bg-[#E59E30] rounded-lg shadow-lg btn-tactile"
            >
              <Plus size={16} />
              Add to Board
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
