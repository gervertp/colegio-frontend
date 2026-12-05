import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Nota, Promedio } from '../../modelos/entidades';

export interface NotaCrear {
  idCurso: number;
  idAlumno: number;
  nombreEvaluacion: string;
  calificacion: number;
  ponderacion: number;
}

export interface NotaEditar {
  nombreEvaluacion: string;
  calificacion: number;
  ponderacion: number;
}

@Injectable({ providedIn: 'root' })
export class CalificacionService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/calificaciones`;

  listar(idAlumno?: number, idCurso?: number): Observable<Nota[]> {
    let params = new HttpParams();
    if (idAlumno != null) params = params.set('idAlumno', idAlumno);
    if (idCurso != null) params = params.set('idCurso', idCurso);
    return this.http.get<Nota[]>(this.base, { params });
  }

  obtener(id: number): Observable<Nota> {
    return this.http.get<Nota>(`${this.base}/${id}`);
  }

  promedio(idAlumno: number, idCurso: number): Observable<Promedio> {
    const params = new HttpParams().set('idAlumno', idAlumno).set('idCurso', idCurso);
    return this.http.get<Promedio>(`${this.base}/promedio`, { params });
  }

  crear(datos: NotaCrear): Observable<Nota> {
    return this.http.post<Nota>(this.base, datos);
  }

  actualizar(id: number, datos: NotaEditar): Observable<Nota> {
    return this.http.put<Nota>(`${this.base}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
