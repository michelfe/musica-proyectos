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

export default function CourseDialog({ open, onOpenChange, onSave, initialData }) {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    color: '#3b82f6',
    theory_hours: 0,
    practice_hours: 0
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        code: '',
        name: '',
        color: '#3b82f6',
        theory_hours: 0,
        practice_hours: 0
      });
    }
  }, [initialData, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="course-dialog">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Editar Curso' : 'Nuevo Curso'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="code">Código del Curso</Label>
            <Input
              id="code"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="Ej: MAT101"
              required
              data-testid="course-code-input"
            />
          </div>
          <div>
            <Label htmlFor="name">Nombre del Curso</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Matemáticas I"
              required
              data-testid="course-name-input"
            />
          </div>
          <div>
            <Label htmlFor="color">Color</Label>
            <div className="flex gap-2 items-center">
              <Input
                id="color"
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="h-10 w-20"
                data-testid="course-color-input"
              />
              <Input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                placeholder="#3b82f6"
                className="flex-1"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="theory_hours">Horas de Teoría</Label>
              <Input
                id="theory_hours"
                type="number"
                min="0"
                value={formData.theory_hours}
                onChange={(e) => setFormData({ ...formData, theory_hours: parseInt(e.target.value) || 0 })}
                data-testid="course-theory-hours-input"
              />
            </div>
            <div>
              <Label htmlFor="practice_hours">Horas de Práctica</Label>
              <Input
                id="practice_hours"
                type="number"
                min="0"
                value={formData.practice_hours}
                onChange={(e) => setFormData({ ...formData, practice_hours: parseInt(e.target.value) || 0 })}
                data-testid="course-practice-hours-input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="cancel-course-btn">
              Cancelar
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="save-course-btn">
              {initialData ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
