import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'resultadoNota' })
export class ResultadoNotaPipe implements PipeTransform {
  transform(valor: number | string | null | undefined): string {
    if (valor === null || valor === undefined || valor === '') return 'Sin nota';
    const numero = Number(valor);
    if (Number.isNaN(numero)) return 'Sin nota';
    const texto = numero.toFixed(2);
    return numero >= 11 ? `${texto} · Aprobado` : `${texto} · Desaprobado`;
  }
}
