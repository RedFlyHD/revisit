import { useState } from 'react';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { ProgressRing } from '../components/Progress';
import { StreakHeatmap } from '../components/StreakHeatmap';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { useQuestions } from '../hooks/useQuestions';
import { useStats, useProgress } from '../hooks/useStorage';
import { storage } from '../services/storage';

export function StatsPage() {
  const { data } = useQuestions();
  const { stats } = useStats();
  const { progress } = useProgress();
  const [showResetModal, setShowResetModal] = useState(false);

  if (!data) return null;

  const history = storage.getHistory();
  const badges = storage.getBadges();
  const unlocked = badges.filter(b => b.unlockedAt);

  const masteryPercent = stats.totalAnswered > 0 
    ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
    : 0;

  // Heatmap data
  const heatmapData = history.map(h => ({
    date: h.date.split('T')[0],
    count: h.questionsCount
  }));

  // Due today
  const now = new Date();
  let dueToday = 0;
  progress.forEach(p => {
    if (!p.due || new Date(p.due) <= now) {
      dueToday++;
    }
  });

  const handleReset = () => {
    storage.resetAll();
    setShowResetModal(false);
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">
            Statistiques
          </h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowResetModal(true)}
            className="text-error-600 hover:text-error-700 dark:text-error-400 dark:hover:text-error-300"
          >
            🗑️ Réinitialiser
          </Button>
        </div>

        {/* Main Stats */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <Card className="p-6 text-center">
            <ProgressRing value={masteryPercent} max={100} size={100}>
              <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                {masteryPercent}%
              </div>
            </ProgressRing>
            <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">
              Maîtrise globale
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="text-5xl font-display font-bold text-success-600 dark:text-success-400 mb-2">
              {stats.streak}
            </div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Jours consécutifs
            </p>
            <span className="text-2xl">🔥</span>
          </Card>

          <Card className="p-6 text-center">
            <div className="text-5xl font-display font-bold text-gray-900 dark:text-white mb-2">
              {stats.level}
            </div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Niveau
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {stats.xp} XP
            </p>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="grid sm:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.totalAnswered}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Réponses totales
            </div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-success-600 dark:text-success-400">
              {stats.totalCorrect}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Correctes
            </div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-error-600 dark:text-error-400">
              {stats.totalIncorrect}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Incorrectes
            </div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {dueToday}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              À revoir aujourd'hui
            </div>
          </Card>
        </div>

        {/* By Theme */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white mb-4">
            Par thème
          </h2>
          <div className="space-y-4">
            {data.themes.map(theme => {
              const themeStats = stats.byTheme[theme.id];
              const mastery = themeStats?.mastery || 0;
              const answered = themeStats?.answered || 0;
              const total = data.items.filter(q => q.theme === theme.id).length;

              return (
                <div key={theme.id} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {theme.label}
                      </span>
                      <Chip
                        variant={mastery >= 80 ? 'success' : mastery >= 50 ? 'warning' : 'default'}
                        size="sm"
                      >
                        {mastery}%
                      </Chip>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {answered}/{total} questions
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Streak Heatmap */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white mb-4">
            Activité
          </h2>
          <StreakHeatmap data={heatmapData} />
        </Card>

        {/* Badges */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white mb-4">
            Badges ({unlocked.length}/{badges.length})
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {badges.map(badge => (
              <div
                key={badge.id}
                className={`p-4 rounded-button border-2 ${
                  badge.unlockedAt
                    ? 'border-success-200 dark:border-success-800 bg-success-50 dark:bg-success-900/20'
                    : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-50'
                }`}
              >
                <div className="text-4xl mb-2">{badge.icon}</div>
                <h3 className="font-display font-semibold text-sm text-gray-900 dark:text-white mb-1">
                  {badge.title}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {badge.description}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent History */}
        {history.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white mb-4">
              Historique récent
            </h2>
            <div className="space-y-3">
              {history.slice(0, 10).map(session => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-button"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {session.type === 'exam' ? '📝' : '🎯'}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {session.type === 'exam' ? 'Examen' : 'Entraînement'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(session.date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary-600 dark:text-primary-400">
                      {session.score}%
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {session.correctCount}/{session.questionsCount}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Reset Modal */}
        <Modal
          isOpen={showResetModal}
          onClose={() => setShowResetModal(false)}
          title="⚠️ Réinitialiser toutes les données"
        >
          <div className="space-y-4">
            <p className="text-gray-700 dark:text-gray-300">
              Es-tu sûr(e) de vouloir réinitialiser toutes tes données ? Cette action est irréversible.
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Cela supprimera :
            </p>
            <ul className="text-sm text-gray-600 dark:text-gray-400 list-disc list-inside space-y-1">
              <li>Ta progression sur toutes les questions</li>
              <li>Tes statistiques et ton niveau</li>
              <li>Ton historique de sessions</li>
              <li>Tes badges débloqués</li>
              <li>Tes résultats d'examens</li>
            </ul>
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowResetModal(false)}
                className="flex-1"
              >
                Annuler
              </Button>
              <Button
                onClick={handleReset}
                className="flex-1 bg-error-600 hover:bg-error-700 dark:bg-error-600 dark:hover:bg-error-700"
              >
                Réinitialiser
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
