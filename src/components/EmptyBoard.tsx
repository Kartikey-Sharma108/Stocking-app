import React from 'react';
import { Plus } from 'lucide-react';

interface EmptyBoardProps {
  onAddItem: () => void;
}

export const EmptyBoard: React.FC<EmptyBoardProps> = ({ onAddItem }) => {
  return (
    <div className="w-full my-6">
      {/* Greyed-out departure board placeholder row */}
      <div className="bg-[#151C25] border border-dashed border-board-hairline rounded-lg p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left opacity-80">
        <div className="flex items-center gap-3">
          <div className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-[#1B2430] text-board-ink-muted/60 border border-board-hairline">
            --:--
          </div>
          <span className="text-base text-board-ink-muted font-medium">
            No items yet — add your first one
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="font-mono text-xl text-board-ink-muted/50 px-3 py-1 bg-[#0F141C] rounded border border-board-hairline">
            00
          </div>
        </div>
      </div>

      {/* Amber + Action Button */}
      <div className="flex justify-center mt-6">
        <button
          onClick={onAddItem}
          className="flex items-center gap-2 px-6 py-3 bg-board-amber hover:bg-[#E59E30] text-board-bg font-bold rounded-lg shadow-lg shadow-board-amber/10 btn-tactile"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Add First Item</span>
        </button>
      </div>
    </div>
  );
};
