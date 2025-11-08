import React from 'react';
import { BookOpen, Users, GraduationCap, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';

export default function Sidebar({
  courses,
  teachers,
  cycles,
  onAddCourse,
  onAddTeacher,
  onAddCycle,
  onEditCourse,
  onEditTeacher,
  onEditCycle,
  onDeleteCourse,
  onDeleteTeacher,
  onDeleteCycle
}) {
  return (
    <div className="w-80 bg-white shadow-xl border-r border-slate-200" data-testid="sidebar">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Gestión</h2>
        
        <ScrollArea className="h-[calc(100vh-120px)]">
          {/* Cursos Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-slate-700">Cursos</h3>
              </div>
              <Button
                size="sm"
                onClick={onAddCourse}
                className="h-8 w-8 p-0 bg-blue-600 hover:bg-blue-700"
                data-testid="add-course-btn"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2" data-testid="courses-list">
              {courses.length === 0 ? (
                <p className="text-sm text-slate-500 italic">No hay cursos</p>
              ) : (
                courses.map((course) => (
                  <div
                    key={course.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    data-testid={`course-item-${course.id}`}
                  >
                    <div className="flex items-center gap-2 flex-1">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: course.color }}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-800">{course.code}</p>
                        <p className="text-xs text-slate-600 truncate">{course.name}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEditCourse(course)}
                        className="h-7 w-7 p-0"
                        data-testid={`edit-course-${course.id}`}
                      >
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteCourse(course.id)}
                        className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        data-testid={`delete-course-${course.id}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Docentes Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-slate-700">Docentes</h3>
              </div>
              <Button
                size="sm"
                onClick={onAddTeacher}
                className="h-8 w-8 p-0 bg-green-600 hover:bg-green-700"
                data-testid="add-teacher-btn"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2" data-testid="teachers-list">
              {teachers.length === 0 ? (
                <p className="text-sm text-slate-500 italic">No hay docentes</p>
              ) : (
                teachers.map((teacher) => (
                  <div
                    key={teacher.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    data-testid={`teacher-item-${teacher.id}`}
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{teacher.name}</p>
                      {teacher.email && (
                        <p className="text-xs text-slate-600 truncate">{teacher.email}</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEditTeacher(teacher)}
                        className="h-7 w-7 p-0"
                        data-testid={`edit-teacher-${teacher.id}`}
                      >
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteTeacher(teacher.id)}
                        className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        data-testid={`delete-teacher-${teacher.id}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Ciclos Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-slate-700">Ciclos</h3>
              </div>
              <Button
                size="sm"
                onClick={onAddCycle}
                className="h-8 w-8 p-0 bg-purple-600 hover:bg-purple-700"
                data-testid="add-cycle-btn"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2" data-testid="cycles-list">
              {cycles.length === 0 ? (
                <p className="text-sm text-slate-500 italic">No hay ciclos</p>
              ) : (
                cycles.map((cycle) => (
                  <div
                    key={cycle.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    data-testid={`cycle-item-${cycle.id}`}
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{cycle.name}</p>
                      <p className="text-xs text-slate-600 truncate">{cycle.career}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEditCycle(cycle)}
                        className="h-7 w-7 p-0"
                        data-testid={`edit-cycle-${cycle.id}`}
                      >
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteCycle(cycle.id)}
                        className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        data-testid={`delete-cycle-${cycle.id}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
