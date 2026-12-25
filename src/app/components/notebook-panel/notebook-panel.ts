import { Component, computed, input, output, signal } from '@angular/core';
import { NotebookFilter, SavedWord } from '../../models/dictionary.models';

@Component({
  selector: 'app-notebook-panel',
  templateUrl: './notebook-panel.html',
  styleUrl: './notebook-panel.scss',
})
export class NotebookPanelComponent {
  readonly savedWords = input<SavedWord[]>([]);
  readonly masteredCount = input(0);
  readonly reviewCount = input(0);

  readonly selectWord = output<string>();
  readonly removeWord = output<string>();
  readonly startFlashcards = output<void>();
  readonly clearNotebook = output<void>();

  readonly filter = signal<NotebookFilter>('all');
  readonly search = signal('');

  readonly filteredWords = computed(() => {
    const statusFilter = this.filter();
    const q = this.search().trim().toLowerCase();
    return this.savedWords().filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.word.toLowerCase().includes(q) ||
        item.primaryDefinition.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  });

  onSearchInput(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }
}
