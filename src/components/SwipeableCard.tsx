import { useState, useRef } from 'react';
import type { QuestionItem } from '../types';

interface SwipeableCardProps {
  question: QuestionItem;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onTap: () => void;
  showAnswer: boolean;
  onChoiceSelect?: (choiceIndex: number) => void;
  selectedChoices?: number[];
  onValidateChoices?: () => void;
  onShowHint?: () => void;
  shuffledChoices?: string[];
  wasCorrect?: boolean | null;
}

export function SwipeableCard({ 
  question, 
  onSwipeLeft, 
  onSwipeRight, 
  onTap,
  showAnswer,
  onChoiceSelect,
  selectedChoices = [],
  onValidateChoices,
  onShowHint,
  shuffledChoices,
  wasCorrect
}: SwipeableCardProps) {
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  // Determine which question type and swipe rules apply
  const isYesNoQuestion = question.type === 'mcq' && question.choices?.length === 2;
  const isActionQuestion = question.type === 'action';
  const isMultiChoiceQuestion = (question.type === 'mcq' || question.type === 'msq') && question.choices && question.choices.length > 2;
  
  // Swipe rules:
  // - Multi-choice before validation: swipe right = validate (ONLY if at least one choice selected), NO left swipe
  // - Multi-choice after wrong answer: swipe right = next question
  // - Yes/No: swipe left = no, swipe right = yes (can swipe directly without clicking)
  // - ACTION: swipe right = understood (replaces button)
  
  const hasSelectedChoice = selectedChoices.length > 0;
  const allowLeftSwipe = (isYesNoQuestion && !showAnswer);
  const allowRightSwipe = (isMultiChoiceQuestion && showAnswer) || // Allow swipe right after seeing explanation
                          (isYesNoQuestion && !showAnswer) || 
                          (isYesNoQuestion && showAnswer) || // Also allow after seeing answer for next question
                          (isActionQuestion && !showAnswer);

  const handleStart = (clientX: number, clientY: number) => {
    if (!allowLeftSwipe && !allowRightSwipe) return;
    setDragStart({ x: clientX, y: clientY });
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!dragStart) return;
    const deltaX = clientX - dragStart.x;
    const deltaY = clientY - dragStart.y;
    setDragOffset({ x: deltaX, y: deltaY * 0.3 });
  };

  const handleEnd = () => {
    if (!dragStart) return;
    
    const threshold = 100;
    if (Math.abs(dragOffset.x) > threshold) {
      if (dragOffset.x > 0) {
        // Swipe right
        if (isMultiChoiceQuestion && showAnswer) {
          // Multi-choice after seeing answer: go to next
          // We need to pass whether it was correct or not - use onSwipeRight for now
          onSwipeRight();
        } else if (isActionQuestion && !showAnswer) {
          // ACTION: mark as understood and go to next question directly
          onSwipeRight();
        } else if (isYesNoQuestion && !showAnswer) {
          // Yes/No before seeing answer: validate as "Oui" (right = yes)
          onSwipeRight();
        } else if (isYesNoQuestion && showAnswer) {
          // Yes/No after seeing answer: go to next
          onSwipeRight();
        }
      } else {
        // Swipe left
        if (isYesNoQuestion && !showAnswer) {
          // Yes/No before seeing answer: validate as "Non" (left = no)
          onSwipeLeft();
        } else if (isYesNoQuestion && showAnswer) {
          // Yes/No after seeing answer: go to next
          onSwipeLeft();
        }
      }
    } else if (Math.abs(dragOffset.x) < 10 && Math.abs(dragOffset.y) < 10) {
      onTap();
    }
    
    setDragStart(null);
    setDragOffset({ x: 0, y: 0 });
  };

  const rotation = (allowLeftSwipe || allowRightSwipe) ? dragOffset.x * 0.1 : 0;
  const opacity = (allowLeftSwipe || allowRightSwipe) ? 1 - Math.abs(dragOffset.x) / 300 : 1;

  return (
    <div
      ref={cardRef}
      className="relative touch-none select-none cursor-grab active:cursor-grabbing"
      style={{
        transform: `translateX(${dragOffset.x}px) translateY(${dragOffset.y}px) rotate(${rotation}deg)`,
        opacity,
        transition: dragStart ? 'none' : 'all 0.3s cubic-bezier(.22,.61,.36,1)'
      }}
      onMouseDown={e => handleStart(e.clientX, e.clientY)}
      onMouseMove={e => dragStart && handleMove(e.clientX, e.clientY)}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={e => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchMove={e => dragStart && handleMove(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchEnd={handleEnd}
    >
      <div className="bg-white dark:bg-gray-800 rounded-card shadow-card-hover p-8 min-h-[400px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
            {question.themeLabel}
          </span>
          <div className="flex items-center gap-3">
            {!showAnswer && onShowHint && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onShowHint();
                }}
                className="px-3 py-1.5 text-xs font-medium bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-colors"
              >
                💡 Indice
              </button>
            )}
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {question.id}
            </span>
          </div>
        </div>

        {/* Question */}
        <div className="flex-1 flex flex-col justify-center">
          <p className="text-xl font-display font-semibold text-gray-900 dark:text-white mb-4">
            {question.question}
          </p>

          {/* MCQ/MSQ - Show choices only for non-yes/no questions */}
          {(question.type === 'mcq' || question.type === 'msq') && question.choices && question.choices.length > 2 && !showAnswer && (
            <div className="space-y-3 mt-6">
              {(shuffledChoices || question.choices).map((choice, idx) => {
                const isSelected = selectedChoices.includes(idx);
                const isMSQ = question.type === 'msq';
                
                return (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      onChoiceSelect?.(idx);
                    }}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                    }}
                    onTouchStart={(e) => {
                      e.stopPropagation();
                    }}
                    className={`w-full p-4 rounded-button text-left transition-all ${
                      isSelected
                        ? 'bg-primary-100 dark:bg-primary-900/30 border-2 border-primary-500 dark:border-primary-500'
                        : 'bg-gray-50 dark:bg-gray-700/50 border-2 border-transparent hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {isMSQ && (
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          isSelected 
                            ? 'bg-primary-500 border-primary-500' 
                            : 'border-gray-300 dark:border-gray-600'
                        }`}>
                          {isSelected && <span className="text-white text-xs">✓</span>}
                        </div>
                      )}
                      {!isMSQ && (
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected 
                            ? 'bg-primary-500 border-primary-500' 
                            : 'border-gray-300 dark:border-gray-600'
                        }`}>
                          {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                        </div>
                      )}
                      <span className="text-gray-700 dark:text-gray-300">
                        <span className="font-medium mr-2">{String.fromCharCode(65 + idx)}.</span>
                        {choice}
                      </span>
                    </div>
                  </button>
                );
              })}
              
              {/* Validate button for multi-choice questions */}
              {hasSelectedChoice && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onValidateChoices?.();
                  }}
                  className="mt-4 w-full py-4 bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white font-semibold rounded-button transition-colors flex items-center justify-center gap-2"
                >
                  <span>✓</span>
                  <span>Valider ma réponse</span>
                </button>
              )}
            </div>
          )}

          {/* ACTION type - Show steps */}
          {question.type === 'action' && question.viVe?.steps && !showAnswer && (
            <>
              <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-card">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Procédure :
                </p>
                <ol className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  {question.viVe.steps.map((step, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-medium">{idx + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                {question.viVe.safety && (
                  <div className="mt-4 pt-4 border-t border-gray-300 dark:border-gray-600">
                    <p className="text-sm text-orange-700 dark:text-orange-400">
                      ⚠️ {question.viVe.safety}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Answer explanation - For MCQ/MSQ (correct or wrong) and Yes/No questions, NOT for ACTION */}
          {showAnswer && !isActionQuestion && (
            <>
              {/* Result banner for MCQ/MSQ */}
              {isMultiChoiceQuestion && wasCorrect !== null && (
                <div className={`mt-6 p-4 rounded-card border-2 animate-fadeIn ${
                  wasCorrect 
                    ? 'bg-success-50 dark:bg-success-900/20 border-success-300 dark:border-success-700'
                    : 'bg-error-50 dark:bg-error-900/20 border-error-300 dark:border-error-700'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{wasCorrect ? '✅' : '❌'}</span>
                    <p className={`text-lg font-bold ${
                      wasCorrect 
                        ? 'text-success-700 dark:text-success-400'
                        : 'text-error-700 dark:text-error-400'
                    }`}>
                      {wasCorrect ? 'Bonne réponse !' : 'Réponse incorrecte'}
                    </p>
                  </div>
                </div>
              )}

              {/* Answer explanation */}
              <div className="mt-4 p-6 bg-primary-50 dark:bg-primary-900/20 rounded-card border-2 border-primary-200 dark:border-primary-800 animate-fadeIn">
                {!wasCorrect && (
                  <p className="text-sm font-semibold text-primary-800 dark:text-primary-300 mb-3">
                    ✓ La bonne réponse {isMultiChoiceQuestion && question.type === 'msq' ? 'était' : 'était'} :
                  </p>
                )}
                {question.answer && (
                  <p className="text-base text-gray-900 dark:text-white font-medium mb-3">
                    {question.answer}
                  </p>
                )}
                {question.explanation && (
                  <div className="pt-3 border-t border-primary-200 dark:border-primary-800">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      💡 Explication :
                    </p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {question.explanation}
                    </p>
                  </div>
                )}
              </div>

              {/* Action button - Show after answer for Yes/No questions */}
              {isYesNoQuestion && (
                <div className="mt-6">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSwipeRight();
                    }}
                    className="w-full py-4 bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white font-semibold rounded-button transition-colors flex items-center justify-center gap-2"
                  >
                    <span>→</span>
                    <span>Question suivante</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex gap-2">
            {question.tags.slice(0, 2).map(tag => (
              <span
                key={tag}
                className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {!showAnswer 
              ? isMultiChoiceQuestion
                ? hasSelectedChoice 
                  ? question.type === 'msq' 
                    ? '☝️ Sélectionne toutes les bonnes réponses'
                    : '✓ Clique sur Valider'
                  : '☝️ Sélectionne une réponse'
                : isActionQuestion
                ? '→ Glisse droite si compris'
                : isYesNoQuestion
                ? '← Non / Oui →'
                : '👆 Tap pour voir'
              : isMultiChoiceQuestion
              ? '→ Glisse droite pour continuer'
              : isYesNoQuestion 
              ? '→ Glisse pour continuer'
              : ''}
          </span>
        </div>
      </div>

      {/* Swipe indicators */}
      {dragOffset.x !== 0 && (
        <>
          {dragOffset.x > 0 && (
            <div className="absolute top-8 right-8 text-6xl opacity-70 animate-pulse">
              ✅
            </div>
          )}
          {dragOffset.x < 0 && (
            <div className="absolute top-8 left-8 text-6xl opacity-70 animate-pulse">
              ❌
            </div>
          )}
        </>
      )}
    </div>
  );
}
