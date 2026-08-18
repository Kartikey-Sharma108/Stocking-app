import React from 'react';
import { SplitFlapDigit } from './SplitFlapDigit';

interface SplitFlapCounterProps {
  value: number;
  minDigits?: number;
  size?: 'sm' | 'md' | 'lg';
  isZero?: boolean;
}

export const SplitFlapCounter: React.FC<SplitFlapCounterProps> = ({
  value,
  minDigits = 2,
  size = 'md',
  isZero = false,
}) => {
  const strVal = Math.max(0, value).toString();
  const padded = strVal.padStart(minDigits, '0');
  const digits = padded.split('');

  return (
    <div
      className={`inline-flex items-center gap-1 p-1 bg-[#0A0E13] rounded border ${
        isZero ? 'border-board-amber/60 bg-[#161411]' : 'border-board-hairline'
      } transition-colors duration-200`}
      role="status"
      aria-label={`Current quantity ${value}`}
    >
      {digits.map((digit, idx) => (
        <SplitFlapDigit key={idx} char={digit} index={idx} size={size} />
      ))}
    </div>
  );
};
