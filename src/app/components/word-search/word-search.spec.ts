import { TestBed } from '@angular/core/testing';
import { WordSearchComponent } from './word-search';

describe('WordSearchComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WordSearchComponent],
    }).compileComponents();
  });

  it('deve emitir searchSubmitted ao submeter formulário', () => {
    const fixture = TestBed.createComponent(WordSearchComponent);
    const spy = vi.fn();
    fixture.componentInstance.searchSubmitted.subscribe(spy);
    fixture.componentInstance.queryControl.setValue('  architecture  ');
    fixture.detectChanges();

    const form = (fixture.nativeElement as HTMLElement).querySelector('form')!;
    form.dispatchEvent(new Event('submit'));
    expect(spy).toHaveBeenCalledWith('architecture');
  });

  it('deve emitir palavra ao clicar em sugestão rápida e limpar input', () => {
    const fixture = TestBed.createComponent(WordSearchComponent);
    const spy = vi.fn();
    fixture.componentInstance.searchSubmitted.subscribe(spy);
    fixture.detectChanges();

    const chip = (fixture.nativeElement as HTMLElement).querySelector(
      '.chips-section .chip',
    ) as HTMLButtonElement;
    chip.click();
    expect(spy).toHaveBeenCalledWith('resilience');

    fixture.componentInstance.clearInput();
    expect(fixture.componentInstance.queryControl.value).toBe('');
  });

  it('deve exibir chips de buscas recentes quando fornecidos', () => {
    const fixture = TestBed.createComponent(WordSearchComponent);
    fixture.componentRef.setInput('recentSearches', ['async', 'pragmatic']);
    fixture.detectChanges();

    const recents = (fixture.nativeElement as HTMLElement).querySelectorAll('.recent-chip');
    expect(recents.length).toBe(2);
  });
  it('não deve emitir searchSubmitted quando o campo estiver vazio ou só com espaços', () => {
    const fixture = TestBed.createComponent(WordSearchComponent);
    const spy = vi.fn();
    fixture.componentInstance.searchSubmitted.subscribe(spy);
    fixture.componentInstance.queryControl.setValue('   ');
    fixture.detectChanges();

    const form = (fixture.nativeElement as HTMLElement).querySelector('form')!;
    form.dispatchEvent(new Event('submit'));
    expect(spy).not.toHaveBeenCalled();
  });
});
