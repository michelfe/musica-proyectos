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

export default function CycleDialog({ open, onOpenChange, onSave, initialData }) {
  const [formData, setFormData] = useState({
    name: '',
    career: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        name: '',
        career: ''
      });
    }
  }, [initialData, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="cycle-dialog">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Editar Ciclo' : 'Nuevo Ciclo'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Nombre del Ciclo</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Ciclo 2024-1"
              required
              data-testid="cycle-name-input"
            />
          </div>
          <div>
            <Label htmlFor="career">Carrera</Label>
            <Input
              id="career"
              value={formData.career}
              onChange={(e) => setFormData({ ...formData, career: e.target.value })}
              placeholder="Ej: Ingeniería de Sistemas"
              required
              data-testid="cycle-career-input"
            />
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="cancel-cycle-btn">
              Cancelar
            </Button>
            <Button type="submit" className="bg-purple-600 hover:bg-purple-700" data-testid="save-cycle-btn">
              {initialData ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
