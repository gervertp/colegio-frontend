import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Matricula } from '../models/matricula.model';

@Injectable({ providedIn: 'root' })
export class MatriculaService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/matriculas`;

  listar(): Observable<Matricula[]> {
    return this.http.get<Matricula[]>(this.base);
  }

  obtener(id: number): Observable<Matricula> {
    return this.http.get<Matricula>(`${this.base}/${id}`);
  }

  crear(idAlumno: number, idSeccion: number): Observable<Matricula> {
    return this.http.post<Matricula>(this.base, { idAlumno, idSeccion });
  }

  actualizar(id: number, estado: boolean): Observable<Matricula> {
    return this.http.put<Matricula>(`${this.base}/${id}`, { estado });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
