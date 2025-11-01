import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useQuestions } from '../hooks/useQuestions';
import { useStats } from '../hooks/useStorage';

export function HomePage() {
  const navigate = useNavigate();
  const { data, loading, error } = useQuestions();
  const { stats } = useStats();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🚗</div>
          <p className="text-gray-600 dark:text-gray-400">Chargement...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="p-8 max-w-md text-center">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-2xl font-display font-bold mb-2 text-gray-900 dark:text-white">
            Erreur de chargement
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {error.message}
          </p>
          <Button onClick={() => window.location.reload()}>
            Recharger
          </Button>
        </Card>
      </div>
    );
  }

  const masteryPercent = stats.totalAnswered > 0 
    ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-5xl sm:text-6xl font-display font-bold text-gray-900 dark:text-white mb-4">
            Révise ton Permis 🚗
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-2">
            Simple, efficace et gratuit
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {data?.meta.count} questions · Révision espacée · Sans pub
          </p>
        </div>

        {/* Stats Cards */}
        {stats.totalAnswered > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            <Card className="p-4 text-center">
              <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                {masteryPercent}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Maîtrise
              </div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-3xl font-bold text-success-600 dark:text-success-400">
                {stats.streak}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Jour(s) 🔥
              </div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats.level}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Niveau
              </div>
            </Card>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-4">
          <Button
            onClick={() => navigate('/practice')}
            size="lg"
            className="w-full justify-center text-center py-6"
          >
            <span className="text-2xl mr-3">🎯</span>
            <span className="text-lg">Entraînement</span>
          </Button>

          <Button
            onClick={() => navigate('/themes')}
            variant="outline"
            size="lg"
            className="w-full justify-center text-center py-6"
          >
            <span className="text-2xl mr-3">📚</span>
            <span className="text-lg">Par thème</span>
          </Button>

          <Button
            onClick={() => navigate('/exam')}
            variant="outline"
            size="lg"
            className="w-full justify-center text-center py-6"
          >
            <span className="text-2xl mr-3">📝</span>
            <span className="text-lg">Mode Examen</span>
          </Button>
        </div>

        {/* Features */}
        <div className="mt-12 grid sm:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-4xl mb-2">🎮</div>
            <h3 className="font-display font-semibold text-gray-900 dark:text-white mb-1">
              Ludique
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Swipe & tap
            </p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-2">🧠</div>
            <h3 className="font-display font-semibold text-gray-900 dark:text-white mb-1">
              Intelligent
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Révision espacée (SRS)
            </p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-2">📊</div>
            <h3 className="font-display font-semibold text-gray-900 dark:text-white mb-1">
              Détaillé
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Stats & progression
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
