export interface DictionaryApiPhonetic {
  text?: string;
  audio?: string;
}

export interface DictionaryApiDefinition {
  definition?: string;
  example?: string;
  synonyms?: string[];
  antonyms?: string[];
}

export interface DictionaryApiMeaning {
  partOfSpeech?: string;
  definitions?: DictionaryApiDefinition[];
  synonyms?: string[];
  antonyms?: string[];
}

export interface DictionaryApiEntry {
  word?: string;
  phonetic?: string;
  phonetics?: DictionaryApiPhonetic[];
  meanings?: DictionaryApiMeaning[];
  sourceUrls?: string[];
}

export interface WordDefinition {
  definition: string;
  example: string | null;
}

export interface WordMeaning {
  partOfSpeech: string;
  partOfSpeechPt: string;
  definitions: WordDefinition[];
  synonyms: string[];
  antonyms: string[];
}

export interface WordEntry {
  word: string;
  phonetic: string | null;
  audioUrl: string | null;
  meanings: WordMeaning[];
  sourceUrl: string | null;
}

export type MasteryStatus = 'review' | 'mastered';
export type NotebookFilter = 'all' | MasteryStatus;
export type VaultMode = 'dictionary' | 'flashcards';

export interface SavedWord {
  word: string;
  phonetic: string | null;
  audioUrl: string | null;
  partOfSpeechPt: string;
  primaryDefinition: string;
  example: string | null;
  status: MasteryStatus;
  reviews: number;
  savedAt: string;
}

export const STARTER_WORDS: readonly string[] = [
  'resilience',
  'serendipity',
  'architecture',
  'async',
  'ubiquitous',
  'pragmatic',
];

export const PART_OF_SPEECH_PT: Record<string, string> = {
  noun: 'Substantivo',
  verb: 'Verbo',
  adjective: 'Adjetivo',
  adverb: 'Advérbio',
  pronoun: 'Pronome',
  preposition: 'Preposição',
  conjunction: 'Conjunção',
  interjection: 'Interjeição',
  exclamation: 'Interjeição',
  determiner: 'Determinante',
};
