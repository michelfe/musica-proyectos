import React from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui/button';

const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

export default function ExcelView({
  scheduleBlocks,
  courses,
  teachers,
  cycles,
  timeSlots
}) {
  const getCourse = (courseId) => courses.find(c => c.id === courseId);
  const getTeacher = (teacherId) => teachers.find(t => t.id === teacherId);
  const getCycle = (cycleId) => cycles.find(c => c.id === cycleId);

  const exportToCSV = () => {
    const headers = ['Ciclo', 'Carrera', 'Curso', 'Código', 'Tipo', 'Docente', 'Día', 'Hora Inicio', 'Hora Fin', 'Aula', 'Bloque'];
    const rows = scheduleBlocks.map(block => {
      const course = getCourse(block.course_id);
      const teacher = getTeacher(block.teacher_id);
      const cycle = getCycle(block.cycle_id);
      
      return [
        cycle?.name || '',
        cycle?.career || '',
        course?.name || '',
        course?.code || '',
        block.type,
        teacher?.name || '',
        block.day,
        block.start_time,
        block.end_time,
        block.classroom || '',
        block.block_name
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `horarios_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div data-testid="excel-view">
      <div className="mb-4 flex justify-end">
        <Button
          onClick={exportToCSV}
          className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
          data-testid="export-csv-btn"
        >
          <Download className="w-4 h-4" />
          Exportar a CSV
        </Button>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full border-collapse" style={{ minWidth: '1400px' }}>
          <thead>
            <tr className="bg-slate-800 text-white">
              <th className="p-3 text-left border border-slate-700">Ciclo</th>
              <th className="p-3 text-left border border-slate-700">Carrera</th>
              <th className="p-3 text-left border border-slate-700">Curso</th>
              <th className="p-3 text-left border border-slate-700">Código</th>
              <th className="p-3 text-left border border-slate-700">Tipo</th>
              <th className="p-3 text-left border border-slate-700">Docente</th>
              <th className="p-3 text-left border border-slate-700">Día</th>
              <th className="p-3 text-left border border-slate-700">Hora Inicio</th>
              <th className="p-3 text-left border border-slate-700">Hora Fin</th>
              <th className="p-3 text-left border border-slate-700">Aula</th>
              <th className="p-3 text-left border border-slate-700">Bloque</th>
            </tr>
          </thead>
          <tbody>
            {scheduleBlocks.length === 0 ? (
              <tr>
                <td colSpan="11" className="p-8 text-center text-slate-500">
                  No hay bloques de horario creados
                </td>
              </tr>
            ) : (
              scheduleBlocks.map((block, idx) => {
                const course = getCourse(block.course_id);
                const teacher = getTeacher(block.teacher_id);
                const cycle = getCycle(block.cycle_id);
                
                return (
                  <tr 
                    key={block.id} 
                    className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
                    data-testid={`excel-row-${block.id}`}
                  >
                    <td className="p-3 border border-slate-200">{cycle?.name || '-'}</td>
                    <td className="p-3 border border-slate-200">{cycle?.career || '-'}</td>
                    <td className="p-3 border border-slate-200">{course?.name || '-'}</td>
                    <td className="p-3 border border-slate-200">
                      <span
                        className="px-2 py-1 rounded text-white text-xs font-medium"
                        style={{ backgroundColor: course?.color || '#3b82f6' }}
                      >
                        {course?.code || '-'}
                      </span>
                    </td>
                    <td className="p-3 border border-slate-200 capitalize">{block.type}</td>
                    <td className="p-3 border border-slate-200">{teacher?.name || '-'}</td>
                    <td className="p-3 border border-slate-200 capitalize">{block.day}</td>
                    <td className="p-3 border border-slate-200">{block.start_time}</td>
                    <td className="p-3 border border-slate-200">{block.end_time}</td>
                    <td className="p-3 border border-slate-200">{block.classroom || '-'}</td>
                    <td className="p-3 border border-slate-200">{block.block_name}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
