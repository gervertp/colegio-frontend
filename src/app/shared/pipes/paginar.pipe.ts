import { Pipe, PipeTransform } from '@angular/core';

export function ultimaPagina(total: number, porPagina: number): number {
  return Math.max(1, Math.ceil(total / porPagina));
}

@Pipe({ name: 'paginar' })
export class PaginarPipe implements PipeTransform {
  transform<T>(registros: T[] | null | undefined, pagina: number, porPagina: number): T[] {
    const lista = registros ?? [];
    const inicio = (pagina - 1) * porPagina;
    return lista.slice(inicio, inicio + porPagina);
  }
}
