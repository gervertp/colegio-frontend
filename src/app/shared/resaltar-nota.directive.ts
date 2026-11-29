import { Directive, ElementRef, inject, Input } from '@angular/core';

@Directive({ selector: '[appResaltarNota]' })
export class ResaltarNotaDirective {
  private readonly elemento = inject(ElementRef<HTMLElement>);

  @Input() set appResaltarNota(valor: number | string | null | undefined) {
    const numero = Number(valor);
    const desaprobada = !Number.isNaN(numero) && valor !== null && valor !== '' && numero < 11;
    const aprobada = !Number.isNaN(numero) && valor !== null && valor !== '' && numero >= 11;
    this.elemento.nativeElement.classList.toggle('nota-desaprobada', desaprobada);
    this.elemento.nativeElement.classList.toggle('nota-aprobada', aprobada);
  }
}
