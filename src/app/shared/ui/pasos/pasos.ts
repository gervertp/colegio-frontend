import { Component, input } from '@angular/core';

@Component({
  selector: 'app-pasos',
  templateUrl: './pasos.html',
})
export class Pasos {
  readonly pasos = input.required<string[]>();
  readonly actual = input.required<number>();
}
