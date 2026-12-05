import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AlumnoCrear, AlumnoEditar } from '../dto/alumno.dto';
import { CuentaDatos } from '../../usuario/dto/usuario.dto';
import { environment } from '../../../../environments/environment';
import { Alumno } from '../models/alumno.model';

@Injectable({ providedIn: 'root' })
export class AlumnoService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/alumnos`;

  listar(idCurso?: number): Observable<Alumno[]> {
    const params = idCurso == null ? undefined : new HttpParams().set('idCurso', idCurso);
    return this.http.get<Alumno[]>(this.base, { params });
  }

  obtener(id: number): Observable<Alumno> {
    return this.http.get<Alumno>(`${this.base}/${id}`);
  }

  crear(datos: AlumnoCrear): Observable<Alumno> {
    return this.http.post<Alumno>(this.base, datos);
  }

  registrar(datos: { usuario: CuentaDatos; ficha: AlumnoEditar }): Observable<Alumno> {
    return this.http.post<Alumno>(`${this.base}/registro`, datos);
  }

  editarCompleto(id: number, datos: { usuario: CuentaDatos; ficha: AlumnoEditar }): Observable<Alumno> {
    return this.http.put<Alumno>(`${this.base}/${id}/registro`, datos);
  }

  actualizar(id: number, datos: AlumnoEditar): Observable<Alumno> {
    return this.http.put<Alumno>(`${this.base}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
