import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/Progress';
import { Modal } from '../components/Modal';
import { SessionSummary } from '../components/SessionSummary';
import { useQuestions } from '../hooks/useQuestions';
import { shuffleArray, formatTime } from '../utils/srs';
import { storage } from '../services/storage';
import type { QuestionItem, ExamResult } from '../types';

export function ExamPage() {
  const navigate = useNavigate();
  const { data } = useQuestions();

  const [exam, setExam] = useState<QuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, number | number[]>>(new Map());
  const [startTime, setStartTime] = useState(Date.now());
  const [questionTimes, setQuestionTimes] = useState<Map<string, number>>(new Map());
  const [showConfirm, setShowConfirm] = useState(false);
  const [result, setResult] = useState<ExamResult | null>(null);

  useEffect(() => {
    if (!data) return;
    // Filter only MCQ questions for exam mode
    const mcqQuestions = data.items.filter(q => q.type === 'mcq');
    const questions = shuffleArray([...mcqQuestions]).slice(0, 40);
    setExam(questions);
    setStartTime(Date.now());
  }, [data]);

  const currentQuestion = exam[currentIndex];
  const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);

  const handleAnswer = (choiceIndex: number) => {
    const newAnswers = new Map(answers);
    
    if (currentQuestion.type === 'msq') {
      // Multi-select: toggle
      const current = newAnswers.get(currentQuestion.id) as number[] || [];
      if (current.includes(choiceIndex)) {
        newAnswers.set(currentQuestion.id, current.filter(i => i !== choiceIndex));
      } else {
        newAnswers.set(currentQuestion.id, [...current, choiceIndex].sort());
      }
    } else {
      // Single select
      newAnswers.set(currentQuestion.id, choiceIndex);
    }
    
    setAnswers(newAnswers);

    const newTimes = new Map(questionTimes);
    if (!newTimes.has(currentQuestion.id)) {
      newTimes.set(currentQuestion.id, Math.floor((Date.now() - startTime) / 1000));
      setQuestionTimes(newTimes);
    }
  };

  const goNext = () => {
    if (currentIndex < exam.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setShowConfirm(true);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const finishExam = () => {
    const totalTime = Math.floor((Date.now() - startTime) / 1000);
    const questionsResults = exam.map((q) => {
      const userAnswer = answers.get(q.id);
      let isCorrect = false;
      
      if (q.type === 'msq' && q.correctIndices) {
        // MSQ: compare arrays
        const userArr = Array.isArray(userAnswer) ? userAnswer : [];
        isCorrect = userArr.length === q.correctIndices.length &&
                    userArr.every(idx => q.correctIndices!.includes(idx));
      } else if (q.type === 'mcq' && q.correctIndex !== null) {
        // MCQ: simple comparison
        isCorrect = userAnswer === q.correctIndex;
      } else if (q.type === 'action') {
        // ACTION: always correct if answered
        isCorrect = userAnswer !== undefined;
      }
      
      const timeSpent = questionTimes.get(q.id) || 0;
      return {
        questionId: q.id,
        userAnswer: userAnswer ?? null,
        isCorrect,
        timeSpent
      };
    });

    const correctCount = questionsResults.filter(r => r.isCorrect).length;
    const score = Math.round((correctCount / exam.length) * 100);
    const passed = correctCount >= 35; // 35/40 minimum

    const examResult: ExamResult = {
      sessionId: `exam-${Date.now()}`,
      date: new Date().toISOString(),
      questions: questionsResults,
      score,
      totalTime,
      passed
    };

    storage.addExamResult(examResult);
    storage.addHistory({
      id: examResult.sessionId,
      date: examResult.date,
      type: 'exam',
      questionsCount: exam.length,
      correctCount,
      timeSpent: totalTime,
      score
    });

    setResult(examResult);
  };

  if (!data || exam.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">📝</div>
          <p className="text-gray-600 dark:text-gray-400">Préparation...</p>
        </div>
      </div>
    );
  }

  if (result) {
    const sessionResults = result.questions.map(q => {
      const question = exam.find(ex => ex.id === q.questionId)!;
      return {
        questionId: q.questionId,
        question: question,
        wasCorrect: q.isCorrect,
        userAnswer: q.userAnswer || undefined
      };
    });

    return (
      <SessionSummary
        results={sessionResults}
        sessionType="exam"
        timeSpent={result.totalTime}
        onClose={() => navigate('/')}
        onReviewMistakes={() => {
          // Reset exam with only incorrect questions
          const mistakes = sessionResults.filter(r => !r.wasCorrect).map(r => r.question);
          if (mistakes.length > 0) {
            setExam(mistakes);
            setCurrentIndex(0);
            setAnswers(new Map());
            setQuestionTimes(new Map());
            setResult(null);
            setStartTime(Date.now());
          }
        }}
      />
    );
  }

  const answeredCount = answers.size;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="sticky top-16 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Question {currentIndex + 1} / {exam.length}
            </span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              ⏱️ {formatTime(elapsedSeconds)}
            </span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {answeredCount}/{exam.length} répondu(s)
            </span>
          </div>
          <ProgressBar value={currentIndex + 1} max={exam.length} />
        </div>
      </div>

      {/* Question */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Card className="p-8">
          <div className="mb-6">
            <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
              {currentQuestion.themeLabel}
            </span>
          </div>

          <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-8">
            {currentQuestion.question}
          </h2>

          {(currentQuestion.type === 'mcq' || currentQuestion.type === 'msq') && currentQuestion.choices && (
            <div className="space-y-3">
              {currentQuestion.type === 'msq' && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  ℹ️ Plusieurs réponses possibles
                </p>
              )}
              {currentQuestion.choices.map((choice, idx) => {
                const userAnswer = answers.get(currentQuestion.id);
                const isSelected = currentQuestion.type === 'msq'
                  ? Array.isArray(userAnswer) && userAnswer.includes(idx)
                  : userAnswer === idx;
                  
                return (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    className={`w-full p-4 text-left rounded-button border-2 transition-all ${
                      isSelected
                        ? 'border-primary-600 dark:border-primary-400 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600'
                    }`}
                  >
                    <span className="font-medium mr-3">
                      {currentQuestion.type === 'msq' ? (isSelected ? '☑' : '☐') : `${String.fromCharCode(65 + idx)}.`}
                    </span>
                    <span className="text-gray-900 dark:text-white">{choice}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* ACTION type in exam */}
          {currentQuestion.type === 'action' && currentQuestion.viVe?.steps && (
            <div className="p-6 bg-gray-50 dark:bg-gray-700/50 rounded-card">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Procédure :
              </p>
              <ol className="space-y-2 text-sm text-gray-700 dark:text-gray-300 mb-4">
                {currentQuestion.viVe.steps.map((step, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-medium">{idx + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <button
                onClick={() => handleAnswer(1)}
                className={`w-full p-4 rounded-button border-2 transition-all ${
                  answers.has(currentQuestion.id)
                    ? 'border-success-600 bg-success-50 dark:bg-success-900/20'
                    : 'border-gray-300 hover:border-success-400'
                }`}
              >
                ✓ J'ai compris la procédure
              </button>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="flex-1"
            >
              ← Précédent
            </Button>
            <Button
              onClick={goNext}
              className="flex-1"
            >
              {currentIndex === exam.length - 1 ? 'Terminer ✓' : 'Suivant →'}
            </Button>
          </div>
        </Card>
      </div>

      {/* Confirm Modal */}
      <Modal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Terminer l'examen ?"
      >
        <p className="text-gray-700 dark:text-gray-300 mb-6">
          Tu as répondu à {answeredCount} question(s) sur {exam.length}.
          {answeredCount < exam.length && ' Des questions restent sans réponse.'}
        </p>
        <div className="flex gap-4">
          <Button variant="outline" onClick={() => setShowConfirm(false)} className="flex-1">
            Continuer
          </Button>
          <Button onClick={finishExam} className="flex-1">
            Terminer
          </Button>
        </div>
      </Modal>
    </div>
  );
}
