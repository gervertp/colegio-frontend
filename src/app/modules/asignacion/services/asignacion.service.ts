import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Asignacion } from '../models/asignacion.model';

@Injectable({ providedIn: 'root' })
export class AsignacionService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/asignaciones`;

  listar(): Observable<Asignacion[]> {
    return this.http.get<Asignacion[]>(this.base);
  }

  obtener(id: number): Observable<Asignacion> {
    return this.http.get<Asignacion>(`${this.base}/${id}`);
  }

  crear(idDocente: number, idCurso: number): Observable<Asignacion> {
    return this.http.post<Asignacion>(this.base, { idDocente, idCurso });
  }

  actualizar(id: number, estado: boolean): Observable<Asignacion> {
    return this.http.put<Asignacion>(`${this.base}/${id}`, { estado });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
