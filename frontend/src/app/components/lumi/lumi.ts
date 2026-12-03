import { Component, input } from '@angular/core';

/** Lumi, o mascote: uma lampadinha sorridente. SVG provisório. */
@Component({
  selector: 'app-lumi',
  templateUrl: './lumi.html',
  styleUrl: './lumi.scss',
})
export class Lumi {
  readonly tamanho = input(160);
}
