import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Button } from '../components/ui/button';
import { Plus, Users, BookOpen, GraduationCap } from 'lucide-react';
import ScheduleView from '../components/ScheduleView';
import TeacherScheduleView from '../components/TeacherScheduleView';
import ExcelView from '../components/ExcelView';
import CourseDialog from '../components/CourseDialog';
import TeacherDialog from '../components/TeacherDialog';
import CycleDialog from '../components/CycleDialog';
import ScheduleBlockDialog from '../components/ScheduleBlockDialog';
import Sidebar from '../components/Sidebar';
import ConflictsView from '../components/ConflictsView';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard() {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [scheduleBlocks, setScheduleBlocks] = useState([]);
  const [selectedCycle, setSelectedCycle] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);
  
  const [showCourseDialog, setShowCourseDialog] = useState(false);
  const [showTeacherDialog, setShowTeacherDialog] = useState(false);
  const [showCycleDialog, setShowCycleDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [coursesRes, teachersRes, cyclesRes, blocksRes, slotsRes] = await Promise.all([
        axios.get(`${API}/courses`),
        axios.get(`${API}/teachers`),
        axios.get(`${API}/cycles`),
        axios.get(`${API}/schedule-blocks`),
        axios.get(`${API}/time-slots`)
      ]);
      
      setCourses(coursesRes.data);
      setTeachers(teachersRes.data);
      setCycles(cyclesRes.data);
      setScheduleBlocks(blocksRes.data);
      setTimeSlots(slotsRes.data);
      
      if (cyclesRes.data.length > 0 && !selectedCycle) {
        setSelectedCycle(cyclesRes.data[0].id);
      }
      if (teachersRes.data.length > 0 && !selectedTeacher) {
        setSelectedTeacher(teachersRes.data[0].id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCourse = async (courseData) => {
    try {
      if (editingItem) {
        await axios.put(`${API}/courses/${editingItem.id}`, courseData);
        toast.success('Curso actualizado');
      } else {
        await axios.post(`${API}/courses`, courseData);
        toast.success('Curso creado');
      }
      await loadData();
      setShowCourseDialog(false);
      setEditingItem(null);
    } catch (error) {
      toast.error('Error al guardar el curso');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('¿Eliminar este curso?')) return;
    try {
      await axios.delete(`${API}/courses/${courseId}`);
      toast.success('Curso eliminado');
      await loadData();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const handleSaveTeacher = async (teacherData) => {
    try {
      if (editingItem) {
        await axios.put(`${API}/teachers/${editingItem.id}`, teacherData);
        toast.success('Docente actualizado');
      } else {
        await axios.post(`${API}/teachers`, teacherData);
        toast.success('Docente creado');
      }
      await loadData();
      setShowTeacherDialog(false);
      setEditingItem(null);
    } catch (error) {
      toast.error('Error al guardar');
    }
  };

  const handleDeleteTeacher = async (teacherId) => {
    if (!window.confirm('¿Eliminar este docente?')) return;
    try {
      await axios.delete(`${API}/teachers/${teacherId}`);
      toast.success('Docente eliminado');
      await loadData();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const handleSaveCycle = async (cycleData) => {
    try {
      if (editingItem) {
        await axios.put(`${API}/cycles/${editingItem.id}`, cycleData);
        toast.success('Ciclo actualizado');
      } else {
        await axios.post(`${API}/cycles`, cycleData);
        toast.success('Ciclo creado');
      }
      await loadData();
      setShowCycleDialog(false);
      setEditingItem(null);
    } catch (error) {
      toast.error('Error al guardar');
    }
  };

  const handleDeleteCycle = async (cycleId) => {
    if (!window.confirm('¿Eliminar este ciclo?')) return;
    try {
      await axios.delete(`${API}/cycles/${cycleId}`);
      toast.success('Ciclo eliminado');
      await loadData();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const handleSaveScheduleBlock = async (blockData) => {
    try {
      const isUpdate = blockData.id || editingItem;
      const blockId = blockData.id || editingItem?.id;
      
      if (isUpdate && blockId) {
        const { id, created_at, ...updateData } = blockData;
        await axios.put(`${API}/schedule-blocks/${blockId}`, updateData);
        toast.success('Bloque actualizado');
      } else {
        await axios.post(`${API}/schedule-blocks`, blockData);
        toast.success('Bloque creado');
      }
      
      await loadData();
      setShowScheduleDialog(false);
      setEditingItem(null);
    } catch (error) {
      if (error.response?.status === 409) {
        const msg = error.response.data?.detail?.message || 'Conflicto de horario';
        toast.error(msg, { duration: 6000 });
      } else {
        toast.error('Error al guardar');
      }
    }
  };

  const handleDeleteScheduleBlock = async (blockId) => {
    if (!window.confirm('¿Eliminar este bloque?')) return;
    try {
      await axios.delete(`${API}/schedule-blocks/${blockId}`);
      toast.success('Bloque eliminado');
      await loadData();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Sidebar
        courses={courses}
        teachers={teachers}
        cycles={cycles}
        onAddCourse={() => { setEditingItem(null); setShowCourseDialog(true); }}
        onAddTeacher={() => { setEditingItem(null); setShowTeacherDialog(true); }}
        onAddCycle={() => { setEditingItem(null); setShowCycleDialog(true); }}
        onEditCourse={(c) => { setEditingItem(c); setShowCourseDialog(true); }}
        onEditTeacher={(t) => { setEditingItem(t); setShowTeacherDialog(true); }}
        onEditCycle={(c) => { setEditingItem(c); setShowCycleDialog(true); }}
        onDeleteCourse={handleDeleteCourse}
        onDeleteTeacher={handleDeleteTeacher}
        onDeleteCycle={handleDeleteCycle}
      />
      
      <div className="flex-1 p-6">
        <div className="max-w-[1800px] mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-slate-800 mb-2">Sistema de Horarios</h1>
                <p className="text-slate-600">Gestiona horarios universitarios</p>
              </div>
              <Button
                onClick={() => { setEditingItem(null); setShowScheduleDialog(true); }}
                className="bg-blue-600 hover:bg-blue-700"
                data-testid="add-schedule-block-btn"
              >
                <Plus className="w-5 h-5 mr-2" />
                Agregar Bloque
              </Button>
            </div>

            <Tabs defaultValue="cycles" className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-slate-100 p-1 rounded-lg">
                <TabsTrigger value="cycles" data-testid="cycles-tab">
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Por Ciclos
                </TabsTrigger>
                <TabsTrigger value="teachers" data-testid="teachers-tab">
                  <Users className="w-4 h-4 mr-2" />
                  Por Docente
                </TabsTrigger>
                <TabsTrigger value="excel" data-testid="excel-tab">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Vista Excel
                </TabsTrigger>
                <TabsTrigger value="conflicts" data-testid="conflicts-tab">
                  Conflictos
                </TabsTrigger>
              </TabsList>

              <TabsContent value="cycles" className="mt-6">
                <ScheduleView
                  cycles={cycles}
                  selectedCycle={selectedCycle}
                  setSelectedCycle={setSelectedCycle}
                  scheduleBlocks={scheduleBlocks}
                  courses={courses}
                  teachers={teachers}
                  timeSlots={timeSlots}
                  onEditBlock={(b) => { setEditingItem(b); setShowScheduleDialog(true); }}
                  onDeleteBlock={handleDeleteScheduleBlock}
                />
              </TabsContent>

              <TabsContent value="teachers" className="mt-6">
                <TeacherScheduleView
                  teachers={teachers}
                  selectedTeacher={selectedTeacher}
                  setSelectedTeacher={setSelectedTeacher}
                  scheduleBlocks={scheduleBlocks}
                  courses={courses}
                  cycles={cycles}
                  timeSlots={timeSlots}
                  onEditBlock={(b) => { setEditingItem(b); setShowScheduleDialog(true); }}
                  onDeleteBlock={handleDeleteScheduleBlock}
                />
              </TabsContent>

              <TabsContent value="excel" className="mt-6">
                <ExcelView
                  scheduleBlocks={scheduleBlocks}
                  courses={courses}
                  teachers={teachers}
                  cycles={cycles}
                  timeSlots={timeSlots}
                />
              </TabsContent>

              <TabsContent value="conflicts" className="mt-6">
                <ConflictsView
                  courses={courses}
                  teachers={teachers}
                  cycles={cycles}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <CourseDialog
        open={showCourseDialog}
        onOpenChange={setShowCourseDialog}
        onSave={handleSaveCourse}
        initialData={editingItem}
      />

      <TeacherDialog
        open={showTeacherDialog}
        onOpenChange={setShowTeacherDialog}
        onSave={handleSaveTeacher}
        initialData={editingItem}
      />

      <CycleDialog
        open={showCycleDialog}
        onOpenChange={setShowCycleDialog}
        onSave={handleSaveCycle}
        initialData={editingItem}
      />

      <ScheduleBlockDialog
        open={showScheduleDialog}
        onOpenChange={setShowScheduleDialog}
        onSave={handleSaveScheduleBlock}
        initialData={editingItem}
        courses={courses}
        teachers={teachers}
        cycles={cycles}
        timeSlots={timeSlots}
      />
    </div>
  );
}
