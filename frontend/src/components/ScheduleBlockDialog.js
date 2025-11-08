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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const TYPES = ['teoria', 'practica'];

export default function ScheduleBlockDialog({ 
  open, 
  onOpenChange, 
  onSave, 
  initialData,
  courses,
  teachers,
  cycles,
  timeSlots
}) {
  const [formData, setFormData] = useState({
    course_id: '',
    block_name: '',
    type: 'teoria',
    teacher_id: '',
    day: 'lunes',
    start_time: '',
    end_time: '',
    cycle_id: '',
    classroom: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        course_id: courses[0]?.id || '',
        block_name: '',
        type: 'teoria',
        teacher_id: teachers[0]?.id || '',
        day: 'lunes',
        start_time: '',
        end_time: '',
        cycle_id: cycles[0]?.id || '',
        classroom: ''
      });
    }
  }, [initialData, open, courses, teachers, cycles]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const academicSlots = timeSlots.filter(slot => !slot.is_break && !slot.is_lunch);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" data-testid="schedule-block-dialog">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Editar Bloque de Horario' : 'Nuevo Bloque de Horario'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="course_id">Curso</Label>
              <Select
                value={formData.course_id}
                onValueChange={(value) => setFormData({ ...formData, course_id: value })}
              >
                <SelectTrigger data-testid="course-select">
                  <SelectValue placeholder="Seleccionar curso" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.code} - {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="block_name">Nombre del Bloque</Label>
              <Input
                id="block_name"
                value={formData.block_name}
                onChange={(e) => setFormData({ ...formData, block_name: e.target.value })}
                placeholder="Ej: Bloque A"
                required
                data-testid="block-name-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="type">Tipo</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger data-testid="type-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="teacher_id">Docente</Label>
              <Select
                value={formData.teacher_id}
                onValueChange={(value) => setFormData({ ...formData, teacher_id: value })}
              >
                <SelectTrigger data-testid="teacher-select">
                  <SelectValue placeholder="Seleccionar docente" />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cycle_id">Ciclo</Label>
              <Select
                value={formData.cycle_id}
                onValueChange={(value) => setFormData({ ...formData, cycle_id: value })}
              >
                <SelectTrigger data-testid="cycle-select">
                  <SelectValue placeholder="Seleccionar ciclo" />
                </SelectTrigger>
                <SelectContent>
                  {cycles.map((cycle) => (
                    <SelectItem key={cycle.id} value={cycle.id}>
                      {cycle.name} - {cycle.career}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="classroom">Aula (Opcional)</Label>
              <Input
                id="classroom"
                value={formData.classroom || ''}
                onChange={(e) => setFormData({ ...formData, classroom: e.target.value })}
                placeholder="Ej: Aula 101"
                data-testid="classroom-input"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="day">Día</Label>
            <Select
              value={formData.day}
              onValueChange={(value) => setFormData({ ...formData, day: value })}
            >
              <SelectTrigger data-testid="day-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DAYS.map((day) => (
                  <SelectItem key={day} value={day}>
                    {day.charAt(0).toUpperCase() + day.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_time">Hora de Inicio</Label>
              <Select
                value={formData.start_time}
                onValueChange={(value) => setFormData({ ...formData, start_time: value })}
              >
                <SelectTrigger data-testid="start-time-select">
                  <SelectValue placeholder="Seleccionar hora" />
                </SelectTrigger>
                <SelectContent>
                  {academicSlots.map((slot) => (
                    <SelectItem key={slot.start} value={slot.start}>
                      {slot.start}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="end_time">Hora de Fin</Label>
              <Select
                value={formData.end_time}
                onValueChange={(value) => setFormData({ ...formData, end_time: value })}
              >
                <SelectTrigger data-testid="end-time-select">
                  <SelectValue placeholder="Seleccionar hora" />
                </SelectTrigger>
                <SelectContent>
                  {academicSlots.map((slot) => (
                    <SelectItem key={slot.end} value={slot.end}>
                      {slot.end}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="cancel-schedule-block-btn">
              Cancelar
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="save-schedule-block-btn">
              {initialData ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
