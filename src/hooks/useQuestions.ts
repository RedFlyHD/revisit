import { useState, useEffect } from 'react';
import type { QuestionsData, QuestionItem } from '../types';
import { questionsService } from '../services/questions';

export function useQuestions() {
  const [data, setData] = useState<QuestionsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await questionsService.loadQuestions();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return { data, loading, error, reload: load };
}

export function useFilteredQuestions(
  themeId?: string,
  difficulty?: string,
  onlyDue?: boolean
) {
  const { data } = useQuestions();
  const [filtered, setFiltered] = useState<QuestionItem[]>([]);

  useEffect(() => {
    if (!data) return;
    
    let items = [...data.items];
    
    if (themeId) {
      items = items.filter(q => q.theme === themeId);
    }
    
    if (difficulty) {
      items = items.filter(q => q.difficulty === difficulty);
    }
    
    if (onlyDue) {
      const now = new Date();
      items = items.filter(q => {
        if (!q.srs.due) return true;
        return new Date(q.srs.due) <= now;
      });
    }
    
    setFiltered(items);
  }, [data, themeId, difficulty, onlyDue]);

  return filtered;
}
