import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Edit2, Trash2 } from 'lucide-react';
import { Button } from './ui/button';

const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

export default function TeacherScheduleView({
  teachers,
  selectedTeacher,
  setSelectedTeacher,
  scheduleBlocks,
  courses,
  cycles,
  timeSlots,
  onEditBlock,
  onDeleteBlock
}) {
  const selectedTeacherData = teachers.find(t => t.id === selectedTeacher);
  const teacherBlocks = scheduleBlocks.filter(block => block.teacher_id === selectedTeacher);

  const getCourse = (courseId) => courses.find(c => c.id === courseId);
  const getCycle = (cycleId) => cycles.find(c => c.id === cycleId);

  // Filter only non-break slots for display
  const displaySlots = timeSlots.filter(slot => !slot.is_break);
  const lunchSlot = timeSlots.find(slot => slot.is_lunch);

  // Check if a block crosses lunch time
  const blockCrossesLunch = (block) => {
    if (!lunchSlot) return false;
    const blockStart = block.start_time;
    const blockEnd = block.end_time;
    const lunchStart = lunchSlot.start;
    const lunchEnd = lunchSlot.end;
    return blockStart < lunchEnd && blockEnd > lunchStart;
  };

  // Split blocks that cross lunch into two parts
  const splitBlocksForLunch = (blocks) => {
    const result = [];
    blocks.forEach(block => {
      if (blockCrossesLunch(block)) {
        const lunchStart = lunchSlot.start;
        const lunchEnd = lunchSlot.end;
        
        if (block.start_time < lunchStart) {
          result.push({
            ...block,
            id: block.id + '_before_lunch',
            originalId: block.id,
            end_time: lunchStart,
            isPartial: true,
            partLabel: 'antes almuerzo'
          });
        }
        
        if (block.end_time > lunchEnd) {
          result.push({
            ...block,
            id: block.id + '_after_lunch',
            originalId: block.id,
            start_time: lunchEnd,
            isPartial: true,
            partLabel: 'después almuerzo'
          });
        }
      } else {
        result.push(block);
      }
    });
    return result;
  };

  const splitTeacherBlocks = splitBlocksForLunch(teacherBlocks);

  // Calculate how many slots a block spans
  const calculateBlockSpan = (block) => {
    const startIdx = displaySlots.findIndex(slot => slot.start === block.start_time);
    let endIdx = displaySlots.findIndex(slot => slot.end === block.end_time);
    
    if (endIdx === -1) {
      endIdx = displaySlots.findIndex((slot, idx) => {
        const nextSlot = displaySlots[idx + 1];
        return slot.end <= block.end_time && (!nextSlot || nextSlot.start >= block.end_time);
      });
    }
    
    if (startIdx === -1 || endIdx === -1) return 1;
    return endIdx - startIdx + 1;
  };

  // Check if a block is in the middle of another block
  const isBlockInMiddle = (day, time) => {
    return splitTeacherBlocks.some(block => {
      if (block.day !== day || block.start_time === time) return false;
      const startIdx = displaySlots.findIndex(slot => slot.start === block.start_time);
      let endIdx = displaySlots.findIndex(slot => slot.end === block.end_time);
      if (endIdx === -1) {
        endIdx = displaySlots.findIndex((slot, idx) => {
          const nextSlot = displaySlots[idx + 1];
          return slot.end <= block.end_time && (!nextSlot || nextSlot.start >= block.end_time);
        });
      }
      const currentIdx = displaySlots.findIndex(slot => slot.start === time);
      return currentIdx > startIdx && currentIdx <= endIdx;
    });
  };

  const getBlocksForSlot = (day, time) => {
    return splitTeacherBlocks.filter(block => 
      block.day === day && block.start_time === time
    );
  };

  if (teachers.length === 0) {
    return (
      <div className="text-center py-12" data-testid="no-teachers-message">
        <p className="text-slate-600 text-lg mb-4">No hay docentes creados</p>
        <p className="text-slate-500">Crea un docente desde el panel lateral para comenzar</p>
      </div>
    );
  }

  return (
    <div data-testid="teacher-schedule-view">
      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-700 mb-2">Seleccionar Docente</label>
        <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
          <SelectTrigger className="w-full max-w-md" data-testid="teacher-selector">
            <SelectValue />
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

      {selectedTeacherData && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="font-semibold text-green-900">{selectedTeacherData.name}</h3>
          {selectedTeacherData.email && (
            <p className="text-sm text-green-700">{selectedTeacherData.email}</p>
          )}
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <div className="schedule-grid" style={{ minWidth: '1200px' }}>
          {/* Header Row */}
          <div className="schedule-header">Hora</div>
          {DAYS.map((day) => (
            <div key={day} className="schedule-header">
              {day.charAt(0).toUpperCase() + day.slice(1)}
            </div>
          ))}

          {/* Time Slots */}
          {displaySlots.map((slot, idx) => (
            <React.Fragment key={`slot-${idx}`}>
              <div className={`time-cell ${
                slot.is_lunch ? 'lunch-cell' : ''
              }`}>
                <div className="text-xs font-semibold">{slot.start}</div>
                <div className="text-xs">{slot.end}</div>
                {slot.is_lunch && <div className="text-xs mt-1">Almuerzo</div>}
              </div>
              
              {DAYS.map((day) => {
                const blocks = getBlocksForSlot(day, slot.start);
                const isMiddle = isBlockInMiddle(day, slot.start);
                
                return (
                  <div 
                    key={`${day}-${slot.start}`}
                    className={`schedule-cell ${
                      slot.is_lunch ? 'lunch-cell' : ''
                    } ${isMiddle ? 'pointer-events-none' : ''}`}
                    data-testid={`teacher-cell-${day}-${slot.start}`}
                    style={{ position: 'relative' }}
                  >
                    {!isMiddle && blocks.map((block) => {
                      const course = getCourse(block.course_id);
                      const cycle = getCycle(block.cycle_id);
                      const rowSpan = calculateBlockSpan(block);
                      
                      return (
                        <div
                          key={block.id}
                          className="schedule-block group relative"
                          style={{ 
                            backgroundColor: course?.color || '#3b82f6',
                            color: '#ffffff',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: rowSpan > 1 ? `calc(${rowSpan * 100}% + ${(rowSpan - 1) * 1}px)` : '100%',
                            zIndex: 1
                          }}
                          data-testid={`teacher-block-${block.id}`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="block-course">{course?.code}</div>
                              <div className="block-type">{block.type}</div>
                              {block.isPartial && <div className="text-xs opacity-75">({block.partLabel})</div>}
                              <div className="block-teacher text-xs">{cycle?.name}</div>
                              {block.classroom && (
                                <div className="block-teacher">{block.classroom}</div>
                              )}
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0 hover:bg-white/20"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const originalBlock = block.originalId 
                                    ? scheduleBlocks.find(b => b.id === block.originalId) 
                                    : block;
                                  onEditBlock(originalBlock);
                                }}
                                data-testid={`edit-teacher-block-${block.id}`}
                              >
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0 hover:bg-white/20"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteBlock(block.originalId || block.id);
                                }}
                                data-testid={`delete-teacher-block-${block.id}`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
