import { Button } from './Button';
import { Card } from './Card';
import { useProgress } from '../hooks/useStorage';
import type { QuestionItem } from '../types';

interface SessionResult {
  questionId: string;
  question: QuestionItem;
  wasCorrect: boolean;
  userAnswer?: number | number[];
}

interface SessionSummaryProps {
  results: SessionResult[];
  sessionType: 'practice' | 'exam';
  timeSpent: number;
  onClose: () => void;
  onReviewMistakes?: () => void;
}

export function SessionSummary({ 
  results, 
  sessionType, 
  timeSpent, 
  onClose,
  onReviewMistakes 
}: SessionSummaryProps) {
  const { progress } = useProgress();
  const totalQuestions = results.length;
  const correctCount = results.filter(r => r.wasCorrect).length;
  const incorrectCount = totalQuestions - correctCount;
  const successRate = Math.round((correctCount / totalQuestions) * 100);
  
  const mistakesByTheme: Record<string, { count: number; label: string }> = {};
  results.forEach(r => {
    if (!r.wasCorrect) {
      if (!mistakesByTheme[r.question.theme]) {
        mistakesByTheme[r.question.theme] = {
          count: 0,
          label: r.question.themeLabel
        };
      }
      mistakesByTheme[r.question.theme].count++;
    }
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getPerformanceMessage = () => {
    if (successRate >= 90) return { emoji: '🏆', text: 'Excellent !', color: 'text-success-600 dark:text-success-400' };
    if (successRate >= 75) return { emoji: '🎉', text: 'Très bien !', color: 'text-success-600 dark:text-success-400' };
    if (successRate >= 60) return { emoji: '👍', text: 'Bien joué !', color: 'text-primary-600 dark:text-primary-400' };
    if (successRate >= 50) return { emoji: '💪', text: 'Continue !', color: 'text-warning-600 dark:text-warning-400' };
    return { emoji: '📚', text: 'À retravailler', color: 'text-error-600 dark:text-error-400' };
  };

  const performance = getPerformanceMessage();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <Card className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-6xl mb-4 animate-bounce">{performance.emoji}</div>
            <h2 className={`text-3xl font-display font-bold mb-2 ${performance.color}`}>
              {performance.text}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {sessionType === 'exam' ? 'Examen' : 'Entraînement'} terminé
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-button text-center">
              <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                {successRate}%
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Réussite</div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-button text-center">
              <div className="text-3xl font-bold text-success-600 dark:text-success-400">
                {correctCount}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Correctes</div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-button text-center">
              <div className="text-3xl font-bold text-error-600 dark:text-error-400">
                {incorrectCount}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Incorrectes</div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-button text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatTime(timeSpent)}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Temps</div>
            </div>
          </div>

          {/* Mistakes by Theme */}
          {incorrectCount > 0 && (
            <div className="mb-8 p-6 bg-error-50 dark:bg-error-900/20 rounded-card border-2 border-error-200 dark:border-error-800">
              <h3 className="font-display font-semibold mb-4 text-error-900 dark:text-error-200 flex items-center gap-2">
                <span>❌</span>
                <span>Erreurs par thème</span>
              </h3>
              <div className="space-y-3">
                {Object.entries(mistakesByTheme)
                  .sort((a, b) => b[1].count - a[1].count)
                  .map(([themeId, theme]) => (
                    <div key={themeId} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-button">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {theme.label}
                      </span>
                      <span className="px-3 py-1 bg-error-100 dark:bg-error-900/50 text-error-700 dark:text-error-400 rounded-full text-sm font-bold">
                        {theme.count} {theme.count === 1 ? 'erreur' : 'erreurs'}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Incorrect Questions Detail */}
          {incorrectCount > 0 && (
            <div className="mb-8">
              <h3 className="font-display font-semibold mb-4 text-gray-900 dark:text-white">
                📝 Questions à revoir ({incorrectCount})
              </h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {results
                  .filter(r => !r.wasCorrect)
                  .map((result, idx) => (
                    <div key={result.questionId} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-button">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-error-100 dark:bg-error-900/30 text-error-600 dark:text-error-400 flex items-center justify-center text-xs font-bold">
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                            {result.question.question}
                          </p>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {result.question.themeLabel}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Mastery Progress */}
          <div className="mb-8 p-6 bg-primary-50 dark:bg-primary-900/20 rounded-card border-2 border-primary-200 dark:border-primary-800">
            <h3 className="font-display font-semibold mb-3 text-primary-900 dark:text-primary-200 flex items-center gap-2">
              <span>📊</span>
              <span>Progression vers la maîtrise</span>
            </h3>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
              Pour qu'une question soit considérée comme <strong>maîtrisée</strong>, tu dois répondre correctement <strong>5 fois de suite</strong>.
            </p>
            <div className="space-y-2">
              {results
                .filter(r => r.wasCorrect)
                .slice(0, 5)
                .map(result => {
                  const userProgress = progress.get(result.questionId);
                  const streak = userProgress?.streak || 0;
                  return (
                    <div key={result.questionId} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-button">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {result.question.question}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 rounded-full ${
                                i < streak
                                  ? 'bg-success-500'
                                  : 'bg-gray-300 dark:bg-gray-600'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                          {streak}/5
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            {incorrectCount > 0 && onReviewMistakes && (
              <Button
                onClick={onReviewMistakes}
                variant="outline"
                className="flex-1 flex items-center justify-center gap-2"
              >
                <span>🔄</span>
                <span>Revoir les erreurs</span>
              </Button>
            )}
            <Button
              onClick={onClose}
              className="flex-1"
            >
              Terminer
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
