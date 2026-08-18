# TimeQuant • Split-Flap Stocking Board

An inventory and task quantity tracker inspired by mechanical split-flap departure boards. Built with **React**, **TypeScript**, **Tailwind CSS**, and **Web Audio API**.

---

## ✨ Features

- **Split-Flap Mechanical Display**: Large tabular numerals (JetBrains Mono) that animate with a 3D flap-flip mechanic, staggered per digit with an amber glow flash.
- **Utilitarian Departure Board Aesthetic**: Built strictly with the color palette specified in `Design.md`:
  - Background: `#12181F`
  - Item Panel: `#1B2430`
  - Hairline borders: `#2C3746`
  - Amber highlight: `#F2A93B`
  - Ink text: `#ECE7DD`
  - Add positive: `#4F9D69`
  - Remove negative: `#C1443B`
- **Quantity Engine**:
  - Quick tap `+1` / `-1` with 80ms tactile button feedback.
  - Bulk adjustment modal with quick preset chips (`+10`, `+100`, `-5`, `-20`, etc.).
  - Negative quantity guard (caps at 0 and provides a visual shake warning).
  - Empty state: zero stock rows highlight with a steady amber border and status indicator.
- **Scheduled Time Sorting**: Items are automatically ordered chronologically (`08:00` → `14:30` → `19:00`).
- **Complete Audit Trail & Undo**: Every quantity adjustment is logged with exact timestamps and previous/new totals, with single-click Undo support.
- **Web Audio Sound Effects**: Realistic mechanical split-flap clicking sound synthesized dynamically in the browser (with mute toggle).
- **Mobile First & Responsive**: Full-width tap targets (min 44×44px), adaptive column layouts, and keyboard shortcuts.
- **Offline & Persistent**: Automatically synced to local storage with JSON backup export and import.

---

## 🚀 How to Run

### Option 1: Instant Direct Launch (Zero Setup)
Simply open `standalone.html` in any web browser (Chrome, Edge, Firefox, Safari) by double-clicking it or opening via browser!

### Option 2: Vite Dev Server (Modular React App)
```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Build for production
npm run build
```

---

## ⌨️ Keyboard Shortcuts

- `N` or `+` : Open Add Item panel
- `H` : Toggle Quantity Logs & History Drawer
- `Esc` : Close open modals

---

## 📂 Project Structure

```
Stocking-app/
├── standalone.html          # Standalone instant single-file bundle
├── index.html               # Vite HTML entry point
├── package.json             # NPM dependencies & scripts
├── tailwind.config.js       # Departure board theme tokens
├── src/
│   ├── types/               # Item, QuantityLog, BoardStats types
│   ├── services/
│   │   ├── sound.ts         # Web Audio mechanical click synthesizer
│   │   └── storage.ts       # Local storage & JSON export/import
│   ├── components/
│   │   ├── Header.tsx       # Live clock, stats, filter tabs, search
│   │   ├── BoardRow.tsx     # Departure row with time chip & controls
│   │   ├── SplitFlapDigit.tsx   # 3D flap card & stagger animation
│   │   ├── SplitFlapCounter.tsx # Multi-digit mechanical counter
│   │   ├── QuantityAdjustModal.tsx # Preset chips & custom input
│   │   ├── AddItemDrawer.tsx    # Slide-up panel for new items
│   │   ├── EditItemModal.tsx    # Name and time editor
│   │   ├── HistoryDrawer.tsx    # Transaction audit trail & undo
│   │   └── EmptyBoard.tsx       # Placeholder empty state
│   ├── App.tsx              # Main state coordinator
│   ├── index.css            # 3D transforms & design tokens
│   └── main.tsx             # React DOM root
```