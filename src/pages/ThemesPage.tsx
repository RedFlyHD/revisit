import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { ProgressBar } from '../components/Progress';
import { useQuestions } from '../hooks/useQuestions';
import { useProgress } from '../hooks/useStorage';

export function ThemesPage() {
  const navigate = useNavigate();
  const { data } = useQuestions();
  const { progress } = useProgress();

  if (!data) return null;

  const themeStats = data.themes.map(theme => {
    const questions = data.items.filter(q => q.theme === theme.id);
    let answered = 0;
    let correctCount = 0;
    let totalAnswers = 0;

    questions.forEach(q => {
      const p = progress.get(q.id);
      if (p && (p.correct > 0 || p.incorrect > 0)) {
        answered++;
        correctCount += p.correct;
        totalAnswers += p.correct + p.incorrect;
      }
    });

    const mastery = totalAnswers > 0 ? Math.round((correctCount / totalAnswers) * 100) : 0;
    const needsReview = questions.filter(q => {
      const p = progress.get(q.id);
      return p && p.state !== 'mastered';
    }).length;

    return {
      ...theme,
      total: questions.length,
      answered,
      mastery,
      needsReview
    };
  });

  // Theme icons
  const themeIcons: Record<string, string> = {
    'conduite-et-environnement': '🌍',
    'premiers-secours': '🚑',
    'signalisation-et-eclairage': '🚦',
    'verifications-exterieures': '🔧'
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-2">
            Thèmes
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Choisis un thème pour commencer
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {themeStats.map(theme => (
            <Card
              key={theme.id}
              hover
              onClick={() => navigate(`/practice?theme=${theme.id}`)}
              className="p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{themeIcons[theme.id] || '📖'}</span>
                  <div>
                    <h3 className="font-display font-semibold text-lg text-gray-900 dark:text-white">
                      {theme.label}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {theme.total} questions
                    </p>
                  </div>
                </div>
                {theme.needsReview > 0 && (
                  <Chip variant="warning" size="sm">
                    {theme.needsReview} à revoir
                  </Chip>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Progression</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {theme.answered}/{theme.total}
                  </span>
                </div>
                <ProgressBar value={theme.answered} max={theme.total} />

                <div className="flex items-center justify-between text-sm pt-2">
                  <span className="text-gray-600 dark:text-gray-400">Maîtrise</span>
                  <span className="font-bold text-primary-600 dark:text-primary-400">
                    {theme.mastery}%
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
