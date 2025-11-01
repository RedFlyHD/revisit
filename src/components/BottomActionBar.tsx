import React from 'react';
import { Button } from './Button';

interface BottomActionBarProps {
  onIncorrect: () => void;
  onCorrect: () => void;
  disabled?: boolean;
  showHint?: boolean;
  onHint?: () => void;
}

export function BottomActionBar({
  onIncorrect,
  onCorrect,
  disabled = false,
  showHint = false,
  onHint
}: BottomActionBarProps) {
  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (disabled) return;
      if (e.key === 'ArrowLeft' || e.key === 'x' || e.key === 'X') {
        onIncorrect();
      } else if (e.key === 'ArrowRight' || e.key === 'c' || e.key === 'C') {
        onCorrect();
      } else if (showHint && (e.key === ' ' || e.key === 'h' || e.key === 'H')) {
        e.preventDefault();
        onHint?.();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [disabled, onIncorrect, onCorrect, showHint, onHint]);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800 z-40">
      <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-center gap-6">
        <Button
          variant="round"
          onClick={onIncorrect}
          disabled={disabled}
          aria-label="À revoir (X ou ←)"
          className="shadow-soft"
        >
          ❌
        </Button>

        {showHint && onHint && (
          <Button
            variant="round"
            onClick={onHint}
            disabled={disabled}
            aria-label="Afficher l'explication (Espace)"
            className="shadow-soft"
          >
            💡
          </Button>
        )}

        <Button
          variant="round"
          onClick={onCorrect}
          disabled={disabled}
          aria-label="Maîtrisé (C ou →)"
          className="shadow-soft"
        >
          ✅
        </Button>
      </div>

      {/* Keyboard hints */}
      <div className="max-w-2xl mx-auto px-4 pb-2 flex items-center justify-center gap-8 text-xs text-gray-500 dark:text-gray-400">
        <span>← ou X : À revoir</span>
        {showHint && <span>Espace : Aide</span>}
        <span>→ ou C : Maîtrisé</span>
      </div>
    </div>
  );
}
