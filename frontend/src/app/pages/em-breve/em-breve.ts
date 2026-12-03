import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lumi } from '../../components/lumi/lumi';
import { AREAS } from '../../areas';

@Component({
  selector: 'app-em-breve',
  imports: [RouterLink, Lumi],
  templateUrl: './em-breve.html',
  styleUrl: './em-breve.scss',
})
export class EmBreve {
  /** Preenchido pela rota (withComponentInputBinding). */
  readonly area = input<string>('');

  protected readonly info = computed(() => AREAS.find((a) => a.slug === this.area()));
}
