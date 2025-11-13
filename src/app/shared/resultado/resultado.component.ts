import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TrabajadorResumen } from '../../core/models/trabajador.model';

@Component({
  selector: 'app-resultado',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resultado.component.html',
  styleUrl: './resultado.component.scss',
})
export class ResultadoComponent {
  @Input() trabajadores: TrabajadorResumen[] = [];
  @Input() loading = false;
  @Input() selectedTrabajador: TrabajadorResumen | null = null;

  @Output() crear = new EventEmitter<void>();
  @Output() editar = new EventEmitter<void>();
  @Output() eliminar = new EventEmitter<void>();
  @Output() seleccionar = new EventEmitter<TrabajadorResumen>();

  onSelect(trabajador: TrabajadorResumen): void {
    this.seleccionar.emit(trabajador);
  }

  onCreate(): void {
    this.crear.emit();
  }

  onEdit(): void {
    this.editar.emit();
  }

  onDelete(): void {
    this.eliminar.emit();
  }

  obtenerNombresHijos(trabajador: TrabajadorResumen): string {
    if (!trabajador.hijos || trabajador.hijos.length === 0) {
      return '—';
    }

    const nombres = trabajador.hijos
      .map((hijo) => {
        // Extraer el primer nombre del nombreCompleto o nombres
        const nombreCompleto = hijo.nombreCompleto || hijo.nombres || '';
        const primerNombre = nombreCompleto.trim().split(' ')[0];
        return primerNombre;
      })
      .filter((nombre) => nombre.length > 0);

    return nombres.length > 0 ? nombres.join(',') : '—';
  }
}
