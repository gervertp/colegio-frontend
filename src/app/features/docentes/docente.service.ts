import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CuentaDatos } from '../../shared/ui/cuenta-form';
import { environment } from '../../../environments/environment';
import { Docente } from '../../modelos/entidades';

export interface DocenteCrear {
  idUsuario: number;
  especialidad: string | null;
  gradoAcademico: string | null;
  telefono: string | null;
}

export interface DocenteEditar {
  especialidad: string | null;
  gradoAcademico: string | null;
  telefono: string | null;
}

@Injectable({ providedIn: 'root' })
export class DocenteService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/docentes`;

  listar(): Observable<Docente[]> {
    return this.http.get<Docente[]>(this.base);
  }

  obtener(id: number): Observable<Docente> {
    return this.http.get<Docente>(`${this.base}/${id}`);
  }

  crear(datos: DocenteCrear): Observable<Docente> {
    return this.http.post<Docente>(this.base, datos);
  }

  registrar(datos: { usuario: CuentaDatos; ficha: DocenteEditar }): Observable<Docente> {
    return this.http.post<Docente>(`${this.base}/registro`, datos);
  }

  editarCompleto(id: number, datos: { usuario: CuentaDatos; ficha: DocenteEditar }): Observable<Docente> {
    return this.http.put<Docente>(`${this.base}/${id}/registro`, datos);
  }

  actualizar(id: number, datos: DocenteEditar): Observable<Docente> {
    return this.http.put<Docente>(`${this.base}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
