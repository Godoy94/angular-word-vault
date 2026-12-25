import { TestBed } from '@angular/core/testing';
import { WordEntry } from '../../models/dictionary.models';
import { WordEntryComponent } from './word-entry';

const SAMPLE_ENTRY: WordEntry = {
  word: 'resilience',
  phonetic: '/ɹɪˈzɪljəns/',
  audioUrl: 'https://api.dictionaryapi.dev/media/resilience.mp3',
  meanings: [
    {
      partOfSpeech: 'noun',
      partOfSpeechPt: 'Substantivo',
      definitions: [
        {
          definition: 'The capacity to recover quickly from difficulties.',
          example: 'Resilience helps teams adapt.',
        },
      ],
      synonyms: ['toughness'],
      antonyms: ['fragility'],
    },
  ],
  sourceUrl: 'https://en.wiktionary.org/wiki/resilience',
};

describe('WordEntryComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WordEntryComponent],
    }).compileComponents();
  });

  it('deve exibir skeleton durante carregamento', () => {
    const fixture = TestBed.createComponent(WordEntryComponent);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).toBeTruthy();
  });

  it('deve exibir estado 404 para palavra não encontrada', () => {
    const fixture = TestBed.createComponent(WordEntryComponent);
    fixture.componentRef.setInput('notFoundWord', 'xyzword');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('xyzword');
  });

  it('deve exibir erro de rede e emitir retry', () => {
    const fixture = TestBed.createComponent(WordEntryComponent);
    fixture.componentRef.setInput('error', 'Falha na API');
    const spy = vi.fn();
    fixture.componentInstance.retry.subscribe(spy);
    fixture.detectChanges();

    const btn = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="alert"] button',
    ) as HTMLButtonElement;
    btn.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('deve renderizar significados, emitir selectWord em sinônimos/antônimos e toggleSave', () => {
    const fixture = TestBed.createComponent(WordEntryComponent);
    fixture.componentRef.setInput('entry', SAMPLE_ENTRY);
    const selectSpy = vi.fn();
    const saveSpy = vi.fn();
    fixture.componentInstance.selectWord.subscribe(selectSpy);
    fixture.componentInstance.toggleSave.subscribe(saveSpy);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.word-title')?.textContent).toContain('resilience');
    expect(el.querySelector('.phonetic')?.textContent).toContain('/ɹɪˈzɪljəns/');

    const chips = el.querySelectorAll<HTMLButtonElement>('.rel-row .chip');
    chips[0].click();
    chips[1].click();
    expect(selectSpy).toHaveBeenNthCalledWith(1, 'toughness');
    expect(selectSpy).toHaveBeenNthCalledWith(2, 'fragility');

    const saveBtn = el.querySelector('button[aria-pressed="false"]') as HTMLButtonElement;
    saveBtn.click();
    expect(saveSpy).toHaveBeenCalledWith(SAMPLE_ENTRY);
  });

  it('deve exibir estado vazio quando não houver entrada', () => {
    const fixture = TestBed.createComponent(WordEntryComponent);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Começar com "resilience"');
  });
  it('deve exibir aviso quando não houver URL de áudio disponível', () => {
    const fixture = TestBed.createComponent(WordEntryComponent);
    fixture.componentRef.setInput('entry', { ...SAMPLE_ENTRY, audioUrl: null });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Áudio indisponível');
  });
});
