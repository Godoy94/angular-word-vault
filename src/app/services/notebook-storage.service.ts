import { Injectable, computed, signal } from '@angular/core';
import { MasteryStatus, SavedWord, WordEntry } from '../models/dictionary.models';

const NOTEBOOK_KEY = 'word-vault:notebook';
const RECENT_KEY = 'word-vault:recent';
const MAX_RECENT = 10;

@Injectable({ providedIn: 'root' })
export class NotebookStorageService {
  private readonly wordsState = signal<SavedWord[]>(this.readArray<SavedWord>(NOTEBOOK_KEY));
  private readonly recentState = signal<string[]>(this.readArray<string>(RECENT_KEY));

  readonly savedWords = this.wordsState.asReadonly();
  readonly recentSearches = this.recentState.asReadonly();

  readonly totalSaved = computed(() => this.wordsState().length);
  readonly masteredCount = computed(
    () => this.wordsState().filter((w) => w.status === 'mastered').length,
  );
  readonly reviewCount = computed(
    () => this.wordsState().filter((w) => w.status === 'review').length,
  );

  isSaved(word: string): boolean {
    const target = word.trim().toLowerCase();
    return this.wordsState().some((w) => w.word.toLowerCase() === target);
  }

  toggleSave(entry: WordEntry): boolean {
    const target = entry.word.toLowerCase();
    const exists = this.isSaved(target);
    const updated = exists
      ? this.wordsState().filter((w) => w.word.toLowerCase() !== target)
      : [this.toSavedWord(entry), ...this.wordsState()];
    this.wordsState.set(updated);
    this.writeArray(NOTEBOOK_KEY, updated);
    return !exists;
  }

  removeWord(word: string): void {
    const target = word.toLowerCase();
    const updated = this.wordsState().filter((w) => w.word.toLowerCase() !== target);
    this.wordsState.set(updated);
    this.writeArray(NOTEBOOK_KEY, updated);
  }

  setWordStatus(word: string, status: MasteryStatus): void {
    const target = word.toLowerCase();
    const updated = this.wordsState().map((item) =>
      item.word.toLowerCase() === target
        ? { ...item, status, reviews: item.reviews + 1 }
        : item,
    );
    this.wordsState.set(updated);
    this.writeArray(NOTEBOOK_KEY, updated);
  }

  clearNotebook(): void {
    this.wordsState.set([]);
    this.writeArray(NOTEBOOK_KEY, []);
  }

  recordRecent(word: string): void {
    const cleaned = word.trim().toLowerCase();
    if (!cleaned) return;
    const without = this.recentState().filter((item) => item.toLowerCase() !== cleaned);
    const updated = [cleaned, ...without].slice(0, MAX_RECENT);
    this.recentState.set(updated);
    this.writeArray(RECENT_KEY, updated);
  }

  clearRecent(): void {
    this.recentState.set([]);
    this.writeArray(RECENT_KEY, []);
  }

  private toSavedWord(entry: WordEntry): SavedWord {
    const firstMeaning = entry.meanings[0];
    const firstDef = firstMeaning?.definitions[0];
    return {
      word: entry.word,
      phonetic: entry.phonetic,
      audioUrl: entry.audioUrl,
      partOfSpeechPt: firstMeaning?.partOfSpeechPt ?? 'Termo',
      primaryDefinition: firstDef?.definition ?? 'Sem definição cadastrada.',
      example: firstDef?.example ?? null,
      status: 'review',
      reviews: 0,
      savedAt: new Date().toISOString(),
    };
  }

  private readArray<T>(key: string): T[] {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  private writeArray<T>(key: string, items: T[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      // Ignora indisponibilidade de localStorage
    }
  }
}
