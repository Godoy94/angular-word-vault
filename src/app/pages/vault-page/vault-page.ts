import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FlashcardReviewComponent } from '../../components/flashcard-review/flashcard-review';
import { NotebookPanelComponent } from '../../components/notebook-panel/notebook-panel';
import { WordEntryComponent } from '../../components/word-entry/word-entry';
import { WordSearchComponent } from '../../components/word-search/word-search';
import { MasteryStatus, VaultMode, WordEntry } from '../../models/dictionary.models';
import { DictionaryService } from '../../services/dictionary.service';
import { NotebookStorageService } from '../../services/notebook-storage.service';

@Component({
  selector: 'app-vault-page',
  imports: [
    WordSearchComponent,
    WordEntryComponent,
    NotebookPanelComponent,
    FlashcardReviewComponent,
  ],
  templateUrl: './vault-page.html',
  styleUrl: './vault-page.scss',
})
export class VaultPageComponent implements OnInit {
  private readonly dictionary = inject(DictionaryService);
  private readonly storage = inject(NotebookStorageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly mode = signal<VaultMode>('dictionary');
  readonly activeEntry = signal<WordEntry | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly notFoundWord = signal<string | null>(null);
  readonly lastQuery = signal('resilience');

  readonly savedWords = this.storage.savedWords;
  readonly recentSearches = this.storage.recentSearches;
  readonly totalSaved = this.storage.totalSaved;
  readonly masteredCount = this.storage.masteredCount;
  readonly reviewCount = this.storage.reviewCount;

  readonly isActiveSaved = computed(() => {
    const current = this.activeEntry();
    if (!current) return false;
    return this.savedWords().some((w) => w.word.toLowerCase() === current.word.toLowerCase());
  });

  ngOnInit(): void {
    this.lookup('resilience');
  }

  lookup(word: string): void {
    const cleaned = word.trim();
    if (!cleaned) return;
    this.mode.set('dictionary');
    this.lastQuery.set(cleaned);
    this.loading.set(true);
    this.error.set(null);
    this.notFoundWord.set(null);

    this.dictionary
      .lookupWord(cleaned)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (entry) => {
          this.activeEntry.set(entry);
          this.loading.set(false);
          this.storage.recordRecent(entry.word);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.activeEntry.set(null);
          if (err instanceof HttpErrorResponse && err.status === 404) {
            this.notFoundWord.set(cleaned);
          } else {
            this.error.set(
              'Não foi possível consultar a Free Dictionary API agora. Verifique sua conexão e tente novamente.',
            );
          }
        },
      });
  }

  retryLookup(): void {
    this.lookup(this.lastQuery());
  }

  onToggleSave(entry: WordEntry): void {
    this.storage.toggleSave(entry);
  }

  onRemoveWord(word: string): void {
    this.storage.removeWord(word);
  }

  onMarkStatus(event: { word: string; status: MasteryStatus }): void {
    this.storage.setWordStatus(event.word, event.status);
  }

  onClearNotebook(): void {
    this.storage.clearNotebook();
  }

  setMode(next: VaultMode): void {
    this.mode.set(next);
  }
}
