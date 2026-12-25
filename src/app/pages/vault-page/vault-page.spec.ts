import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { VaultPageComponent } from './vault-page';

describe('VaultPageComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [VaultPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve carregar a palavra inicial resilience e registrar em buscas recentes', () => {
    const fixture = TestBed.createComponent(VaultPageComponent);
    fixture.detectChanges();

    const req = httpMock.expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/resilience');
    req.flush([
      {
        word: 'resilience',
        phonetic: '/ɹɪˈzɪljəns/',
        meanings: [
          {
            partOfSpeech: 'noun',
            definitions: [{ definition: 'Capacity to recover.' }],
            synonyms: ['toughness'],
          },
        ],
      },
    ]);

    fixture.detectChanges();
    const page = fixture.componentInstance;
    expect(page.activeEntry()?.word).toBe('resilience');
    expect(page.recentSearches()).toEqual(['resilience']);
  });

  it('deve tratar erro 404 como palavra não encontrada', () => {
    const fixture = TestBed.createComponent(VaultPageComponent);
    fixture.detectChanges();

    httpMock
      .expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/resilience')
      .flush([{ word: 'resilience', meanings: [] }]);

    fixture.componentInstance.lookup('notarealwordxyz');
    httpMock
      .expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/notarealwordxyz')
      .flush({ title: 'No Definitions Found' }, { status: 404, statusText: 'Not Found' });

    fixture.detectChanges();
    expect(fixture.componentInstance.notFoundWord()).toBe('notarealwordxyz');
    expect(fixture.componentInstance.error()).toBeNull();
  });

  it('deve tratar erro de rede 500 e permitir retry', () => {
    const fixture = TestBed.createComponent(VaultPageComponent);
    fixture.detectChanges();

    httpMock
      .expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/resilience')
      .flush('Server error', { status: 500, statusText: 'Server Error' });

    fixture.detectChanges();
    expect(fixture.componentInstance.error()).toContain('Não foi possível consultar');

    fixture.componentInstance.retryLookup();
    httpMock
      .expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/resilience')
      .flush([{ word: 'resilience', meanings: [] }]);

    expect(fixture.componentInstance.error()).toBeNull();
    expect(fixture.componentInstance.activeEntry()?.word).toBe('resilience');
  });

  it('deve salvar palavra no caderno, alternar para flashcards e marcar como dominada', () => {
    const fixture = TestBed.createComponent(VaultPageComponent);
    fixture.detectChanges();

    httpMock
      .expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/resilience')
      .flush([
        {
          word: 'resilience',
          meanings: [
            {
              partOfSpeech: 'noun',
              definitions: [{ definition: 'Capacity to recover.' }],
            },
          ],
        },
      ]);

    const page = fixture.componentInstance;
    page.onToggleSave(page.activeEntry()!);
    expect(page.isActiveSaved()).toBe(true);
    expect(page.totalSaved()).toBe(1);

    page.setMode('flashcards');
    expect(page.mode()).toBe('flashcards');

    page.onMarkStatus({ word: 'resilience', status: 'mastered' });
    expect(page.masteredCount()).toBe(1);
    expect(page.reviewCount()).toBe(0);
  });
  it('deve navegar para sinônimo ao chamar lookup com outro termo', () => {
    const fixture = TestBed.createComponent(VaultPageComponent);
    fixture.detectChanges();

    httpMock
      .expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/resilience')
      .flush([{ word: 'resilience', meanings: [] }]);

    fixture.componentInstance.lookup('toughness');
    httpMock
      .expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/toughness')
      .flush([{ word: 'toughness', meanings: [] }]);

    expect(fixture.componentInstance.activeEntry()?.word).toBe('toughness');
    expect(fixture.componentInstance.recentSearches()[0]).toBe('toughness');
  });
});
