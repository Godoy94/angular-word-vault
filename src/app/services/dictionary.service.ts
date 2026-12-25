import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  DictionaryApiEntry,
  PART_OF_SPEECH_PT,
  WordEntry,
  WordMeaning,
} from '../models/dictionary.models';

const API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en';

@Injectable({ providedIn: 'root' })
export class DictionaryService {
  private readonly http = inject(HttpClient);

  lookupWord(word: string): Observable<WordEntry> {
    const cleaned = word.trim().toLowerCase();
    const encoded = encodeURIComponent(cleaned);
    return this.http
      .get<DictionaryApiEntry[]>(`${API_BASE}/${encoded}`)
      .pipe(map((entries) => this.normalizeEntries(entries, cleaned)));
  }

  private normalizeEntries(entries: DictionaryApiEntry[], fallbackWord: string): WordEntry {
    const list = Array.isArray(entries) ? entries : [];
    const primary = list[0] ?? {};
    const word = primary.word?.trim() || fallbackWord;

    const allPhonetics = list.flatMap((e) => e.phonetics ?? []);
    const phonetic =
      primary.phonetic?.trim() ||
      allPhonetics.find((p) => Boolean(p.text?.trim()))?.text?.trim() ||
      null;

    const audioRaw =
      allPhonetics.find((p) => Boolean(p.audio?.trim()))?.audio?.trim() ?? null;
    const audioUrl = audioRaw
      ? audioRaw.startsWith('//')
        ? `https:${audioRaw}`
        : audioRaw
      : null;

    const meaningMap = new Map<string, WordMeaning>();
    for (const entry of list) {
      for (const m of entry.meanings ?? []) {
        const pos = (m.partOfSpeech ?? 'other').toLowerCase();
        const posPt = PART_OF_SPEECH_PT[pos] ?? pos;
        const existing = meaningMap.get(pos) ?? {
          partOfSpeech: pos,
          partOfSpeechPt: posPt,
          definitions: [],
          synonyms: [],
          antonyms: [],
        };

        const synSet = new Set<string>(existing.synonyms);
        const antSet = new Set<string>(existing.antonyms);

        for (const s of m.synonyms ?? []) {
          if (s.trim()) synSet.add(s.trim());
        }
        for (const a of m.antonyms ?? []) {
          if (a.trim()) antSet.add(a.trim());
        }

        for (const d of m.definitions ?? []) {
          if (d.definition?.trim()) {
            existing.definitions.push({
              definition: d.definition.trim(),
              example: d.example?.trim() || null,
            });
          }
          for (const s of d.synonyms ?? []) {
            if (s.trim()) synSet.add(s.trim());
          }
          for (const a of d.antonyms ?? []) {
            if (a.trim()) antSet.add(a.trim());
          }
        }

        existing.synonyms = Array.from(synSet).slice(0, 12);
        existing.antonyms = Array.from(antSet).slice(0, 12);
        if (existing.definitions.length > 0) {
          meaningMap.set(pos, existing);
        }
      }
    }

    const sourceUrl = primary.sourceUrls?.find((u) => Boolean(u?.trim())) ?? null;

    return {
      word,
      phonetic,
      audioUrl,
      meanings: Array.from(meaningMap.values()),
      sourceUrl,
    };
  }
}
