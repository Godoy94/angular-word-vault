import { Component, input, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { STARTER_WORDS } from '../../models/dictionary.models';

@Component({
  selector: 'app-word-search',
  imports: [ReactiveFormsModule],
  templateUrl: './word-search.html',
  styleUrl: './word-search.scss',
})
export class WordSearchComponent {
  readonly loading = input(false);
  readonly recentSearches = input<string[]>([]);

  readonly searchSubmitted = output<string>();

  readonly queryControl = new FormControl('', { nonNullable: true });
  readonly starterWords = STARTER_WORDS;

  onSubmit(event: Event): void {
    event.preventDefault();
    const cleaned = this.queryControl.value.trim();
    if (!cleaned) return;
    this.searchSubmitted.emit(cleaned);
  }

  pickWord(word: string): void {
    this.queryControl.setValue(word);
    this.searchSubmitted.emit(word);
  }

  clearInput(): void {
    this.queryControl.setValue('');
  }
}
