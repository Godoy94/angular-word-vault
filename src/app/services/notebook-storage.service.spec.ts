import { TestBed } from '@angular/core/testing';
import { WordEntry } from '../models/dictionary.models';
import { NotebookStorageService } from './notebook-storage.service';

const makeEntry = (word: string): WordEntry => ({
  word,
  phonetic: `/${word}/`,
  audioUrl: null,
  meanings: [
    {
      partOfSpeech: 'noun',
      partOfSpeechPt: 'Substantivo',
      definitions: [{ definition: `Definição de ${word}`, example: `Exemplo com ${word}.` }],
      synonyms: [],
      antonyms: [],
    },
  ],
  sourceUrl: null,
});

describe('NotebookStorageService', () => {
  let service: NotebookStorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotebookStorageService);
  });

  it('deve iniciar com caderno e buscas recentes vazios', () => {
    expect(service.totalSaved()).toBe(0);
    expect(service.masteredCount()).toBe(0);
    expect(service.reviewCount()).toBe(0);
    expect(service.recentSearches()).toEqual([]);
  });

  it('deve salvar e remover palavra no caderno de forma case-insensitive', () => {
    const entry = makeEntry('Resilience');
    expect(service.toggleSave(entry)).toBe(true);
    expect(service.isSaved('resilience')).toBe(true);
    expect(service.totalSaved()).toBe(1);
    expect(service.reviewCount()).toBe(1);

    expect(service.toggleSave(entry)).toBe(false);
    expect(service.isSaved('resilience')).toBe(false);
    expect(service.totalSaved()).toBe(0);
  });

  it('deve atualizar status de domínio e incrementar contador de revisões', () => {
    service.toggleSave(makeEntry('serendipity'));
    service.setWordStatus('serendipity', 'mastered');
    expect(service.masteredCount()).toBe(1);
    expect(service.reviewCount()).toBe(0);
    expect(service.savedWords()[0].reviews).toBe(1);
  });

  it('deve remover palavra individual e limpar caderno', () => {
    service.toggleSave(makeEntry('async'));
    service.toggleSave(makeEntry('pragmatic'));
    service.removeWord('async');
    expect(service.savedWords().map((w) => w.word)).toEqual(['pragmatic']);

    service.clearNotebook();
    expect(service.totalSaved()).toBe(0);
  });

  it('deve deduplicar buscas recentes e limitar a 10 itens', () => {
    for (let i = 1; i <= 12; i++) {
      service.recordRecent(`word${i}`);
    }
    service.recordRecent('word5');
    expect(service.recentSearches().length).toBe(10);
    expect(service.recentSearches()[0]).toBe('word5');

    service.clearRecent();
    expect(service.recentSearches()).toEqual([]);
  });

  it('deve recuperar de JSON corrompido no localStorage', () => {
    localStorage.setItem('word-vault:notebook', '{bad json');
    TestBed.resetTestingModule();
    const fresh = TestBed.inject(NotebookStorageService);
    expect(fresh.savedWords()).toEqual([]);
  });
});
