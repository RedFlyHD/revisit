import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SwipeableCard } from '../components/SwipeableCard';
import { Button } from '../components/Button';
import { ProgressBar } from '../components/Progress';
import { SessionSummary } from '../components/SessionSummary';
import { useToast } from '../components/Toast';
import { useQuestions } from '../hooks/useQuestions';
import { useProgress, useStats } from '../hooks/useStorage';
import { calculateNextReview, shuffleArray, vibrate } from '../utils/srs';
import { storage } from '../services/storage';
import type { QuestionItem } from '../types';

export function PracticePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const themeFilter = searchParams.get('theme');
  
  const { data } = useQuestions();
  const { progress, updateProgress } = useProgress();
  const { stats, updateStats, addXP } = useStats();
  const { showToast, ToastContainer } = useToast();

  const [deck, setDeck] = useState<QuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState<number[]>([]);
  const [shuffledQuestions, setShuffledQuestions] = useState<Map<string, { choices: string[], mapping: number[] }>>(new Map());
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [sessionResults, setSessionResults] = useState<Array<{ questionId: string; question: QuestionItem; wasCorrect: boolean; userAnswer?: number | number[] }>>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [sessionStartTime] = useState(Date.now());

  // Reset state when question changes
  useEffect(() => {
    setShowAnswer(false);
    setSelectedChoices([]);
    setWasCorrect(null);
  }, [currentIndex]);

  useEffect(() => {
    if (!data) return;

    let questions = [...data.items];
    if (themeFilter) {
      questions = questions.filter(q => q.theme === themeFilter);
    }

    // Prioritize due questions
    questions.sort((a, b) => {
      const aDue = progress.get(a.id)?.due || new Date().toISOString();
      const bDue = progress.get(b.id)?.due || new Date().toISOString();
      return new Date(aDue).getTime() - new Date(bDue).getTime();
    });

    const shuffled = shuffleArray(questions.slice(0, 20));
    
    // Shuffle choices for MCQ/MSQ questions
    const choicesMap = new Map<string, { choices: string[], mapping: number[] }>();
    shuffled.forEach(q => {
      if ((q.type === 'mcq' || q.type === 'msq') && q.choices && q.choices.length > 0) {
        const indices = q.choices.map((_, idx) => idx);
        const shuffledIndices = shuffleArray([...indices]);
        const shuffledChoices = shuffledIndices.map(i => q.choices![i]);
        choicesMap.set(q.id, { choices: shuffledChoices, mapping: shuffledIndices });
      }
    });
    
    setShuffledQuestions(choicesMap);
    setDeck(shuffled);
  }, [data, themeFilter, progress]);

  const handleAnswer = (correct: boolean) => {
    const question = deck[currentIndex];
    if (!question) return;

    const userProgress = progress.get(question.id) || {
      questionId: question.id,
      state: 'new' as const,
      lastSeen: new Date().toISOString(),
      due: new Date().toISOString(),
      streak: 0,
      correct: 0,
      incorrect: 0,
      isFavorite: false
    };

    const newStreak = correct ? userProgress.streak + 1 : 0;
    const { newState, dueDate } = calculateNextReview(userProgress.state, correct, userProgress.streak);

    updateProgress(question.id, {
      state: newState,
      lastSeen: new Date().toISOString(),
      due: dueDate.toISOString(),
      streak: newStreak,
      correct: correct ? userProgress.correct + 1 : userProgress.correct,
      incorrect: !correct ? userProgress.incorrect + 1 : userProgress.incorrect
    });

    // Store result for summary
    setSessionResults(prev => [...prev, {
      questionId: question.id,
      question: question,
      wasCorrect: correct,
      userAnswer: selectedChoices.length > 0 ? (selectedChoices.length === 1 ? selectedChoices[0] : selectedChoices) : undefined
    }]);

    // Update stats
    const newStats = {
      totalAnswered: stats.totalAnswered + 1,
      totalCorrect: correct ? stats.totalCorrect + 1 : stats.totalCorrect,
      totalIncorrect: !correct ? stats.totalIncorrect + 1 : stats.totalIncorrect,
      lastActivityDate: new Date().toISOString(),
      byTheme: {
        ...stats.byTheme,
        [question.theme]: {
          answered: (stats.byTheme[question.theme]?.answered || 0) + 1,
          correct: correct ? (stats.byTheme[question.theme]?.correct || 0) + 1 : (stats.byTheme[question.theme]?.correct || 0),
          mastery: 0
        }
      }
    };

    // Calculate mastery
    const themeStats = newStats.byTheme[question.theme];
    if (themeStats) {
      themeStats.mastery = Math.round((themeStats.correct / themeStats.answered) * 100);
    }

    updateStats(newStats);

    // XP and combo
    const newCombo = correct ? combo + 1 : 0;
    setCombo(newCombo);

    let xpGain = correct ? 10 : 2;
    if (newCombo >= 3) xpGain += 10;
    if (newCombo >= 5) xpGain += 20;
    if (newCombo >= 10) xpGain += 30;

    addXP(xpGain);

    // Feedback
    if (correct) {
      showToast('✅ Correct !', 'success');
      if (newCombo >= 3) {
        showToast(`🔥 Combo x${newCombo}`, 'success');
      }
      vibrate(50);
    } else {
      showToast('❌ À revoir', 'error');
      vibrate([50, 100, 50]);
    }

    // Session tracking
    setSessionCount(sessionCount + 1);
    if (correct) setSessionCorrect(sessionCorrect + 1);

    // Save session history
    if (sessionCount + 1 >= 10) {
      storage.addHistory({
        id: `practice-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'practice',
        themeId: themeFilter || undefined,
        questionsCount: sessionCount + 1,
        correctCount: correct ? sessionCorrect + 1 : sessionCorrect,
        timeSpent: 0,
        score: Math.round(((correct ? sessionCorrect + 1 : sessionCorrect) / (sessionCount + 1)) * 100)
      });
    }

    // Next question
    setShowAnswer(false);
    setSelectedChoices([]);
    if (currentIndex < deck.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Show summary at the end
      setShowSummary(true);
    }
  };

  const handleChoiceSelect = (choiceIndex: number) => {
    const question = deck[currentIndex];
    if (question.type === 'msq') {
      // Multi-select: toggle choice
      setSelectedChoices(prev => 
        prev.includes(choiceIndex)
          ? prev.filter(i => i !== choiceIndex)
          : [...prev, choiceIndex]
      );
    } else {
      // Single select: replace choice
      setSelectedChoices([choiceIndex]);
    }
  };

  const handleValidateChoices = () => {
    const question = deck[currentIndex];
    let correct = false;

    const shuffleInfo = shuffledQuestions.get(question.id);
    
    if (question.type === 'mcq' && question.correctIndex !== undefined && shuffleInfo) {
      // Map selected index back to original index
      const originalSelectedIndex = shuffleInfo.mapping[selectedChoices[0]];
      correct = selectedChoices.length === 1 && originalSelectedIndex === question.correctIndex;
    } else if (question.type === 'msq' && question.correctIndices && shuffleInfo) {
      // Map selected indices back to original indices
      const originalSelectedIndices = selectedChoices.map(idx => shuffleInfo.mapping[idx]).sort((a, b) => a - b);
      const sortedCorrect = [...question.correctIndices].sort((a, b) => a - b);
      correct = originalSelectedIndices.length === sortedCorrect.length && 
                originalSelectedIndices.every((val, idx) => val === sortedCorrect[idx]);
    }

    // Store if answer was correct and show explanation
    setWasCorrect(correct);
    setShowAnswer(true);
  };

  if (!data || deck.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Button onClick={() => navigate('/')}>Retour</Button>
      </div>
    );
  }

  const currentQuestion = deck[currentIndex];

  // Show summary modal
  if (showSummary) {
    const timeSpent = Math.floor((Date.now() - sessionStartTime) / 1000);
    return (
      <>
        <ToastContainer />
        <SessionSummary
          results={sessionResults}
          sessionType="practice"
          timeSpent={timeSpent}
          onClose={() => navigate('/')}
          onReviewMistakes={() => {
            // Reset to review only incorrect questions
            const mistakes = sessionResults.filter(r => !r.wasCorrect);
            if (mistakes.length > 0) {
              setDeck(mistakes.map(m => m.question));
              setCurrentIndex(0);
              setSessionResults([]);
              setShowSummary(false);
            }
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-32">
      <ToastContainer />
      
      {/* Header */}
      <div className="sticky top-16 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {currentIndex + 1} / {deck.length}
            </span>
            {combo >= 3 && (
              <span className="text-sm font-bold text-success-600 dark:text-success-400">
                🔥 Combo x{combo}
              </span>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
            >
              Quitter
            </Button>
          </div>
          <ProgressBar value={currentIndex + 1} max={deck.length} />
        </div>
      </div>

      {/* Card */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <SwipeableCard
          question={currentQuestion}
          onSwipeLeft={() => {
            // For Yes/No questions: Left = Non (index 1)
            const isYesNo = currentQuestion.type === 'mcq' && currentQuestion.choices?.length === 2;
            if (isYesNo) {
              const correct = currentQuestion.correctIndex === 1; // Non is index 1
              handleAnswer(correct);
            } else {
              handleAnswer(false);
            }
          }}
          onSwipeRight={() => {
            // For Yes/No questions: Right = Oui (index 0)
            const isYesNo = currentQuestion.type === 'mcq' && currentQuestion.choices?.length === 2;
            if (isYesNo && !showAnswer) {
              const correct = currentQuestion.correctIndex === 0; // Oui is index 0
              handleAnswer(correct);
            } else {
              handleAnswer(wasCorrect !== null ? wasCorrect : true);
            }
          }}
          onTap={() => setShowAnswer(!showAnswer)}
          showAnswer={showAnswer}
          selectedChoices={selectedChoices}
          onChoiceSelect={handleChoiceSelect}
          onValidateChoices={handleValidateChoices}
          onShowHint={() => setShowAnswer(true)}
          shuffledChoices={shuffledQuestions.get(currentQuestion.id)?.choices}
          wasCorrect={wasCorrect}
        />
      </div>
    </div>
  );
}
