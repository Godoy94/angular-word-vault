import { TestBed } from '@angular/core/testing';
import { SavedWord } from '../../models/dictionary.models';
import { FlashcardReviewComponent } from './flashcard-review';

const DECK: SavedWord[] = [
  {
    word: 'resilience',
    phonetic: '/ɹɪˈzɪljəns/',
    audioUrl: null,
    partOfSpeechPt: 'Substantivo',
    primaryDefinition: 'Capacity to recover.',
    example: 'Great resilience.',
    status: 'review',
    reviews: 0,
    savedAt: '2026-12-25T00:00:00.000Z',
  },
  {
    word: 'pragmatic',
    phonetic: '/pɹæɡˈmætɪk/',
    audioUrl: null,
    partOfSpeechPt: 'Adjetivo',
    primaryDefinition: 'Dealing with things sensibly.',
    example: null,
    status: 'mastered',
    reviews: 1,
    savedAt: '2026-12-25T00:00:00.000Z',
  },
];

describe('FlashcardReviewComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlashcardReviewComponent],
    }).compileComponents();
  });

  it('deve exibir estado vazio quando não houver palavras salvas', () => {
    const fixture = TestBed.createComponent(FlashcardReviewComponent);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Salve pelo menos uma palavra',
    );
  });

  it('deve virar a carta para exibir definição e navegar entre cartas', () => {
    const fixture = TestBed.createComponent(FlashcardReviewComponent);
    fixture.componentRef.setInput('words', DECK);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.currentCard()?.word).toBe('resilience');
    expect(comp.flipped()).toBe(false);

    comp.toggleFlip();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Capacity to recover.');

    comp.nextCard();
    expect(comp.currentCard()?.word).toBe('pragmatic');
    expect(comp.flipped()).toBe(false);

    comp.prevCard();
    expect(comp.currentCard()?.word).toBe('resilience');
  });

  it('deve emitir markStatus ao avaliar carta e filtrar apenas cartas para revisar', () => {
    const fixture = TestBed.createComponent(FlashcardReviewComponent);
    fixture.componentRef.setInput('words', DECK);
    const spy = vi.fn();
    fixture.componentInstance.markStatus.subscribe(spy);
    fixture.detectChanges();

    fixture.componentInstance.rateCard('mastered');
    expect(spy).toHaveBeenCalledWith({ word: 'resilience', status: 'mastered' });

    fixture.componentInstance.toggleOnlyReview();
    expect(fixture.componentInstance.deck().length).toBe(1);
    expect(fixture.componentInstance.deck()[0].word).toBe('resilience');
  });

  it('deve exibir mensagem de parabéns quando todas estiverem dominadas no filtro só revisar', () => {
    const fixture = TestBed.createComponent(FlashcardReviewComponent);
    fixture.componentRef.setInput('words', [DECK[1]]);
    fixture.componentInstance.toggleOnlyReview();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Parabéns!');
  });
  it('deve calcular o progresso percentual corretamente conforme avança no baralho', () => {
    const fixture = TestBed.createComponent(FlashcardReviewComponent);
    fixture.componentRef.setInput('words', DECK);
    fixture.detectChanges();

    expect(fixture.componentInstance.progressPercent()).toBe(50);
    fixture.componentInstance.nextCard();
    expect(fixture.componentInstance.progressPercent()).toBe(100);
  });
});
