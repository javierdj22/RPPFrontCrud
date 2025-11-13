import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Trabajador,
  TrabajadorFilter,
  TrabajadorResumen,
} from '../models/trabajador.model';

@Injectable({
  providedIn: 'root',
})
export class TrabajadorService {
  private readonly baseUrl = 'http://localhost:5023/api/Trabajador';

  constructor(private readonly http: HttpClient) {}

  listar(filter: TrabajadorFilter = {}): Observable<TrabajadorResumen[]> {
    return this.http.post<TrabajadorResumen[]>(`${this.baseUrl}/listar`, filter);
  }

  obtenerPorId(id: number): Observable<Trabajador> {
    return this.http.get<Trabajador>(`${this.baseUrl}/${id}`);
  }

  crear(payload: Trabajador): Observable<Trabajador> {
    return this.http.post<Trabajador>(this.baseUrl, payload);
  }

  actualizar(id: number, payload: Trabajador): Observable<Trabajador> {
    return this.http.put<Trabajador>(`${this.baseUrl}/${id}`, payload);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
