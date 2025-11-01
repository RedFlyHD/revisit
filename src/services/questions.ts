import type { QuestionsData } from '../types';

class QuestionsService {
  private data: QuestionsData | null = null;
  private loading = false;
  private error: Error | null = null;

  async loadQuestions(): Promise<QuestionsData> {
    if (this.data) return this.data;
    if (this.loading) {
      // Wait for ongoing load
      return new Promise((resolve, reject) => {
        const check = setInterval(() => {
          if (!this.loading) {
            clearInterval(check);
            if (this.data) resolve(this.data);
            else reject(this.error || new Error('Failed to load'));
          }
        }, 100);
      });
    }

    this.loading = true;
    this.error = null;

    try {
      // In dev: /data/questions.json, in prod: /revisit/data/questions.json
      const baseUrl = import.meta.env.BASE_URL || '/revisit/';
      const response = await fetch(`${baseUrl}data/questions.json`, {
        headers: {
          'Accept': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data: QuestionsData = await response.json();
      
      // Validate structure
      if (!data.meta || !data.themes || !data.items) {
        throw new Error('Invalid data structure');
      }

      this.data = data;
      return data;
    } catch (err) {
      this.error = err instanceof Error ? err : new Error('Unknown error');
      throw this.error;
    } finally {
      this.loading = false;
    }
  }

  getData(): QuestionsData | null {
    return this.data;
  }

  getError(): Error | null {
    return this.error;
  }

  isLoading(): boolean {
    return this.loading;
  }

  clearCache(): void {
    this.data = null;
    this.error = null;
  }
}

export const questionsService = new QuestionsService();
