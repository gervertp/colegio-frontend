import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DocenteCrear, DocenteEditar } from '../dto/docente.dto';
import { CuentaDatos } from '../../usuario/dto/usuario.dto';
import { environment } from '../../../../environments/environment';
import { Docente } from '../models/docente.model';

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
