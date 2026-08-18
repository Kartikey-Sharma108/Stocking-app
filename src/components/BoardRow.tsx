import React, { useState } from 'react';
import { Item } from '../types';
import { SplitFlapCounter } from './SplitFlapCounter';
import { Plus, Minus, Edit2, Trash2, History } from 'lucide-react';
import { soundService } from '../services/sound';

interface BoardRowProps {
  item: Item;
  onOpenAdjust: (item: Item, mode: 'add' | 'remove') => void;
  onQuickDelta: (itemId: string, delta: number) => void;
  onEdit: (item: Item) => void;
  onDelete: (itemId: string) => void;
  onViewHistory: (itemId: string) => void;
}

export const BoardRow: React.FC<BoardRowProps> = ({
  item,
  onOpenAdjust,
  onQuickDelta,
  onEdit,
  onDelete,
  onViewHistory,
}) => {
  const isZero = item.quantity === 0;
  const [shakeRow, setShakeRow] = useState(false);

  const handleQuickMinus = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.quantity <= 0) {
      soundService.playZeroWarning();
      setShakeRow(true);
      setTimeout(() => setShakeRow(false), 300);
      return;
    }
    soundService.playButtonPress('remove');
    onQuickDelta(item.id, -1);
  };

  const handleQuickPlus = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundService.playButtonPress('add');
    onQuickDelta(item.id, 1);
  };

  return (
    <div
      className={`group relative bg-board-panel transition-all duration-200 border rounded-lg p-3.5 sm:p-4 mb-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-panel ${
        shakeRow ? 'animate-shake' : ''
      } ${
        isZero
          ? 'border-board-amber shadow-amber-glow/20 ring-1 ring-board-amber/40 bg-[#1D2533]'
          : 'border-board-hairline hover:border-[#384659] hover:bg-board-panel-hover'
      }`}
    >
      {/* Left: Time Chip + Item Details */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
        {/* Time Chip (Amber bordered, JetBrains Mono) */}
        <div
          className={`flex-shrink-0 px-2.5 py-1 rounded text-xs sm:text-sm font-mono font-bold tracking-wider border select-none ${
            isZero
              ? 'bg-board-amber text-board-bg border-board-amber font-extrabold shadow-sm'
              : 'bg-[#141B24] text-board-amber border-board-amber/60'
          }`}
          title="Scheduled Time"
        >
          {item.time}
        </div>

        {/* Item Name */}
        <div className="min-w-0 flex-1">
          <h3 className="text-base sm:text-lg font-medium text-board-ink truncate leading-tight">
            {item.name}
          </h3>
          {isZero && (
            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold uppercase text-board-amber mt-0.5 tracking-wider">
              ● Stock Empty (0 units)
            </span>
          )}
        </div>
      </div>

      {/* Right: Quantity Counter Block & Action Controls */}
      <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 pt-1 sm:pt-0 border-t border-board-hairline/50 sm:border-0">
        {/* Flanked Split-Flap Counter with - and + Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Minus Button (44x44px min tap target) */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleQuickMinus}
              onContextMenu={(e) => {
                e.preventDefault();
                onOpenAdjust(item, 'remove');
              }}
              className="w-11 h-11 flex items-center justify-center rounded-lg bg-[#141C26] text-board-ink hover:text-board-remove hover:bg-board-remove-bg border border-board-hairline hover:border-board-remove/50 btn-tactile focus:ring-2 focus:ring-board-amber"
              title="Quick -1 (or click 'Qty' to remove custom amount)"
              aria-label={`Decrease ${item.name} quantity by 1`}
            >
              <Minus size={18} strokeWidth={2.5} />
            </button>
            <button
              onClick={() => onOpenAdjust(item, 'remove')}
              className="hidden xs:flex items-center justify-center px-1.5 h-11 text-[11px] font-mono text-board-ink-muted hover:text-board-remove bg-[#141C26] hover:bg-board-remove-bg border border-board-hairline rounded-md btn-tactile"
              title="Bulk Remove"
            >
              -N
            </button>
          </div>

          {/* Split-Flap Mechanical Display */}
          <div
            onClick={() => onOpenAdjust(item, 'add')}
            className="cursor-pointer group/counter"
            title="Click to adjust quantity"
          >
            <SplitFlapCounter value={item.quantity} minDigits={2} isZero={isZero} />
          </div>

          {/* Plus Button (44x44px min tap target) */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleQuickPlus}
              onContextMenu={(e) => {
                e.preventDefault();
                onOpenAdjust(item, 'add');
              }}
              className="w-11 h-11 flex items-center justify-center rounded-lg bg-[#141C26] text-board-ink hover:text-board-add hover:bg-board-add-bg border border-board-hairline hover:border-board-add/50 btn-tactile focus:ring-2 focus:ring-board-amber"
              title="Quick +1 (or click 'Qty' to add custom amount)"
              aria-label={`Increase ${item.name} quantity by 1`}
            >
              <Plus size={18} strokeWidth={2.5} />
            </button>
            <button
              onClick={() => onOpenAdjust(item, 'add')}
              className="hidden xs:flex items-center justify-center px-1.5 h-11 text-[11px] font-mono text-board-ink-muted hover:text-board-add bg-[#141C26] hover:bg-board-add-bg border border-board-hairline rounded-md btn-tactile"
              title="Bulk Add"
            >
              +N
            </button>
          </div>
        </div>

        {/* Action Menu (Edit, History, Delete) */}
        <div className="flex items-center gap-1 text-board-ink-muted">
          <button
            onClick={() => onViewHistory(item.id)}
            className="w-9 h-9 flex items-center justify-center rounded-md hover:text-board-amber hover:bg-board-bg/80 transition-colors"
            title="View item change logs"
            aria-label="View history"
          >
            <History size={16} />
          </button>
          <button
            onClick={() => onEdit(item)}
            className="w-9 h-9 flex items-center justify-center rounded-md hover:text-board-ink hover:bg-board-bg/80 transition-colors"
            title="Edit item name and time"
            aria-label="Edit item"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="w-9 h-9 flex items-center justify-center rounded-md hover:text-board-remove hover:bg-board-bg/80 transition-colors"
            title="Delete item"
            aria-label="Delete item"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
