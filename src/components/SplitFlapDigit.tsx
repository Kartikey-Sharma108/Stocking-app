import React, { useEffect, useState, useRef } from 'react';
import { soundService } from '../services/sound';

interface SplitFlapDigitProps {
  char: string;
  index: number;
  size?: 'sm' | 'md' | 'lg';
}

export const SplitFlapDigit: React.FC<SplitFlapDigitProps> = ({ char, index, size = 'md' }) => {
  const [currChar, setCurrChar] = useState(char);
  const [prevChar, setPrevChar] = useState(char);
  const [isFlipping, setIsFlipping] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (char !== currChar) {
      const staggerDelay = index * 45; // ~40-45ms stagger per digit

      const timer = setTimeout(() => {
        setPrevChar(currChar);
        setIsFlipping(true);
        setShowFlash(true);
        soundService.playFlapClick(0);

        const endTimer = setTimeout(() => {
          setCurrChar(char);
          setIsFlipping(false);
        }, 220); // 220ms ease flip animation

        const flashTimer = setTimeout(() => {
          setShowFlash(false);
        }, 150); // 150ms amber glow flash

        return () => {
          clearTimeout(endTimer);
          clearTimeout(flashTimer);
        };
      }, staggerDelay);

      return () => clearTimeout(timer);
    }
  }, [char, currChar, index]);

  const sizeClasses = {
    sm: 'w-6 h-8 text-base',
    md: 'w-8 h-11 text-2xl',
    lg: 'w-10 h-14 text-3xl font-bold',
  };

  return (
    <div className={`flap-digit-container select-none ${sizeClasses[size]}`}>
      <div className={`flap-card w-full h-full flex items-center justify-center font-mono font-bold bg-[#0D131A] text-board-ink border border-[#232D3B] transition-colors duration-150`}>
        {/* Amber Flash Overlay */}
        <div className={`flap-flash ${showFlash ? 'active' : ''}`} />

        {/* Current Digit Display */}
        <span className={`transform transition-transform duration-200 ${isFlipping ? 'scale-y-90' : 'scale-y-100'} ${showFlash ? 'text-board-amber' : 'text-board-ink'}`}>
          {isFlipping ? char : currChar}
        </span>
      </div>
    </div>
  );
};
