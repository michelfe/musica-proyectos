import React, { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Edit2, Trash2, GripVertical } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useDraggable, useDroppable } from '@dnd-kit/core';

const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

export default function ScheduleView({
  cycles,
  selectedCycle,
  setSelectedCycle,
  scheduleBlocks,
  courses,
  teachers,
  timeSlots,
  onEditBlock,
  onDeleteBlock,
  onUpdateBlock
}) {
  const [activeId, setActiveId] = useState(null);
  const [draggedBlock, setDraggedBlock] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const selectedCycleData = cycles.find(c => c.id === selectedCycle);
  const cycleBlocks = scheduleBlocks.filter(block => block.cycle_id === selectedCycle);

  const getCourse = (courseId) => courses.find(c => c.id === courseId);
  const getTeacher = (teacherId) => teachers.find(t => t.id === teacherId);

  // Filter only non-break slots for display
  const displaySlots = timeSlots.filter(slot => !slot.is_break);
  const lunchSlot = timeSlots.find(slot => slot.is_lunch);

  // Check if a block crosses lunch time
  const blockCrossesLunch = (block) => {
    if (!lunchSlot) return false;
    // Check if block overlaps with lunch time (not just crosses it completely)
    const blockStart = block.start_time;
    const blockEnd = block.end_time;
    const lunchStart = lunchSlot.start;
    const lunchEnd = lunchSlot.end;
    
    // Block crosses lunch if it starts before lunch ends AND ends after lunch starts
    return blockStart < lunchEnd && blockEnd > lunchStart;
  };

  // Split blocks that cross lunch into two parts
  const splitBlocksForLunch = (blocks) => {
    const result = [];
    blocks.forEach(block => {
      if (blockCrossesLunch(block)) {
        // Only show the parts that don't overlap with lunch
        const lunchStart = lunchSlot.start;
        const lunchEnd = lunchSlot.end;
        
        // Part before lunch (if it starts before lunch)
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
        
        // Part after lunch (if it ends after lunch)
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

  // Apply split to all blocks
  const splitCycleBlocks = splitBlocksForLunch(cycleBlocks);

  // Calculate how many slots a block spans
  const calculateBlockSpan = (block) => {
    const startIdx = displaySlots.findIndex(slot => slot.start === block.start_time);
    // Find the slot where the block ends (the slot that starts at or before block.end_time and ends at or after)
    let endIdx = displaySlots.findIndex(slot => slot.end === block.end_time);
    
    // If exact match not found, find the slot that contains the end time
    if (endIdx === -1) {
      endIdx = displaySlots.findIndex((slot, idx) => {
        const nextSlot = displaySlots[idx + 1];
        return slot.end <= block.end_time && (!nextSlot || nextSlot.start >= block.end_time);
      });
    }
    
    if (startIdx === -1 || endIdx === -1) return 1;
    return endIdx - startIdx + 1;
  };

  // Check if a block is in the middle of another block (should be hidden)
  const isBlockInMiddle = (day, time) => {
    return splitCycleBlocks.some(block => {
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
    return splitCycleBlocks.filter(block => 
      block.day === day && block.start_time === time
    );
  };

  const academicSlots = timeSlots.filter(slot => !slot.is_break && !slot.is_lunch);
  const breakSlots = timeSlots.filter(slot => slot.is_break);

  // Drag and drop handlers
  const handleDragStart = (event) => {
    const blockId = event.active.id;
    // Find the original block (not split)
    const block = cycleBlocks.find(b => b.id === blockId);
    setActiveId(blockId);
    setDraggedBlock(block);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    
    // Clear drag state immediately to prevent React errors
    setActiveId(null);
    setDraggedBlock(null);
    
    if (over && active.id !== over.id) {
      const [day, time] = over.id.split('_');
      const blockToMove = cycleBlocks.find(b => b.id === active.id);
      
      if (blockToMove) {
        // Calculate time difference to maintain block duration
        const startIdx = displaySlots.findIndex(slot => slot.start === blockToMove.start_time);
        let endIdx = displaySlots.findIndex(slot => slot.end === blockToMove.end_time);
        if (endIdx === -1) {
          endIdx = displaySlots.findIndex((slot, idx) => {
            const nextSlot = displaySlots[idx + 1];
            return slot.end <= blockToMove.end_time && (!nextSlot || nextSlot.start >= blockToMove.end_time);
          });
        }
        const duration = endIdx - startIdx + 1;
        
        const newStartIdx = displaySlots.findIndex(slot => slot.start === time);
        const newEndIdx = Math.min(newStartIdx + duration - 1, displaySlots.length - 1);
        
        const updatedBlock = {
          ...blockToMove,
          day: day,
          start_time: displaySlots[newStartIdx]?.start || time,
          end_time: displaySlots[newEndIdx]?.end || displaySlots[newStartIdx]?.end || time
        };
        
        try {
          // Pass skipReload flag to allow delayed reload
          await onUpdateBlock(updatedBlock, true);
          toast.success('Bloque movido exitosamente');
        } catch (error) {
          console.error('Error updating block:', error);
          toast.error('Error al mover el bloque');
        }
      }
    }
  };

  const handleDragCancel = () => {
    setActiveId(null);
    setDraggedBlock(null);
  };

  // Draggable Block Component  
  const DraggableBlock = ({ block, children }) => {
    // Use originalId for partial blocks, regular id for complete blocks
    const blockId = block.isPartial ? block.originalId : block.id;
    
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
      id: blockId,
      disabled: false // Always allow dragging
    });

    const style = transform ? {
      transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      opacity: isDragging ? 0.5 : 1,
      cursor: 'grab'
    } : {
      cursor: 'grab'
    };

    return (
      <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
        {children}
      </div>
    );
  };

  // Droppable Cell Component
  const DroppableCell = ({ day, time, children, className, style }) => {
    const { setNodeRef, isOver } = useDroppable({
      id: `${day}_${time}`
    });

    return (
      <div 
        ref={setNodeRef}
        className={`${className} ${isOver ? 'bg-blue-50 border-2 border-blue-400' : ''}`}
        style={style}
        data-testid={`cell-${day}-${time}`}
      >
        {children}
      </div>
    );
  };

  if (cycles.length === 0) {
    return (
      <div className="text-center py-12" data-testid="no-cycles-message">
        <p className="text-slate-600 text-lg mb-4">No hay ciclos creados</p>
        <p className="text-slate-500">Crea un ciclo desde el panel lateral para comenzar</p>
      </div>
    );
  }

  return (
    <DndContext
      key={selectedCycle}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div data-testid="schedule-view">
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">Seleccionar Ciclo/Carrera</label>
          <Select value={selectedCycle} onValueChange={setSelectedCycle}>
            <SelectTrigger className="w-full max-w-md" data-testid="cycle-selector">
              <SelectValue />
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

        {selectedCycleData && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-900">{selectedCycleData.name}</h3>
            <p className="text-sm text-blue-700">{selectedCycleData.career}</p>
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
          {timeSlots.filter(slot => !slot.is_break).map((slot, idx) => (
            <React.Fragment key={idx}>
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
                  <DroppableCell
                    key={`${day}-${slot.start}`}
                    day={day}
                    time={slot.start}
                    className={`schedule-cell ${
                      slot.is_lunch ? 'lunch-cell' : ''
                    } ${isMiddle ? 'pointer-events-none' : ''}`}
                    style={{ position: 'relative' }}
                  >
                    {!isMiddle && blocks.map((block) => {
                      const course = getCourse(block.course_id);
                      const teacher = getTeacher(block.teacher_id);
                      const rowSpan = calculateBlockSpan(block);
                      
                      // Hide block if it's being dragged
                      const blockIdToCheck = block.isPartial ? block.originalId : block.id;
                      const isBeingDragged = activeId === blockIdToCheck;
                      
                      if (isBeingDragged) return null;
                      
                      return (
                        <DraggableBlock key={block.id} block={block}>
                          <div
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
                            data-testid={`schedule-block-${block.id}`}
                          >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-1">
                                <GripVertical className="w-3 h-3 opacity-50" />
                                <div className="block-course">{course?.code}</div>
                              </div>
                              <div className="block-type">{block.type}</div>
                              {block.isPartial && <div className="text-xs opacity-75">({block.partLabel})</div>}
                              <div className="block-teacher">{teacher?.name}</div>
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
                                  onEditBlock(block.originalId ? scheduleBlocks.find(b => b.id === block.originalId) : block);
                                }}
                                data-testid={`edit-block-${block.id}`}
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
                                data-testid={`delete-block-${block.id}`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                        </DraggableBlock>
                      );
                    })}
                  </DroppableCell>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      <DragOverlay>
        {activeId && draggedBlock ? (
          <div
            className="schedule-block"
            style={{ 
              backgroundColor: getCourse(draggedBlock.course_id)?.color || '#3b82f6',
              color: '#ffffff',
              padding: '6px',
              borderRadius: '6px',
              opacity: 0.9,
              cursor: 'grabbing'
            }}
          >
            <div className="block-course">{getCourse(draggedBlock.course_id)?.code}</div>
            <div className="block-type">{draggedBlock.type}</div>
          </div>
        ) : null}
      </DragOverlay>
    </div>
    </DndContext>
  );
}
