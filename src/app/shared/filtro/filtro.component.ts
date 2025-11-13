import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TrabajadorFilter } from '../../core/models/trabajador.model';

@Component({
  selector: 'app-filtro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './filtro.component.html',
  styleUrl: './filtro.component.scss',
})
export class FiltroComponent {
  @Input() generos: Array<{ label: string; value: string }> = [];
  @Input() hijosOptions: Array<{ label: string; value: string }> = [];

  @Output() aplicar = new EventEmitter<TrabajadorFilter>();
  @Output() limpiar = new EventEmitter<void>();

  readonly filterForm: FormGroup = this.fb.group({
    nombreCompleto: [''],
    genero: [''],
    tieneHijos: [''],
    fechaNacimientoInicio: [''],
    fechaNacimientoFin: [''],
  });

  constructor(private readonly fb: FormBuilder) {}

  onSubmit(): void {
    const filtro = this.construirFiltro();
    this.aplicar.emit(filtro);
  }

  onReset(): void {
    this.filterForm.reset({
      nombreCompleto: '',
      genero: '',
      tieneHijos: '',
      fechaNacimientoInicio: '',
      fechaNacimientoFin: '',
    });
    this.limpiar.emit();
  }

  private construirFiltro(): TrabajadorFilter {
    const raw = this.filterForm.value;
    const filtro: TrabajadorFilter = {};

    Object.entries(raw).forEach(([key, value]) => {
      if (!value) {
        return;
      }
      if (key.toLowerCase().includes('fecha')) {
        filtro[key as keyof TrabajadorFilter] = this.aIsoDesdeFecha(
          value as string,
        );
      } else {
        filtro[key as keyof TrabajadorFilter] = value as string;
      }
    });

    return filtro;
  }

  private aIsoDesdeFecha(value: string | null | undefined): string | null {
    if (!value) {
      return null;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return null;
    }
    return date.toISOString();
  }
}
