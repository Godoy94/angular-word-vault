import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { WordEntry } from '../models/dictionary.models';
import { DictionaryService } from './dictionary.service';

describe('DictionaryService', () => {
  let service: DictionaryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DictionaryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve normalizar palavra, fonética, áudio e sinônimos agrupando por classe gramatical', () => {
    let result: WordEntry | undefined;
    service.lookupWord('  Resilience ').subscribe((entry) => (result = entry));

    const req = httpMock.expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/resilience');
    expect(req.request.method).toBe('GET');
    req.flush([
      {
        word: 'resilience',
        phonetics: [
          { text: '/ɹɪˈzɪljəns/', audio: '//api.dictionaryapi.dev/media/resilience.mp3' },
        ],
        meanings: [
          {
            partOfSpeech: 'noun',
            synonyms: ['toughness', 'flexibility'],
            antonyms: ['fragility'],
            definitions: [
              {
                definition: 'The capacity to recover quickly from difficulties.',
                example: 'She showed remarkable resilience.',
                synonyms: ['flexibility', 'grit'],
              },
            ],
          },
        ],
        sourceUrls: ['https://en.wiktionary.org/wiki/resilience'],
      },
      {
        word: 'resilience',
        meanings: [
          {
            partOfSpeech: 'noun',
            definitions: [{ definition: 'Elasticity of a material.' }],
          },
        ],
      },
    ]);

    expect(result?.word).toBe('resilience');
    expect(result?.phonetic).toBe('/ɹɪˈzɪljəns/');
    expect(result?.audioUrl).toBe('https://api.dictionaryapi.dev/media/resilience.mp3');
    expect(result?.meanings.length).toBe(1);
    expect(result?.meanings[0].partOfSpeechPt).toBe('Substantivo');
    expect(result?.meanings[0].definitions.length).toBe(2);
    expect(result?.meanings[0].synonyms).toEqual(['toughness', 'flexibility', 'grit']);
    expect(result?.meanings[0].antonyms).toEqual(['fragility']);
  });

  it('deve lidar com ausência de áudio, fonética e sourceUrls sem falhar', () => {
    let result: WordEntry | undefined;
    service.lookupWord('async').subscribe((entry) => (result = entry));

    const req = httpMock.expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/async');
    req.flush([
      {
        word: 'async',
        phonetics: [{ text: '', audio: '' }],
        meanings: [
          {
            partOfSpeech: 'adjective',
            definitions: [{ definition: 'Asynchronous.' }],
          },
        ],
      },
    ]);

    expect(result?.phonetic).toBeNull();
    expect(result?.audioUrl).toBeNull();
    expect(result?.sourceUrl).toBeNull();
    expect(result?.meanings[0].partOfSpeechPt).toBe('Adjetivo');
  });
  it('deve preservar classe gramatical desconhecida e ignorar definições vazias', () => {
    let result: WordEntry | undefined;
    service.lookupWord('custom').subscribe((entry) => (result = entry));

    const req = httpMock.expectOne('https://api.dictionaryapi.dev/api/v2/entries/en/custom');
    req.flush([
      {
        word: 'custom',
        meanings: [
          {
            partOfSpeech: 'idiom',
            definitions: [{ definition: '   ' }, { definition: 'A traditional practice.' }],
          },
        ],
      },
    ]);

    expect(result?.meanings.length).toBe(1);
    expect(result?.meanings[0].partOfSpeechPt).toBe('idiom');
    expect(result?.meanings[0].definitions.length).toBe(1);
  });
});
