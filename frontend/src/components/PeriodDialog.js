import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';

export default function PeriodDialog({ open, onOpenChange, onSave, initialData }) {
  const [formData, setFormData] = useState({
    name: '',
    year: new Date().getFullYear(),
    semester: 1,
    start_date: '',
    end_date: '',
    is_active: true
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        name: '',
        year: new Date().getFullYear(),
        semester: 1,
        start_date: '',
        end_date: '',
        is_active: true
      });
    }
  }, [initialData, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="period-dialog">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Editar Período Académico' : 'Nuevo Período Académico'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Nombre del Período</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: 2025-1"
              required
              data-testid="period-name-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="year">Año</Label>
              <Input
                id="year"
                type="number"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || new Date().getFullYear() })}
                required
                data-testid="period-year-input"
              />
            </div>
            <div>
              <Label htmlFor="semester">Semestre</Label>
              <Input
                id="semester"
                type="number"
                min="1"
                max="2"
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: parseInt(e.target.value) || 1 })}
                required
                data-testid="period-semester-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_date">Fecha Inicio (Opcional)</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date || ''}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                data-testid="period-start-date-input"
              />
            </div>
            <div>
              <Label htmlFor="end_date">Fecha Fin (Opcional)</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date || ''}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                data-testid="period-end-date-input"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              data-testid="period-active-checkbox"
            />
            <Label htmlFor="is_active" className="cursor-pointer">Período Activo</Label>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="cancel-period-btn">
              Cancelar
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="save-period-btn">
              {initialData ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
