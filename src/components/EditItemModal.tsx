import React, { useState, useEffect } from 'react';
import { Item } from '../types';
import { X, Check, Clock, Tag } from 'lucide-react';
import { soundService } from '../services/sound';

interface EditItemModalProps {
  item: Item | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, name: string, time: string) => void;
}

export const EditItemModal: React.FC<EditItemModalProps> = ({
  item,
  isOpen,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    if (item && isOpen) {
      setName(item.name);
      setTime(item.time);
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    soundService.playButtonPress('neutral');
    onSave(item.id, name.trim(), time.trim() || item.time);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-md bg-board-panel border border-board-hairline rounded-xl shadow-2xl p-6 z-10">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-board-hairline">
          <h3 className="text-base font-bold text-board-ink">Edit Item</h3>
          <button
            onClick={onClose}
            className="p-1 text-board-ink-muted hover:text-board-ink rounded hover:bg-board-bg"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-board-ink-muted mb-1.5">
              <Tag size={13} className="text-board-amber" />
              Item Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-base bg-[#0F151C] border border-board-hairline rounded-lg text-board-ink focus:border-board-amber focus:ring-1 focus:ring-board-amber"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-board-ink-muted mb-1.5">
              <Clock size={13} className="text-board-amber" />
              Time
            </label>
            <input
              type="text"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3.5 py-2.5 text-base font-mono font-bold bg-[#0F151C] border border-board-hairline rounded-lg text-board-amber focus:border-board-amber focus:ring-1 focus:ring-board-amber"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-board-hairline">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-board-ink-muted hover:text-board-ink rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-board-bg bg-board-amber hover:bg-[#E59E30] rounded-lg btn-tactile"
            >
              <Check size={16} />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
