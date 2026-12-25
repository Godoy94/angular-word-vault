import { Component, computed, input, output, signal } from '@angular/core';
import { MasteryStatus, SavedWord } from '../../models/dictionary.models';

@Component({
  selector: 'app-flashcard-review',
  templateUrl: './flashcard-review.html',
  styleUrl: './flashcard-review.scss',
})
export class FlashcardReviewComponent {
  readonly words = input<SavedWord[]>([]);

  readonly markStatus = output<{ word: string; status: MasteryStatus }>();
  readonly backToDictionary = output<void>();

  readonly onlyReview = signal(false);
  readonly currentIndex = signal(0);
  readonly flipped = signal(false);

  readonly deck = computed(() => {
    const all = this.words();
    return this.onlyReview() ? all.filter((w) => w.status === 'review') : all;
  });

  readonly currentCard = computed(() => {
    const cards = this.deck();
    if (cards.length === 0) return null;
    const safeIndex = Math.min(this.currentIndex(), cards.length - 1);
    return cards[safeIndex];
  });

  readonly progressPercent = computed(() => {
    const total = this.deck().length;
    if (total === 0) return 0;
    const safeIndex = Math.min(this.currentIndex(), total - 1);
    return Math.round(((safeIndex + 1) / total) * 100);
  });

  toggleFlip(): void {
    this.flipped.update((v) => !v);
  }

  prevCard(): void {
    const total = this.deck().length;
    if (total === 0) return;
    this.flipped.set(false);
    this.currentIndex.update((i) => (i <= 0 ? total - 1 : i - 1));
  }

  nextCard(): void {
    const total = this.deck().length;
    if (total === 0) return;
    this.flipped.set(false);
    this.currentIndex.update((i) => (i + 1) % total);
  }

  rateCard(status: MasteryStatus): void {
    const card = this.currentCard();
    if (!card) return;
    this.markStatus.emit({ word: card.word, status });
    this.flipped.set(false);
    const total = this.deck().length;
    if (total > 1) {
      this.currentIndex.update((i) => (i + 1) % total);
    }
  }

  toggleOnlyReview(): void {
    this.onlyReview.update((v) => !v);
    this.currentIndex.set(0);
    this.flipped.set(false);
  }

  playCardAudio(url: string | null): void {
    if (!url || typeof Audio === 'undefined') return;
    try {
      const audio = new Audio(url);
      void audio.play();
    } catch {
      // Ignora em ambientes sem suporte a áudio
    }
  }
}
