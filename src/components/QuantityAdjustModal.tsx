import React, { useState, useEffect, useRef } from 'react';
import { Item } from '../types';
import { Plus, Minus, X, Check, AlertCircle } from 'lucide-react';
import { soundService } from '../services/sound';

interface QuantityAdjustModalProps {
  item: Item | null;
  mode: 'add' | 'remove';
  isOpen: boolean;
  onClose: () => void;
  onApply: (itemId: string, delta: number) => void;
}

export const QuantityAdjustModal: React.FC<QuantityAdjustModalProps> = ({
  item,
  mode,
  isOpen,
  onClose,
  onApply,
}) => {
  const [amountStr, setAmountStr] = useState('1');
  const [shake, setShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setAmountStr('1');
      setErrorMsg(null);
      setShake(false);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
    }
  }, [isOpen]);

  if (!isOpen || !item) return null;

  const currentQty = item.quantity;
  const numAmount = parseInt(amountStr, 10) || 0;
  const isAdd = mode === 'add';

  let calculatedResult = isAdd ? currentQty + numAmount : currentQty - numAmount;
  const wouldBeNegative = !isAdd && numAmount > currentQty;

  const handleQuickChip = (val: number) => {
    soundService.playButtonPress('neutral');
    setAmountStr(val.toString());
    setErrorMsg(null);
  };

  const handleAddPreset = (delta: number) => {
    soundService.playButtonPress('neutral');
    const curr = parseInt(amountStr, 10) || 0;
    setAmountStr(Math.max(1, curr + delta).toString());
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numAmount <= 0) {
      setShake(true);
      setErrorMsg('Please enter an amount greater than 0');
      setTimeout(() => setShake(false), 300);
      return;
    }

    if (!isAdd && numAmount > currentQty) {
      soundService.playZeroWarning();
      setShake(true);
      setErrorMsg(`Cannot remove more than current stock (${currentQty}). Capping at 0.`);
      setTimeout(() => {
        setShake(false);
        setAmountStr(currentQty.toString());
      }, 400);
      return;
    }

    const delta = isAdd ? numAmount : -numAmount;
    soundService.playButtonPress(isAdd ? 'add' : 'remove');
    onApply(item.id, delta);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
      {/* Backdrop click */}
      <div className="fixed inset-0" onClick={onClose} />

      <div
        className={`relative w-full max-w-md bg-board-panel border ${
          shake ? 'border-board-remove animate-shake' : isAdd ? 'border-board-add/40' : 'border-board-remove/40'
        } rounded-xl shadow-2xl p-6 z-10`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-board-hairline">
          <div className="flex items-center gap-2">
            <span
              className={`flex items-center justify-center w-7 h-7 rounded text-board-bg font-bold ${
                isAdd ? 'bg-board-add' : 'bg-board-remove'
              }`}
            >
              {isAdd ? <Plus size={16} /> : <Minus size={16} />}
            </span>
            <div>
              <h3 className="text-base font-semibold text-board-ink">
                {isAdd ? 'Add Units' : 'Remove Units'}
              </h3>
              <p className="text-xs font-mono text-board-ink-muted">
                {item.time} • {item.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-board-ink-muted hover:text-board-ink rounded hover:bg-board-bg transition-colors"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Current vs Projected Stock */}
        <div className="grid grid-cols-2 gap-3 p-3 mb-5 rounded-lg bg-board-bg/80 border border-board-hairline">
          <div>
            <div className="text-xs text-board-ink-muted mb-1">Current Stock</div>
            <div className="font-mono text-xl font-bold text-board-ink">
              {currentQty}
            </div>
          </div>
          <div>
            <div className="text-xs text-board-ink-muted mb-1">Projected Total</div>
            <div
              className={`font-mono text-xl font-bold ${
                wouldBeNegative
                  ? 'text-board-remove'
                  : calculatedResult === 0
                  ? 'text-board-amber'
                  : isAdd
                  ? 'text-board-add'
                  : 'text-board-ink'
              }`}
            >
              {Math.max(0, calculatedResult)} {wouldBeNegative && '(Floor 0)'}
            </div>
          </div>
        </div>

        {/* Main Input Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-xs font-medium uppercase tracking-wider text-board-ink-muted mb-2">
              Quantity to {isAdd ? 'Add (+)' : 'Remove (−)'}
            </label>
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="number"
                min="1"
                step="1"
                value={amountStr}
                onChange={(e) => {
                  setAmountStr(e.target.value);
                  setErrorMsg(null);
                }}
                className="w-full px-4 py-3 text-2xl font-mono font-bold bg-[#0F151C] border border-board-hairline rounded-lg text-board-ink focus:border-board-amber focus:ring-1 focus:ring-board-amber transition-colors"
                placeholder="1"
              />
            </div>
            {errorMsg && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-board-remove">
                <AlertCircle size={14} />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Quick Preset Chips */}
          <div className="mb-6">
            <div className="text-xs font-medium text-board-ink-muted mb-2">Quick Presets</div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 5, 10, 25, 50, 100, 250, 500].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickChip(val)}
                  className={`py-2 px-1 text-xs font-mono font-semibold rounded-md border btn-tactile ${
                    numAmount === val
                      ? 'bg-board-amber text-board-bg border-board-amber font-bold'
                      : 'bg-board-bg text-board-ink border-board-hairline hover:border-board-ink-muted hover:bg-[#1A232E]'
                  }`}
                >
                  {isAdd ? `+${val}` : `−${val}`}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-board-ink-muted hover:text-board-ink bg-transparent rounded-lg hover:bg-board-bg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-board-bg rounded-lg shadow-lg btn-tactile ${
                isAdd
                  ? 'bg-board-add hover:bg-board-add-hover'
                  : 'bg-board-remove hover:bg-board-remove-hover'
              }`}
            >
              <Check size={16} />
              Confirm {isAdd ? `+${numAmount}` : `−${numAmount}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
