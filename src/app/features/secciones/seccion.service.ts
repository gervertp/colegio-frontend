import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Seccion } from '../../modelos/entidades';

export interface SeccionCrear {
  nombreSeccion: string;
  nivel: 'PRIMARIA' | 'SECUNDARIA';
  periodoAcademico: string;
  capacidadMaxima: number;
}

export interface SeccionEditar extends SeccionCrear {
  estado: boolean;
}

@Injectable({ providedIn: 'root' })
export class SeccionService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/secciones`;

  listar(): Observable<Seccion[]> {
    return this.http.get<Seccion[]>(this.base);
  }

  obtener(id: number): Observable<Seccion> {
    return this.http.get<Seccion>(`${this.base}/${id}`);
  }

  crear(datos: SeccionCrear): Observable<Seccion> {
    return this.http.post<Seccion>(this.base, datos);
  }

  actualizar(id: number, datos: SeccionEditar): Observable<Seccion> {
    return this.http.put<Seccion>(`${this.base}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
