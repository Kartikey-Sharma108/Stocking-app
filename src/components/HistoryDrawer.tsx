import React from 'react';
import { QuantityLog } from '../types';
import { X, RotateCcw, Trash2, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';
import { soundService } from '../services/sound';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  logs: QuantityLog[];
  filterItemId?: string | null;
  onUndoLog: (log: QuantityLog) => void;
  onClearLogs: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  logs,
  filterItemId,
  onUndoLog,
  onClearLogs,
}) => {
  if (!isOpen) return null;

  const displayLogs = filterItemId
    ? logs.filter((l) => l.item_id === filterItemId)
    : logs;

  const formatTimestamp = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return iso;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-md h-full bg-board-panel border-l border-board-hairline shadow-2xl flex flex-col z-10 animate-slideLeft">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-board-hairline flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-board-ink flex items-center gap-2">
              <Clock size={18} className="text-board-amber" />
              Quantity History Log
            </h2>
            <p className="text-xs text-board-ink-muted mt-0.5">
              {filterItemId ? 'Filtered for selected item' : 'Audit trail of all quantity changes'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-board-ink-muted hover:text-board-ink rounded-lg hover:bg-board-bg"
            aria-label="Close history"
          >
            <X size={18} />
          </button>
        </div>

        {/* Action bar */}
        <div className="px-4 py-2 bg-board-bg/50 border-b border-board-hairline flex items-center justify-between text-xs">
          <span className="text-board-ink-muted">
            {displayLogs.length} total transaction{displayLogs.length === 1 ? '' : 's'}
          </span>
          {displayLogs.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm('Clear all change logs?')) {
                  soundService.playButtonPress('neutral');
                  onClearLogs();
                }
              }}
              className="flex items-center gap-1 text-board-ink-muted hover:text-board-remove transition-colors"
            >
              <Trash2 size={13} />
              Clear Log
            </button>
          )}
        </div>

        {/* Logs List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {displayLogs.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center p-6 text-board-ink-muted">
              <Clock size={32} className="mb-2 opacity-30" />
              <p className="text-sm font-medium">No quantity changes recorded yet.</p>
              <p className="text-xs mt-1">Adjust item counts to see audit history here.</p>
            </div>
          ) : (
            displayLogs.map((log) => {
              const isAdd = log.change > 0;
              return (
                <div
                  key={log.id}
                  className="p-3 bg-[#131922] border border-board-hairline rounded-lg flex items-center justify-between gap-3 hover:border-[#3A495E] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center text-board-bg font-bold flex-shrink-0 ${
                        isAdd ? 'bg-board-add' : 'bg-board-remove'
                      }`}
                    >
                      {isAdd ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-board-ink truncate">
                        {log.item_name}
                      </div>
                      <div className="text-xs text-board-ink-muted font-mono flex items-center gap-2 mt-0.5">
                        <span>{formatTimestamp(log.timestamp)}</span>
                        <span>•</span>
                        <span>
                          {log.previous_quantity} →{' '}
                          <strong className="text-board-ink">{log.resulting_quantity}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-sm font-mono font-bold ${
                        isAdd ? 'text-board-add' : 'text-board-remove'
                      }`}
                    >
                      {isAdd ? `+${log.change}` : log.change}
                    </span>

                    <button
                      onClick={() => {
                        soundService.playButtonPress('neutral');
                        onUndoLog(log);
                      }}
                      className="p-1.5 text-board-ink-muted hover:text-board-amber hover:bg-board-bg rounded btn-tactile"
                      title="Undo this change"
                      aria-label="Undo change"
                    >
                      <RotateCcw size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
