import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, Users, Building2, Clock, XCircle } from 'lucide-react';
import { Button } from './ui/button';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ConflictsView({ courses, teachers, cycles }) {
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalConflicts, setTotalConflicts] = useState(0);

  useEffect(() => {
    loadConflicts();
  }, []);

  const loadConflicts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/conflicts`);
      setConflicts(response.data.conflicts || []);
      setTotalConflicts(response.data.total_conflicts || 0);
    } catch (error) {
      console.error('Error loading conflicts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCourse = (courseId) => courses.find(c => c.id === courseId);
  const getTeacher = (teacherId) => teachers.find(t => t.id === teacherId);
  const getCycle = (cycleId) => cycles.find(c => c.id === cycleId);

  const getConflictIcon = (type) => {
    if (type.includes('teacher')) {
      return <Users className="w-5 h-5 text-red-600" />;
    }
    if (type.includes('classroom')) {
      return <Building2 className="w-5 h-5 text-orange-600" />;
    }
    return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
  };

  const getConflictColor = (type) => {
    if (type.includes('teacher')) return 'border-red-200 bg-red-50';
    if (type.includes('classroom')) return 'border-orange-200 bg-orange-50';
    return 'border-yellow-200 bg-yellow-50';
  };

  const getConflictBadge = (type) => {
    if (type.includes('teacher')) {
      return (
        <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold flex items-center gap-1">
          <Users className="w-3 h-3" />
          Conflicto de Docente
        </span>
      );
    }
    if (type.includes('classroom')) {
      return (
        <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-semibold flex items-center gap-1">
          <Building2 className="w-3 h-3" />
          Conflicto de Aula
        </span>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12" data-testid="conflicts-loading">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Analizando conflictos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="conflicts-view">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <AlertTriangle className="w-7 h-7 text-orange-600" />
              Detección de Conflictos
            </h2>
            <p className="text-gray-600 mt-1">
              Sistema automático de detección de choques de horarios
            </p>
          </div>
          <Button
            onClick={loadConflicts}
            className="bg-blue-600 hover:bg-blue-700"
            data-testid="refresh-conflicts-btn"
          >
            Actualizar
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg border border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-600 text-sm font-medium">Total Conflictos</p>
                <p className="text-3xl font-bold text-red-700">{totalConflicts}</p>
              </div>
              <AlertTriangle className="w-10 h-10 text-red-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-600 text-sm font-medium">Conflictos de Aula</p>
                <p className="text-3xl font-bold text-orange-700">
                  {conflicts.filter(c => c.type.includes('classroom')).length}
                </p>
              </div>
              <Building2 className="w-10 h-10 text-orange-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg border border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-600 text-sm font-medium">Conflictos de Docente</p>
                <p className="text-3xl font-bold text-red-700">
                  {conflicts.filter(c => c.type.includes('teacher')).length}
                </p>
              </div>
              <Users className="w-10 h-10 text-red-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Conflicts List */}
      {totalConflicts === 0 ? (
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-green-800 mb-2">¡Sin Conflictos!</h3>
          <p className="text-green-700">
            No se detectaron conflictos de horarios en el sistema. Todos los horarios están correctamente organizados.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {conflicts.map((conflict, index) => {
            const course1 = getCourse(conflict.block1.course_id);
            const course2 = getCourse(conflict.block2.course_id);
            const teacher1 = getTeacher(conflict.block1.teacher_id);
            const teacher2 = getTeacher(conflict.block2.teacher_id);
            const cycle = getCycle(conflict.block1.cycle_id);

            return (
              <div
                key={index}
                className={`border-2 rounded-lg p-5 ${getConflictColor(conflict.type)}`}
                data-testid={`conflict-${index}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getConflictIcon(conflict.type)}
                    <div>
                      <h3 className="font-bold text-gray-900">
                        Conflicto #{index + 1}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {cycle?.name} - {conflict.day.charAt(0).toUpperCase() + conflict.day.slice(1)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {conflict.type.map((t, i) => (
                      <div key={i}>{getConflictBadge([t])}</div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Block 1 */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-3">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: course1?.color || '#3b82f6' }}
                      />
                      <span className="font-semibold text-gray-900">{course1?.code}</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="text-gray-700">
                        <strong>Curso:</strong> {course1?.name}
                      </p>
                      <p className="text-gray-700">
                        <strong>Docente:</strong> {teacher1?.name}
                      </p>
                      <p className="text-gray-700">
                        <strong>Tipo:</strong> {conflict.block1.type}
                      </p>
                      <p className="text-gray-700 flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {conflict.block1.start_time} - {conflict.block1.end_time}
                      </p>
                      {conflict.block1.classroom && (
                        <p className="text-gray-700 flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          {conflict.block1.classroom}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Block 2 */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-3">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: course2?.color || '#10b981' }}
                      />
                      <span className="font-semibold text-gray-900">{course2?.code}</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="text-gray-700">
                        <strong>Curso:</strong> {course2?.name}
                      </p>
                      <p className="text-gray-700">
                        <strong>Docente:</strong> {teacher2?.name}
                      </p>
                      <p className="text-gray-700">
                        <strong>Tipo:</strong> {conflict.block2.type}
                      </p>
                      <p className="text-gray-700 flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {conflict.block2.start_time} - {conflict.block2.end_time}
                      </p>
                      {conflict.block2.classroom && (
                        <p className="text-gray-700 flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          {conflict.block2.classroom}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Conflict Details */}
                <div className="mt-4 p-3 bg-white rounded border border-gray-200">
                  <p className="text-sm font-medium text-gray-900 mb-2">
                    <XCircle className="w-4 h-4 inline mr-1 text-red-600" />
                    Detalles del Conflicto:
                  </p>
                  <ul className="text-sm text-gray-700 space-y-1 ml-5">
                    {conflict.type.includes('teacher') && (
                      <li className="list-disc">
                        El docente <strong>{teacher1?.name}</strong> tiene dos clases al mismo tiempo
                      </li>
                    )}
                    {conflict.type.includes('classroom') && (
                      <li className="list-disc">
                        El aula <strong>{conflict.classroom}</strong> está ocupada por dos cursos simultáneamente
                      </li>
                    )}
                    <li className="list-disc">
                      Solapamiento de horario: <strong>{conflict.time_overlap}</strong>
                    </li>
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
