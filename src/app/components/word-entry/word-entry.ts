import { Component, input, output, signal } from '@angular/core';
import { WordEntry } from '../../models/dictionary.models';

@Component({
  selector: 'app-word-entry',
  templateUrl: './word-entry.html',
  styleUrl: './word-entry.scss',
})
export class WordEntryComponent {
  readonly entry = input<WordEntry | null>(null);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly notFoundWord = input<string | null>(null);
  readonly saved = input(false);

  readonly toggleSave = output<WordEntry>();
  readonly selectWord = output<string>();
  readonly retry = output<void>();

  readonly playingAudio = signal(false);
  readonly audioError = signal<string | null>(null);

  playAudio(url: string | null): void {
    if (!url || typeof Audio === 'undefined') return;
    this.audioError.set(null);
    this.playingAudio.set(true);
    try {
      const audio = new Audio(url);
      audio.onended = () => this.playingAudio.set(false);
      audio.onerror = () => {
        this.playingAudio.set(false);
        this.audioError.set('Não foi possível reproduzir o áudio agora.');
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          this.playingAudio.set(false);
          this.audioError.set('Reprodução bloqueada pelo navegador.');
        });
      }
    } catch {
      this.playingAudio.set(false);
      this.audioError.set('Áudio indisponível neste ambiente.');
    }
  }
}
