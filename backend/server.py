from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

# Período Académico (2025-1, 2025-2, etc.)
class AcademicPeriod(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str  # "2025-1", "2025-2"
    year: int
    semester: int  # 1 o 2
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AcademicPeriodCreate(BaseModel):
    name: str
    year: int
    semester: int
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    is_active: bool = True

# Carrera/Programa (DTPs CAMD, DTPs CPUU, DTCs, etc.)
class Career(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str  # "DTPS-CAMD", "DTPS-CPUU"
    name: str  # "Comunicación Audiovisual en Medios Digitales"
    color: str = "#3b82f6"  # Color para identificar en el horario
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CareerCreate(BaseModel):
    code: str
    name: str
    color: str = "#3b82f6"

# Ciclo Académico (1er Ciclo, 2do Ciclo, etc.)
class AcademicCycle(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    career_id: str
    cycle_number: int  # 1, 2, 3, ..., 10
    section: Optional[str] = None  # "A", "B", "C", None
    module: Optional[str] = None  # "Módulo 1", "Módulo 2"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AcademicCycleCreate(BaseModel):
    career_id: str
    cycle_number: int
    section: Optional[str] = None
    module: Optional[str] = None

# Aula
class Classroom(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str  # "Aula 101", "Lab 201"
    name: str
    capacity: Optional[int] = None
    building: Optional[str] = None
    floor: Optional[str] = None
    equipment: Optional[str] = None  # "Proyector, Pizarra Digital"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ClassroomCreate(BaseModel):
    code: str
    name: str
    capacity: Optional[int] = None
    building: Optional[str] = None
    floor: Optional[str] = None
    equipment: Optional[str] = None

class Course(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str
    name: str
    color: str = "#3b82f6"
    theory_hours: int = 0
    practice_hours: int = 0
    career_id: Optional[str] = None  # Ahora curso puede estar asociado a una carrera
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CourseCreate(BaseModel):
    code: str
    name: str
    color: str = "#3b82f6"
    theory_hours: int = 0
    practice_hours: int = 0
    career_id: Optional[str] = None

class Teacher(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TeacherCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None

# Ciclo (LEGACY - mantener por compatibilidad pero deprecar)
class Cycle(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    career: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CycleCreate(BaseModel):
    name: str
    career: str

# ScheduleBlock actualizado con nuevos campos
class ScheduleBlock(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    course_id: str
    block_name: str
    type: str  # "teoria" o "practica"
    teacher_id: str
    day: str
    start_time: str
    end_time: str
    # Nuevos campos
    period_id: Optional[str] = None  # Período académico
    career_id: Optional[str] = None  # Carrera
    academic_cycle_id: Optional[str] = None  # Ciclo académico (1er, 2do, etc.)
    classroom_id: Optional[str] = None  # ID del aula
    # Legacy
    cycle_id: Optional[str] = None  # Mantener por compatibilidad
    classroom: Optional[str] = None  # String del aula (legacy)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ScheduleBlockCreate(BaseModel):
    course_id: str
    block_name: str
    type: str
    teacher_id: str
    day: str
    start_time: str
    end_time: str
    period_id: Optional[str] = None
    career_id: Optional[str] = None
    academic_cycle_id: Optional[str] = None
    classroom_id: Optional[str] = None
    cycle_id: Optional[str] = None  # Legacy
    classroom: Optional[str] = None  # Legacy

class ScheduleBlockUpdate(BaseModel):
    course_id: Optional[str] = None
    block_name: Optional[str] = None
    type: Optional[str] = None
    teacher_id: Optional[str] = None
    day: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    period_id: Optional[str] = None
    career_id: Optional[str] = None
    academic_cycle_id: Optional[str] = None
    classroom_id: Optional[str] = None
    cycle_id: Optional[str] = None
    classroom: Optional[str] = None

class TimeSlot(BaseModel):
    start: str
    end: str
    is_break: bool = False
    is_lunch: bool = False

# ==================== ACADEMIC PERIODS ENDPOINTS ====================

@api_router.post("/periods", response_model=AcademicPeriod)
async def create_period(period: AcademicPeriodCreate):
    period_obj = AcademicPeriod(**period.model_dump())
    doc = period_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.periods.insert_one(doc)
    return period_obj

@api_router.get("/periods", response_model=List[AcademicPeriod])
async def get_periods():
    periods = await db.periods.find({}, {"_id": 0}).to_list(1000)
    for period in periods:
        if isinstance(period['created_at'], str):
            period['created_at'] = datetime.fromisoformat(period['created_at'])
    return periods

@api_router.get("/periods/{period_id}", response_model=AcademicPeriod)
async def get_period(period_id: str):
    period = await db.periods.find_one({"id": period_id}, {"_id": 0})
    if not period:
        raise HTTPException(status_code=404, detail="Period not found")
    if isinstance(period['created_at'], str):
        period['created_at'] = datetime.fromisoformat(period['created_at'])
    return period

@api_router.put("/periods/{period_id}", response_model=AcademicPeriod)
async def update_period(period_id: str, period: AcademicPeriodCreate):
    updated_data = period.model_dump()
    result = await db.periods.update_one(
        {"id": period_id},
        {"$set": updated_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Period not found")
    return await get_period(period_id)

@api_router.delete("/periods/{period_id}")
async def delete_period(period_id: str):
    result = await db.periods.delete_one({"id": period_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Period not found")
    return {"message": "Period deleted successfully"}

# ==================== CAREERS ENDPOINTS ====================

@api_router.post("/careers", response_model=Career)
async def create_career(career: CareerCreate):
    career_obj = Career(**career.model_dump())
    doc = career_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.careers.insert_one(doc)
    return career_obj

@api_router.get("/careers", response_model=List[Career])
async def get_careers():
    careers = await db.careers.find({}, {"_id": 0}).to_list(1000)
    for career in careers:
        if isinstance(career['created_at'], str):
            career['created_at'] = datetime.fromisoformat(career['created_at'])
    return careers

@api_router.get("/careers/{career_id}", response_model=Career)
async def get_career(career_id: str):
    career = await db.careers.find_one({"id": career_id}, {"_id": 0})
    if not career:
        raise HTTPException(status_code=404, detail="Career not found")
    if isinstance(career['created_at'], str):
        career['created_at'] = datetime.fromisoformat(career['created_at'])
    return career

@api_router.put("/careers/{career_id}", response_model=Career)
async def update_career(career_id: str, career: CareerCreate):
    updated_data = career.model_dump()
    result = await db.careers.update_one(
        {"id": career_id},
        {"$set": updated_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Career not found")
    return await get_career(career_id)

@api_router.delete("/careers/{career_id}")
async def delete_career(career_id: str):
    result = await db.careers.delete_one({"id": career_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Career not found")
    return {"message": "Career deleted successfully"}

# ==================== ACADEMIC CYCLES ENDPOINTS ====================

@api_router.post("/academic-cycles", response_model=AcademicCycle)
async def create_academic_cycle(cycle: AcademicCycleCreate):
    cycle_obj = AcademicCycle(**cycle.model_dump())
    doc = cycle_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.academic_cycles.insert_one(doc)
    return cycle_obj

@api_router.get("/academic-cycles", response_model=List[AcademicCycle])
async def get_academic_cycles():
    cycles = await db.academic_cycles.find({}, {"_id": 0}).to_list(1000)
    for cycle in cycles:
        if isinstance(cycle['created_at'], str):
            cycle['created_at'] = datetime.fromisoformat(cycle['created_at'])
    return cycles

@api_router.get("/academic-cycles/by-career/{career_id}", response_model=List[AcademicCycle])
async def get_academic_cycles_by_career(career_id: str):
    cycles = await db.academic_cycles.find({"career_id": career_id}, {"_id": 0}).to_list(1000)
    for cycle in cycles:
        if isinstance(cycle['created_at'], str):
            cycle['created_at'] = datetime.fromisoformat(cycle['created_at'])
    return cycles

@api_router.get("/academic-cycles/{cycle_id}", response_model=AcademicCycle)
async def get_academic_cycle(cycle_id: str):
    cycle = await db.academic_cycles.find_one({"id": cycle_id}, {"_id": 0})
    if not cycle:
        raise HTTPException(status_code=404, detail="Academic cycle not found")
    if isinstance(cycle['created_at'], str):
        cycle['created_at'] = datetime.fromisoformat(cycle['created_at'])
    return cycle

@api_router.put("/academic-cycles/{cycle_id}", response_model=AcademicCycle)
async def update_academic_cycle(cycle_id: str, cycle: AcademicCycleCreate):
    updated_data = cycle.model_dump()
    result = await db.academic_cycles.update_one(
        {"id": cycle_id},
        {"$set": updated_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Academic cycle not found")
    return await get_academic_cycle(cycle_id)

@api_router.delete("/academic-cycles/{cycle_id}")
async def delete_academic_cycle(cycle_id: str):
    result = await db.academic_cycles.delete_one({"id": cycle_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Academic cycle not found")
    return {"message": "Academic cycle deleted successfully"}

# ==================== CLASSROOMS ENDPOINTS ====================

@api_router.post("/classrooms", response_model=Classroom)
async def create_classroom(classroom: ClassroomCreate):
    classroom_obj = Classroom(**classroom.model_dump())
    doc = classroom_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.classrooms.insert_one(doc)
    return classroom_obj

@api_router.get("/classrooms", response_model=List[Classroom])
async def get_classrooms():
    classrooms = await db.classrooms.find({}, {"_id": 0}).to_list(1000)
    for classroom in classrooms:
        if isinstance(classroom['created_at'], str):
            classroom['created_at'] = datetime.fromisoformat(classroom['created_at'])
    return classrooms

@api_router.get("/classrooms/{classroom_id}", response_model=Classroom)
async def get_classroom(classroom_id: str):
    classroom = await db.classrooms.find_one({"id": classroom_id}, {"_id": 0})
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")
    if isinstance(classroom['created_at'], str):
        classroom['created_at'] = datetime.fromisoformat(classroom['created_at'])
    return classroom

@api_router.put("/classrooms/{classroom_id}", response_model=Classroom)
async def update_classroom(classroom_id: str, classroom: ClassroomCreate):
    updated_data = classroom.model_dump()
    result = await db.classrooms.update_one(
        {"id": classroom_id},
        {"$set": updated_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Classroom not found")
    return await get_classroom(classroom_id)

@api_router.delete("/classrooms/{classroom_id}")
async def delete_classroom(classroom_id: str):
    result = await db.classrooms.delete_one({"id": classroom_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Classroom not found")
    return {"message": "Classroom deleted successfully"}

# ==================== COURSES ENDPOINTS ====================

@api_router.post("/courses", response_model=Course)
async def create_course(course: CourseCreate):
    course_obj = Course(**course.model_dump())
    doc = course_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.courses.insert_one(doc)
    return course_obj

@api_router.get("/courses", response_model=List[Course])
async def get_courses():
    courses = await db.courses.find({}, {"_id": 0}).to_list(1000)
    for course in courses:
        if isinstance(course['created_at'], str):
            course['created_at'] = datetime.fromisoformat(course['created_at'])
    return courses

@api_router.get("/courses/{course_id}", response_model=Course)
async def get_course(course_id: str):
    course = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    if isinstance(course['created_at'], str):
        course['created_at'] = datetime.fromisoformat(course['created_at'])
    return course

@api_router.put("/courses/{course_id}", response_model=Course)
async def update_course(course_id: str, course: CourseCreate):
    updated_data = course.model_dump()
    result = await db.courses.update_one(
        {"id": course_id},
        {"$set": updated_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Course not found")
    return await get_course(course_id)

@api_router.delete("/courses/{course_id}")
async def delete_course(course_id: str):
    result = await db.courses.delete_one({"id": course_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Course not found")
    # Also delete related schedule blocks
    await db.schedule_blocks.delete_many({"course_id": course_id})
    return {"message": "Course deleted successfully"}

# ==================== TEACHERS ENDPOINTS ====================

@api_router.post("/teachers", response_model=Teacher)
async def create_teacher(teacher: TeacherCreate):
    teacher_obj = Teacher(**teacher.model_dump())
    doc = teacher_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.teachers.insert_one(doc)
    return teacher_obj

@api_router.get("/teachers", response_model=List[Teacher])
async def get_teachers():
    teachers = await db.teachers.find({}, {"_id": 0}).to_list(1000)
    for teacher in teachers:
        if isinstance(teacher['created_at'], str):
            teacher['created_at'] = datetime.fromisoformat(teacher['created_at'])
    return teachers

@api_router.get("/teachers/{teacher_id}", response_model=Teacher)
async def get_teacher(teacher_id: str):
    teacher = await db.teachers.find_one({"id": teacher_id}, {"_id": 0})
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")
    if isinstance(teacher['created_at'], str):
        teacher['created_at'] = datetime.fromisoformat(teacher['created_at'])
    return teacher

@api_router.put("/teachers/{teacher_id}", response_model=Teacher)
async def update_teacher(teacher_id: str, teacher: TeacherCreate):
    updated_data = teacher.model_dump()
    result = await db.teachers.update_one(
        {"id": teacher_id},
        {"$set": updated_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Teacher not found")
    return await get_teacher(teacher_id)

@api_router.delete("/teachers/{teacher_id}")
async def delete_teacher(teacher_id: str):
    result = await db.teachers.delete_one({"id": teacher_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Teacher not found")
    return {"message": "Teacher deleted successfully"}

# ==================== CYCLES ENDPOINTS ====================

@api_router.post("/cycles", response_model=Cycle)
async def create_cycle(cycle: CycleCreate):
    cycle_obj = Cycle(**cycle.model_dump())
    doc = cycle_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.cycles.insert_one(doc)
    return cycle_obj

@api_router.get("/cycles", response_model=List[Cycle])
async def get_cycles():
    cycles = await db.cycles.find({}, {"_id": 0}).to_list(1000)
    for cycle in cycles:
        if isinstance(cycle['created_at'], str):
            cycle['created_at'] = datetime.fromisoformat(cycle['created_at'])
    return cycles

@api_router.get("/cycles/{cycle_id}", response_model=Cycle)
async def get_cycle(cycle_id: str):
    cycle = await db.cycles.find_one({"id": cycle_id}, {"_id": 0})
    if not cycle:
        raise HTTPException(status_code=404, detail="Cycle not found")
    if isinstance(cycle['created_at'], str):
        cycle['created_at'] = datetime.fromisoformat(cycle['created_at'])
    return cycle

@api_router.put("/cycles/{cycle_id}", response_model=Cycle)
async def update_cycle(cycle_id: str, cycle: CycleCreate):
    updated_data = cycle.model_dump()
    result = await db.cycles.update_one(
        {"id": cycle_id},
        {"$set": updated_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Cycle not found")
    return await get_cycle(cycle_id)

@api_router.delete("/cycles/{cycle_id}")
async def delete_cycle(cycle_id: str):
    result = await db.cycles.delete_one({"id": cycle_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Cycle not found")
    # Also delete related schedule blocks
    await db.schedule_blocks.delete_many({"cycle_id": cycle_id})
    return {"message": "Cycle deleted successfully"}

# ==================== CONFLICT DETECTION ====================

async def check_time_overlap(start1: str, end1: str, start2: str, end2: str) -> bool:
    """Check if two time ranges overlap"""
    return start1 < end2 and end1 > start2

async def check_conflicts(block_data: dict, exclude_block_id: str = None):
    """
    Check for schedule conflicts:
    1. Same teacher at the same time
    2. Same classroom at the same time
    Returns dict with conflicts found
    """
    conflicts = {
        "teacher_conflicts": [],
        "classroom_conflicts": [],
        "has_conflicts": False
    }
    
    # Build query - support both new structure (period_id, career_id, academic_cycle_id) and legacy (cycle_id)
    query = {"day": block_data["day"]}
    
    # Use new structure if available, otherwise fall back to legacy
    if block_data.get("period_id") and block_data.get("career_id") and block_data.get("academic_cycle_id"):
        query["period_id"] = block_data["period_id"]
        query["career_id"] = block_data["career_id"]
        query["academic_cycle_id"] = block_data["academic_cycle_id"]
    elif block_data.get("cycle_id"):
        query["cycle_id"] = block_data["cycle_id"]
    
    # Exclude the current block if updating
    if exclude_block_id:
        query["id"] = {"$ne": exclude_block_id}
    
    existing_blocks = await db.schedule_blocks.find(query, {"_id": 0}).to_list(1000)
    
    for existing in existing_blocks:
        # Check time overlap
        if await check_time_overlap(
            block_data["start_time"], 
            block_data["end_time"],
            existing["start_time"],
            existing["end_time"]
        ):
            # Check teacher conflict
            if block_data["teacher_id"] == existing["teacher_id"]:
                conflicts["teacher_conflicts"].append({
                    "block_id": existing["id"],
                    "teacher_id": existing["teacher_id"],
                    "time": f"{existing['start_time']}-{existing['end_time']}",
                    "course_id": existing["course_id"]
                })
                conflicts["has_conflicts"] = True
            
            # Check classroom conflict - support both new (classroom_id) and legacy (classroom string)
            block_classroom = block_data.get("classroom_id") or block_data.get("classroom")
            existing_classroom = existing.get("classroom_id") or existing.get("classroom")
            
            if block_classroom and existing_classroom:
                if block_classroom == existing_classroom:
                    conflicts["classroom_conflicts"].append({
                        "block_id": existing["id"],
                        "classroom": existing_classroom,
                        "time": f"{existing['start_time']}-{existing['end_time']}",
                        "course_id": existing["course_id"],
                        "teacher_id": existing["teacher_id"]
                    })
                    conflicts["has_conflicts"] = True
    
    return conflicts

# ==================== SCHEDULE BLOCKS ENDPOINTS ====================

@api_router.post("/schedule-blocks", response_model=ScheduleBlock)
async def create_schedule_block(block: ScheduleBlockCreate):
    block_data = block.model_dump()
    
    # Check for conflicts
    conflicts = await check_conflicts(block_data)
    
    if conflicts["has_conflicts"]:
        error_messages = []
        
        if conflicts["teacher_conflicts"]:
            error_messages.append(
                f"Conflicto de docente: El docente ya tiene una clase programada en este horario"
            )
        
        if conflicts["classroom_conflicts"]:
            error_messages.append(
                f"Conflicto de aula: El aula '{block_data.get('classroom')}' ya está ocupada en este horario"
            )
        
        raise HTTPException(
            status_code=409,
            detail={
                "message": " | ".join(error_messages),
                "conflicts": conflicts
            }
        )
    
    block_obj = ScheduleBlock(**block_data)
    doc = block_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.schedule_blocks.insert_one(doc)
    return block_obj

@api_router.get("/schedule-blocks", response_model=List[ScheduleBlock])
async def get_schedule_blocks():
    blocks = await db.schedule_blocks.find({}, {"_id": 0}).to_list(10000)
    for block in blocks:
        if isinstance(block['created_at'], str):
            block['created_at'] = datetime.fromisoformat(block['created_at'])
    return blocks

@api_router.get("/schedule-blocks/by-cycle/{cycle_id}", response_model=List[ScheduleBlock])
async def get_schedule_blocks_by_cycle(cycle_id: str):
    blocks = await db.schedule_blocks.find({"cycle_id": cycle_id}, {"_id": 0}).to_list(10000)
    for block in blocks:
        if isinstance(block['created_at'], str):
            block['created_at'] = datetime.fromisoformat(block['created_at'])
    return blocks

@api_router.get("/schedule-blocks/by-teacher/{teacher_id}", response_model=List[ScheduleBlock])
async def get_schedule_blocks_by_teacher(teacher_id: str):
    blocks = await db.schedule_blocks.find({"teacher_id": teacher_id}, {"_id": 0}).to_list(10000)
    for block in blocks:
        if isinstance(block['created_at'], str):
            block['created_at'] = datetime.fromisoformat(block['created_at'])
    return blocks

@api_router.get("/schedule-blocks/{block_id}", response_model=ScheduleBlock)
async def get_schedule_block(block_id: str):
    block = await db.schedule_blocks.find_one({"id": block_id}, {"_id": 0})
    if not block:
        raise HTTPException(status_code=404, detail="Schedule block not found")
    if isinstance(block['created_at'], str):
        block['created_at'] = datetime.fromisoformat(block['created_at'])
    return block

@api_router.put("/schedule-blocks/{block_id}", response_model=ScheduleBlock)
async def update_schedule_block(block_id: str, block: ScheduleBlockUpdate):
    updated_data = {k: v for k, v in block.model_dump().items() if v is not None}
    if not updated_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    # Get the existing block to merge data
    existing_block = await db.schedule_blocks.find_one({"id": block_id}, {"_id": 0})
    if not existing_block:
        raise HTTPException(status_code=404, detail="Schedule block not found")
    
    # Merge existing data with updates
    block_data = {**existing_block, **updated_data}
    
    # Check for conflicts (excluding this block)
    conflicts = await check_conflicts(block_data, exclude_block_id=block_id)
    
    if conflicts["has_conflicts"]:
        error_messages = []
        
        if conflicts["teacher_conflicts"]:
            error_messages.append(
                f"Conflicto de docente: El docente ya tiene una clase programada en este horario"
            )
        
        if conflicts["classroom_conflicts"]:
            error_messages.append(
                f"Conflicto de aula: El aula '{block_data.get('classroom')}' ya está ocupada en este horario"
            )
        
        raise HTTPException(
            status_code=409,
            detail={
                "message": " | ".join(error_messages),
                "conflicts": conflicts
            }
        )
    
    result = await db.schedule_blocks.update_one(
        {"id": block_id},
        {"$set": updated_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Schedule block not found")
    return await get_schedule_block(block_id)

@api_router.delete("/schedule-blocks/{block_id}")
async def delete_schedule_block(block_id: str):
    result = await db.schedule_blocks.delete_one({"id": block_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Schedule block not found")
    return {"message": "Schedule block deleted successfully"}

# ==================== CONFLICTS ENDPOINT ====================

@api_router.get("/conflicts")
async def get_all_conflicts():
    """Get all conflicts in the system"""
    all_blocks = await db.schedule_blocks.find({}, {"_id": 0}).to_list(10000)
    
    conflicts_list = []
    checked_pairs = set()
    
    for i, block1 in enumerate(all_blocks):
        for block2 in all_blocks[i+1:]:
            # Same cycle and day
            if block1["cycle_id"] == block2["cycle_id"] and block1["day"] == block2["day"]:
                # Check time overlap
                if await check_time_overlap(
                    block1["start_time"], block1["end_time"],
                    block2["start_time"], block2["end_time"]
                ):
                    conflict_key = tuple(sorted([block1["id"], block2["id"]]))
                    if conflict_key not in checked_pairs:
                        checked_pairs.add(conflict_key)
                        
                        conflict_info = {
                            "type": [],
                            "block1": block1,
                            "block2": block2,
                            "day": block1["day"],
                            "time_overlap": f"{max(block1['start_time'], block2['start_time'])} - {min(block1['end_time'], block2['end_time'])}"
                        }
                        
                        # Check teacher conflict
                        if block1["teacher_id"] == block2["teacher_id"]:
                            conflict_info["type"].append("teacher")
                            conflict_info["teacher_id"] = block1["teacher_id"]
                        
                        # Check classroom conflict
                        if block1.get("classroom") and block2.get("classroom"):
                            if block1["classroom"] == block2["classroom"]:
                                conflict_info["type"].append("classroom")
                                conflict_info["classroom"] = block1["classroom"]
                        
                        if conflict_info["type"]:
                            conflicts_list.append(conflict_info)
    
    return {
        "total_conflicts": len(conflicts_list),
        "conflicts": conflicts_list
    }

# ==================== TIME SLOTS ENDPOINT ====================

@api_router.get("/time-slots", response_model=List[TimeSlot])
async def get_time_slots():
    """Genera los bloques de tiempo académico según el horario de la universidad"""
    slots = []
    
    # Horario matutino
    slots.extend([
        TimeSlot(start="07:30", end="08:15"),
        TimeSlot(start="08:15", end="09:00"),
        TimeSlot(start="09:00", end="09:10", is_break=True),
        TimeSlot(start="09:10", end="09:55"),
        TimeSlot(start="09:55", end="10:40"),
        TimeSlot(start="10:40", end="10:50", is_break=True),
        TimeSlot(start="10:50", end="11:35"),
        TimeSlot(start="11:35", end="12:20"),
        TimeSlot(start="12:20", end="12:30", is_break=True),
        TimeSlot(start="12:30", end="13:15"),
        TimeSlot(start="13:15", end="14:00"),
        TimeSlot(start="14:00", end="14:30", is_lunch=True),
    ])
    
    # Horario vespertino y nocturno
    slots.extend([
        TimeSlot(start="14:30", end="15:15"),
        TimeSlot(start="15:15", end="16:00"),
        TimeSlot(start="16:00", end="16:10", is_break=True),
        TimeSlot(start="16:10", end="16:55"),
        TimeSlot(start="16:55", end="17:40"),
        TimeSlot(start="17:40", end="17:50", is_break=True),
        TimeSlot(start="17:50", end="18:35"),
        TimeSlot(start="18:35", end="19:20"),
        TimeSlot(start="19:20", end="19:30", is_break=True),
        TimeSlot(start="19:30", end="20:15"),
        TimeSlot(start="20:15", end="21:00"),
        TimeSlot(start="21:00", end="21:10", is_break=True),
        TimeSlot(start="21:10", end="21:55"),
        TimeSlot(start="21:55", end="22:40"),
    ])
    
    return slots

@api_router.get("/")
async def root():
    return {"message": "University Schedule API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
