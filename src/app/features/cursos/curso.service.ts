import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Curso } from '../../modelos/entidades';

export interface CursoCrear {
  idSeccion: number;
  nombre: string;
  descripcion: string | null;
}

export interface CursoEditar extends CursoCrear {
  estado: boolean;
}

@Injectable({ providedIn: 'root' })
export class CursoService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/cursos`;

  listar(): Observable<Curso[]> {
    return this.http.get<Curso[]>(this.base);
  }

  obtener(id: number): Observable<Curso> {
    return this.http.get<Curso>(`${this.base}/${id}`);
  }

  crear(datos: CursoCrear): Observable<Curso> {
    return this.http.post<Curso>(this.base, datos);
  }

  actualizar(id: number, datos: CursoEditar): Observable<Curso> {
    return this.http.put<Curso>(`${this.base}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
