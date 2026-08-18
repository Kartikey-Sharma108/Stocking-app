import React, { useState, useEffect } from 'react';
import { FilterStatus, SortOrder, BoardStats } from '../types';
import {
  Plus,
  Volume2,
  VolumeX,
  History,
  Search,
  ArrowUpDown,
  Download,
  Upload,
} from 'lucide-react';
import { soundService } from '../services/sound';

interface HeaderProps {
  stats: BoardStats;
  filter: FilterStatus;
  onFilterChange: (f: FilterStatus) => void;
  sort: SortOrder;
  onSortChange: (s: SortOrder) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenAdd: () => void;
  onOpenHistory: () => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  stats,
  filter,
  onFilterChange,
  sort,
  onSortChange,
  searchQuery,
  onSearchChange,
  onOpenAdd,
  onOpenHistory,
  onExport,
  onImport,
}) => {
  const [isMuted, setIsMuted] = useState(soundService.getIsMuted());
  const [clock, setClock] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      const h = String(d.getHours()).padStart(2, '0');
      const m = String(d.getMinutes()).padStart(2, '0');
      const s = String(d.getSeconds()).padStart(2, '0');
      setClock(`${h}:${m}:${s}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleSound = () => {
    const muted = soundService.toggleMute();
    setIsMuted(muted);
    if (!muted) soundService.playButtonPress('neutral');
  };

  return (
    <header className="sticky top-0 z-40 bg-board-bg/95 backdrop-blur-md border-b border-board-hairline pb-3 pt-4 px-4 sm:px-6">
      {/* Top Bar: Title, Live Clock, Action Buttons */}
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3">
        {/* Left: Brand / Title */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3.5 h-7 bg-board-amber rounded-xs shadow-amber-glow" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-board-ink uppercase">
                  Time<span className="text-board-amber">Quant</span>
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#1A232E] text-board-ink-muted border border-board-hairline">
                  STOCK BOARD
                </span>
              </div>
              <p className="text-xs text-board-ink-muted hidden sm:block">
                Mechanical quantity & departure schedule tracker
              </p>
            </div>
          </div>

          {/* Mobile Clock */}
          <div className="md:hidden font-mono text-sm font-bold text-board-amber bg-[#151C25] px-2.5 py-1 rounded border border-board-hairline">
            {clock}
          </div>
        </div>

        {/* Right: Live Board Clock & Main Header Actions */}
        <div className="flex items-center justify-between md:justify-end gap-2 sm:gap-3">
          {/* Desktop Live Clock */}
          <div className="hidden md:flex items-center gap-2 font-mono text-sm font-bold text-board-amber bg-[#151C25] px-3 py-1.5 rounded-lg border border-board-hairline select-none">
            <span className="w-2 h-2 rounded-full bg-board-amber animate-ping" />
            <span>{clock}</span>
          </div>

          {/* Sound Mute Toggle */}
          <button
            onClick={toggleSound}
            className={`p-2 rounded-lg border btn-tactile ${
              isMuted
                ? 'bg-board-panel text-board-ink-muted border-board-hairline hover:text-board-ink'
                : 'bg-[#1D2533] text-board-amber border-board-amber/40 shadow-xs'
            }`}
            title={isMuted ? 'Sound muted (click to enable split-flap clacks)' : 'Sound enabled'}
            aria-label="Toggle sound"
          >
            {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>

          {/* History Button */}
          <button
            onClick={() => {
              soundService.playButtonPress('neutral');
              onOpenHistory();
            }}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-board-ink bg-board-panel hover:bg-board-panel-hover border border-board-hairline rounded-lg btn-tactile"
            title="View Quantity Logs"
          >
            <History size={16} className="text-board-amber" />
            <span className="hidden xs:inline">Logs</span>
          </button>

          {/* Export / Import Menu Trigger */}
          <div className="flex items-center gap-1">
            <button
              onClick={onExport}
              className="p-2 text-board-ink-muted hover:text-board-ink bg-board-panel border border-board-hairline rounded-lg btn-tactile"
              title="Export backup (JSON)"
            >
              <Download size={16} />
            </button>
            <label
              className="p-2 text-board-ink-muted hover:text-board-ink bg-board-panel border border-board-hairline rounded-lg cursor-pointer btn-tactile"
              title="Import backup (JSON)"
            >
              <Upload size={16} />
              <input type="file" accept=".json" onChange={onImport} className="hidden" />
            </label>
          </div>

          {/* Primary Add Item Button */}
          <button
            onClick={() => {
              soundService.playButtonPress('add');
              onOpenAdd();
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-board-amber hover:bg-[#E59E30] text-board-bg font-bold text-sm rounded-lg shadow-lg shadow-board-amber/15 btn-tactile"
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="max-w-4xl mx-auto grid grid-cols-3 sm:grid-cols-4 gap-2 pt-2 pb-3">
        <div className="bg-[#151C25] border border-board-hairline rounded-lg px-3 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between">
          <span className="text-[11px] font-medium text-board-ink-muted uppercase">Items</span>
          <span className="font-mono text-base font-bold text-board-ink">{stats.totalItems}</span>
        </div>
        <div className="bg-[#151C25] border border-board-hairline rounded-lg px-3 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between">
          <span className="text-[11px] font-medium text-board-ink-muted uppercase">Total Units</span>
          <span className="font-mono text-base font-bold text-board-add">{stats.totalUnits}</span>
        </div>
        <div className="bg-[#151C25] border border-board-hairline rounded-lg px-3 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between">
          <span className="text-[11px] font-medium text-board-ink-muted uppercase">Zero Stock</span>
          <span
            className={`font-mono text-base font-bold ${
              stats.zeroStockCount > 0 ? 'text-board-amber' : 'text-board-ink-muted'
            }`}
          >
            {stats.zeroStockCount}
          </span>
        </div>
        <div className="hidden sm:flex bg-[#151C25] border border-board-hairline rounded-lg px-3 py-1.5 flex-row items-center justify-between">
          <span className="text-[11px] font-medium text-board-ink-muted uppercase">Active</span>
          <span className="font-mono text-base font-bold text-board-ink">{stats.activeCount}</span>
        </div>
      </div>

      {/* Search, Filter Tabs & Sort Controls */}
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1 bg-[#10151B] p-1 rounded-lg border border-board-hairline self-start sm:self-auto">
          {(
            [
              { id: 'all', label: 'All Items' },
              { id: 'active', label: 'Active (>0)' },
              { id: 'zero', label: 'Zero Stock (0)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                soundService.playButtonPress('neutral');
                onFilterChange(tab.id);
              }}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                filter === tab.id
                  ? 'bg-board-panel text-board-amber border border-board-amber/40 shadow-xs'
                  : 'text-board-ink-muted hover:text-board-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Sort */}
        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-48">
            <Search
              size={14}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-board-ink-muted"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search item / time..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#10151B] border border-board-hairline rounded-lg text-board-ink placeholder-board-ink-muted/50 focus:border-board-amber focus:ring-1 focus:ring-board-amber"
            />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1 bg-[#10151B] border border-board-hairline rounded-lg px-2 py-1">
            <ArrowUpDown size={13} className="text-board-amber" />
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortOrder)}
              className="bg-transparent text-xs font-mono text-board-ink focus:outline-none cursor-pointer"
            >
              <option value="time-asc" className="bg-[#12181F] text-board-ink">Time (00:00 → 23:59)</option>
              <option value="time-desc" className="bg-[#12181F] text-board-ink">Time (23:59 → 00:00)</option>
              <option value="qty-desc" className="bg-[#12181F] text-board-ink">Quantity (High → Low)</option>
              <option value="qty-asc" className="bg-[#12181F] text-board-ink">Quantity (Low → High)</option>
              <option value="name-asc" className="bg-[#12181F] text-board-ink">Name (A → Z)</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};
