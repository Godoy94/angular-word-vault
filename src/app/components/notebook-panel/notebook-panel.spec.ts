import { TestBed } from '@angular/core/testing';
import { SavedWord } from '../../models/dictionary.models';
import { NotebookPanelComponent } from './notebook-panel';

const WORDS: SavedWord[] = [
  {
    word: 'resilience',
    phonetic: '/ɹɪˈzɪljəns/',
    audioUrl: null,
    partOfSpeechPt: 'Substantivo',
    primaryDefinition: 'Capacity to recover.',
    example: null,
    status: 'mastered',
    reviews: 2,
    savedAt: '2026-12-25T00:00:00.000Z',
  },
  {
    word: 'serendipity',
    phonetic: '/ˌsɛɹənˈdɪpɪti/',
    audioUrl: null,
    partOfSpeechPt: 'Substantivo',
    primaryDefinition: 'Happy accident.',
    example: null,
    status: 'review',
    reviews: 0,
    savedAt: '2026-12-25T00:00:00.000Z',
  },
];

describe('NotebookPanelComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotebookPanelComponent],
    }).compileComponents();
  });

  it('deve exibir estado vazio quando não houver palavras salvas', () => {
    const fixture = TestBed.createComponent(NotebookPanelComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Seu caderno ainda está vazio');
    expect((el.querySelector('.full-btn') as HTMLButtonElement).disabled).toBe(true);
  });

  it('deve filtrar palavras por status de domínio e texto', () => {
    const fixture = TestBed.createComponent(NotebookPanelComponent);
    fixture.componentRef.setInput('savedWords', WORDS);
    fixture.componentRef.setInput('masteredCount', 1);
    fixture.componentRef.setInput('reviewCount', 1);
    fixture.detectChanges();

    fixture.componentInstance.filter.set('mastered');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.nb-row').length).toBe(1);

    fixture.componentInstance.filter.set('all');
    fixture.componentInstance.search.set('accident');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.nb-row').length).toBe(1);
  });

  it('deve emitir selectWord, removeWord, startFlashcards e clearNotebook', () => {
    const fixture = TestBed.createComponent(NotebookPanelComponent);
    fixture.componentRef.setInput('savedWords', WORDS);
    const selectSpy = vi.fn();
    const removeSpy = vi.fn();
    const startSpy = vi.fn();
    const clearSpy = vi.fn();
    fixture.componentInstance.selectWord.subscribe(selectSpy);
    fixture.componentInstance.removeWord.subscribe(removeSpy);
    fixture.componentInstance.startFlashcards.subscribe(startSpy);
    fixture.componentInstance.clearNotebook.subscribe(clearSpy);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('.nb-main') as HTMLButtonElement).click();
    expect(selectSpy).toHaveBeenCalledWith('resilience');

    (el.querySelector('.remove-btn') as HTMLButtonElement).click();
    expect(removeSpy).toHaveBeenCalledWith('resilience');

    (el.querySelector('.full-btn') as HTMLButtonElement).click();
    expect(startSpy).toHaveBeenCalledTimes(1);

    (el.querySelector('.nb-footer button') as HTMLButtonElement).click();
    expect(clearSpy).toHaveBeenCalledTimes(1);
  });
});
