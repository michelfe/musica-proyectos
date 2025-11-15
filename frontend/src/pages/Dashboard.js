import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Button } from '../components/ui/button';
import { Plus, Calendar, Users, BookOpen, GraduationCap } from 'lucide-react';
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
        toast.success('Curso actualizado exitosamente');
      } else {
        await axios.post(`${API}/courses`, courseData);
        toast.success('Curso creado exitosamente');
      }
      loadData();
      setShowCourseDialog(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Error saving course:', error);
      toast.error('Error al guardar el curso');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('¿Está seguro de eliminar este curso?')) return;
    try {
      await axios.delete(`${API}/courses/${courseId}`);
      toast.success('Curso eliminado exitosamente');
      loadData();
    } catch (error) {
      console.error('Error deleting course:', error);
      toast.error('Error al eliminar el curso');
    }
  };

  const handleSaveTeacher = async (teacherData) => {
    try {
      if (editingItem) {
        await axios.put(`${API}/teachers/${editingItem.id}`, teacherData);
        toast.success('Docente actualizado exitosamente');
      } else {
        await axios.post(`${API}/teachers`, teacherData);
        toast.success('Docente creado exitosamente');
      }
      loadData();
      setShowTeacherDialog(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Error saving teacher:', error);
      toast.error('Error al guardar el docente');
    }
  };

  const handleDeleteTeacher = async (teacherId) => {
    if (!window.confirm('¿Está seguro de eliminar este docente?')) return;
    try {
      await axios.delete(`${API}/teachers/${teacherId}`);
      toast.success('Docente eliminado exitosamente');
      loadData();
    } catch (error) {
      console.error('Error deleting teacher:', error);
      toast.error('Error al eliminar el docente');
    }
  };

  const handleSaveCycle = async (cycleData) => {
    try {
      if (editingItem) {
        await axios.put(`${API}/cycles/${editingItem.id}`, cycleData);
        toast.success('Ciclo actualizado exitosamente');
      } else {
        await axios.post(`${API}/cycles`, cycleData);
        toast.success('Ciclo creado exitosamente');
      }
      loadData();
      setShowCycleDialog(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Error saving cycle:', error);
      toast.error('Error al guardar el ciclo');
    }
  };

  const handleDeleteCycle = async (cycleId) => {
    if (!window.confirm('¿Está seguro de eliminar este ciclo?')) return;
    try {
      await axios.delete(`${API}/cycles/${cycleId}`);
      toast.success('Ciclo eliminado exitosamente');
      loadData();
    } catch (error) {
      console.error('Error deleting cycle:', error);
      toast.error('Error al eliminar el ciclo');
    }
  };

  const handleSaveScheduleBlock = async (blockData, skipReload = false) => {
    try {
      // Check if blockData has an id (for drag and drop updates) or use editingItem
      const isUpdate = blockData.id || editingItem;
      const blockId = blockData.id || editingItem?.id;
      
      if (isUpdate && blockId) {
        // Remove id from blockData for the API call
        const { id, created_at, ...updateData } = blockData;
        await axios.put(`${API}/schedule-blocks/${blockId}`, updateData);
        
        if (!skipReload) {
          toast.success('Bloque actualizado exitosamente');
          await loadData();
        } else {
          // For drag and drop, reload after a short delay to allow animation to complete
          setTimeout(async () => {
            await loadData();
          }, 100);
        }
      } else {
        await axios.post(`${API}/schedule-blocks`, blockData);
        toast.success('Bloque creado exitosamente');
        await loadData();
      }
      
      setShowScheduleDialog(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Error saving schedule block:', error);
      
      // Handle conflict errors (409)
      if (error.response && error.response.status === 409) {
        const conflictData = error.response.data;
        
        if (conflictData.detail && conflictData.detail.message) {
          toast.error(conflictData.detail.message, {
            duration: 6000,
            style: {
              background: '#fee2e2',
              color: '#991b1b',
              border: '2px solid #ef4444'
            }
          });
        } else {
          toast.error('Conflicto de horario detectado', {
            duration: 5000
          });
        }
      } else {
        toast.error('Error al guardar el bloque');
      }
    }
  };

  const handleDeleteScheduleBlock = async (blockId) => {
    if (!window.confirm('¿Está seguro de eliminar este bloque?')) return;
    try {
      await axios.delete(`${API}/schedule-blocks/${blockId}`);
      toast.success('Bloque eliminado exitosamente');
      loadData();
    } catch (error) {
      console.error('Error deleting schedule block:', error);
      toast.error('Error al eliminar el bloque');
    }
  };

  const handleEditCourse = (course) => {
    setEditingItem(course);
    setShowCourseDialog(true);
  };

  const handleEditTeacher = (teacher) => {
    setEditingItem(teacher);
    setShowTeacherDialog(true);
  };

  const handleEditCycle = (cycle) => {
    setEditingItem(cycle);
    setShowCycleDialog(true);
  };

  const handleEditScheduleBlock = (block) => {
    setEditingItem(block);
    setShowScheduleDialog(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando datos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100" data-testid="dashboard">
      <Sidebar
        courses={courses}
        teachers={teachers}
        cycles={cycles}
        onAddCourse={() => { setEditingItem(null); setShowCourseDialog(true); }}
        onAddTeacher={() => { setEditingItem(null); setShowTeacherDialog(true); }}
        onAddCycle={() => { setEditingItem(null); setShowCycleDialog(true); }}
        onEditCourse={handleEditCourse}
        onEditTeacher={handleEditTeacher}
        onEditCycle={handleEditCycle}
        onDeleteCourse={handleDeleteCourse}
        onDeleteTeacher={handleDeleteTeacher}
        onDeleteCycle={handleDeleteCycle}
      />
      
      <div className="flex-1 p-6">
        <div className="max-w-[1800px] mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-slate-800 mb-2" data-testid="page-title">
                  Sistema de Horarios Universitarios
                </h1>
                <p className="text-slate-600">Gestiona horarios de clases, docentes y ciclos académicos</p>
              </div>
              <Button
                onClick={() => { setEditingItem(null); setShowScheduleDialog(true); }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
                data-testid="add-schedule-block-btn"
              >
                <Plus className="w-5 h-5" />
                Agregar Bloque
              </Button>
            </div>

            <Tabs defaultValue="cycles" className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-slate-100 p-1 rounded-lg" data-testid="schedule-tabs">
                <TabsTrigger 
                  value="cycles" 
                  className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  data-testid="cycles-tab"
                >
                  <GraduationCap className="w-4 h-4" />
                  Por Ciclos
                </TabsTrigger>
                <TabsTrigger 
                  value="teachers" 
                  className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  data-testid="teachers-tab"
                >
                  <Users className="w-4 h-4" />
                  Por Docente
                </TabsTrigger>
                <TabsTrigger 
                  value="excel" 
                  className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  data-testid="excel-tab"
                >
                  <BookOpen className="w-4 h-4" />
                  Vista Excel
                </TabsTrigger>
                <TabsTrigger 
                  value="conflicts" 
                  className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  data-testid="conflicts-tab"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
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
                  onEditBlock={handleEditScheduleBlock}
                  onDeleteBlock={handleDeleteScheduleBlock}
                  onUpdateBlock={handleSaveScheduleBlock}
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
                  onEditBlock={handleEditScheduleBlock}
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
