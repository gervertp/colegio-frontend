import { Component, input } from '@angular/core';

@Component({
  selector: 'app-pasos',
  template: `
    <ol class="pasos" aria-label="Pasos del registro">
      @for (titulo of pasos(); track titulo; let i = $index) {
        <li class="paso" [class.activo]="actual() === i + 1" [class.hecho]="actual() > i + 1" [attr.aria-current]="actual() === i + 1 ? 'step' : null">
          <span class="paso-num">
            @if (actual() > i + 1) { <i class="bi bi-check-lg" aria-hidden="true"></i> } @else { {{ i + 1 }} }
          </span>
          <span class="paso-titulo">{{ titulo }}</span>
        </li>
      }
    </ol>
  `,
})
export class Pasos {
  readonly pasos = input.required<string[]>();
  readonly actual = input.required<number>();
}
