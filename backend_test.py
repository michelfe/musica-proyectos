import requests
import sys
from datetime import datetime

class UniversityScheduleAPITester:
    def __init__(self, base_url="https://class-timetable-17.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Store created IDs for cleanup and testing
        self.course_id = None
        self.teacher_id = None
        self.cycle_id = None
        self.block_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    self.test_results.append({
                        "test": name,
                        "status": "PASSED",
                        "status_code": response.status_code,
                        "response": response_data
                    })
                    return True, response_data
                except:
                    self.test_results.append({
                        "test": name,
                        "status": "PASSED",
                        "status_code": response.status_code
                    })
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                    self.test_results.append({
                        "test": name,
                        "status": "FAILED",
                        "expected": expected_status,
                        "actual": response.status_code,
                        "error": error_detail
                    })
                except:
                    self.test_results.append({
                        "test": name,
                        "status": "FAILED",
                        "expected": expected_status,
                        "actual": response.status_code
                    })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({
                "test": name,
                "status": "FAILED",
                "error": str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_time_slots(self):
        """Test time slots generation"""
        success, response = self.run_test(
            "Get Time Slots",
            "GET",
            "time-slots",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} time slots")
            # Check for academic hours (45 min), breaks, and lunch
            academic_slots = [s for s in response if not s.get('is_break') and not s.get('is_lunch')]
            break_slots = [s for s in response if s.get('is_break')]
            lunch_slots = [s for s in response if s.get('is_lunch')]
            
            print(f"   Academic slots: {len(academic_slots)}, Breaks: {len(break_slots)}, Lunch: {len(lunch_slots)}")
            
            # Verify time range (7:30 AM to 10:40 PM)
            if response:
                first_slot = response[0]
                last_slot = response[-1]
                print(f"   Time range: {first_slot.get('start')} to {last_slot.get('end')}")
                
                if first_slot.get('start') == '07:30' and last_slot.get('end') == '22:40':
                    print(f"   ✅ Time range correct (7:30 AM - 10:40 PM)")
                else:
                    print(f"   ⚠️  Time range may be incorrect")
        return success

    def test_create_course(self):
        """Test creating a course"""
        course_data = {
            "code": "CS101",
            "name": "Introducción a la Programación",
            "color": "#3b82f6",
            "theory_hours": 4,
            "practice_hours": 2
        }
        success, response = self.run_test(
            "Create Course",
            "POST",
            "courses",
            200,
            data=course_data
        )
        if success and 'id' in response:
            self.course_id = response['id']
            print(f"   Created course ID: {self.course_id}")
        return success

    def test_get_courses(self):
        """Test getting all courses"""
        success, response = self.run_test(
            "Get All Courses",
            "GET",
            "courses",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} courses")
        return success

    def test_get_course_by_id(self):
        """Test getting a specific course"""
        if not self.course_id:
            print("⚠️  Skipping - No course ID available")
            return True
        
        success, response = self.run_test(
            "Get Course by ID",
            "GET",
            f"courses/{self.course_id}",
            200
        )
        return success

    def test_update_course(self):
        """Test updating a course"""
        if not self.course_id:
            print("⚠️  Skipping - No course ID available")
            return True
        
        update_data = {
            "code": "CS101",
            "name": "Programación Avanzada",
            "color": "#ef4444",
            "theory_hours": 5,
            "practice_hours": 3
        }
        success, response = self.run_test(
            "Update Course",
            "PUT",
            f"courses/{self.course_id}",
            200,
            data=update_data
        )
        return success

    def test_create_teacher(self):
        """Test creating a teacher"""
        teacher_data = {
            "name": "Dr. Juan Pérez",
            "email": "juan.perez@university.edu",
            "phone": "+51 999 888 777"
        }
        success, response = self.run_test(
            "Create Teacher",
            "POST",
            "teachers",
            200,
            data=teacher_data
        )
        if success and 'id' in response:
            self.teacher_id = response['id']
            print(f"   Created teacher ID: {self.teacher_id}")
        return success

    def test_get_teachers(self):
        """Test getting all teachers"""
        success, response = self.run_test(
            "Get All Teachers",
            "GET",
            "teachers",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} teachers")
        return success

    def test_get_teacher_by_id(self):
        """Test getting a specific teacher"""
        if not self.teacher_id:
            print("⚠️  Skipping - No teacher ID available")
            return True
        
        success, response = self.run_test(
            "Get Teacher by ID",
            "GET",
            f"teachers/{self.teacher_id}",
            200
        )
        return success

    def test_update_teacher(self):
        """Test updating a teacher"""
        if not self.teacher_id:
            print("⚠️  Skipping - No teacher ID available")
            return True
        
        update_data = {
            "name": "Dr. Juan Pérez García",
            "email": "juan.perez.garcia@university.edu",
            "phone": "+51 999 888 666"
        }
        success, response = self.run_test(
            "Update Teacher",
            "PUT",
            f"teachers/{self.teacher_id}",
            200,
            data=update_data
        )
        return success

    def test_create_cycle(self):
        """Test creating a cycle"""
        cycle_data = {
            "name": "Ciclo I",
            "career": "Ingeniería de Sistemas"
        }
        success, response = self.run_test(
            "Create Cycle",
            "POST",
            "cycles",
            200,
            data=cycle_data
        )
        if success and 'id' in response:
            self.cycle_id = response['id']
            print(f"   Created cycle ID: {self.cycle_id}")
        return success

    def test_get_cycles(self):
        """Test getting all cycles"""
        success, response = self.run_test(
            "Get All Cycles",
            "GET",
            "cycles",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} cycles")
        return success

    def test_get_cycle_by_id(self):
        """Test getting a specific cycle"""
        if not self.cycle_id:
            print("⚠️  Skipping - No cycle ID available")
            return True
        
        success, response = self.run_test(
            "Get Cycle by ID",
            "GET",
            f"cycles/{self.cycle_id}",
            200
        )
        return success

    def test_update_cycle(self):
        """Test updating a cycle"""
        if not self.cycle_id:
            print("⚠️  Skipping - No cycle ID available")
            return True
        
        update_data = {
            "name": "Ciclo I - 2025",
            "career": "Ingeniería de Sistemas y Computación"
        }
        success, response = self.run_test(
            "Update Cycle",
            "PUT",
            f"cycles/{self.cycle_id}",
            200,
            data=update_data
        )
        return success

    def test_create_schedule_block(self):
        """Test creating a schedule block"""
        if not all([self.course_id, self.teacher_id, self.cycle_id]):
            print("⚠️  Skipping - Missing required IDs")
            return True
        
        block_data = {
            "course_id": self.course_id,
            "block_name": "Bloque A",
            "type": "teoria",
            "teacher_id": self.teacher_id,
            "day": "lunes",
            "start_time": "07:30",
            "end_time": "09:00",
            "cycle_id": self.cycle_id,
            "classroom": "Aula 101"
        }
        success, response = self.run_test(
            "Create Schedule Block",
            "POST",
            "schedule-blocks",
            200,
            data=block_data
        )
        if success and 'id' in response:
            self.block_id = response['id']
            print(f"   Created block ID: {self.block_id}")
        return success

    def test_get_schedule_blocks(self):
        """Test getting all schedule blocks"""
        success, response = self.run_test(
            "Get All Schedule Blocks",
            "GET",
            "schedule-blocks",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} schedule blocks")
        return success

    def test_get_blocks_by_cycle(self):
        """Test getting schedule blocks by cycle"""
        if not self.cycle_id:
            print("⚠️  Skipping - No cycle ID available")
            return True
        
        success, response = self.run_test(
            "Get Blocks by Cycle",
            "GET",
            f"schedule-blocks/by-cycle/{self.cycle_id}",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} blocks for this cycle")
        return success

    def test_get_blocks_by_teacher(self):
        """Test getting schedule blocks by teacher"""
        if not self.teacher_id:
            print("⚠️  Skipping - No teacher ID available")
            return True
        
        success, response = self.run_test(
            "Get Blocks by Teacher",
            "GET",
            f"schedule-blocks/by-teacher/{self.teacher_id}",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} blocks for this teacher")
        return success

    def test_get_block_by_id(self):
        """Test getting a specific schedule block"""
        if not self.block_id:
            print("⚠️  Skipping - No block ID available")
            return True
        
        success, response = self.run_test(
            "Get Block by ID",
            "GET",
            f"schedule-blocks/{self.block_id}",
            200
        )
        return success

    def test_update_schedule_block(self):
        """Test updating a schedule block"""
        if not self.block_id:
            print("⚠️  Skipping - No block ID available")
            return True
        
        update_data = {
            "classroom": "Aula 202",
            "start_time": "09:10",
            "end_time": "10:40"
        }
        success, response = self.run_test(
            "Update Schedule Block",
            "PUT",
            f"schedule-blocks/{self.block_id}",
            200,
            data=update_data
        )
        return success

    def test_delete_schedule_block(self):
        """Test deleting a schedule block"""
        if not self.block_id:
            print("⚠️  Skipping - No block ID available")
            return True
        
        success, response = self.run_test(
            "Delete Schedule Block",
            "DELETE",
            f"schedule-blocks/{self.block_id}",
            200
        )
        return success

    def test_delete_course(self):
        """Test deleting a course (should cascade delete blocks)"""
        if not self.course_id:
            print("⚠️  Skipping - No course ID available")
            return True
        
        success, response = self.run_test(
            "Delete Course",
            "DELETE",
            f"courses/{self.course_id}",
            200
        )
        return success

    def test_delete_teacher(self):
        """Test deleting a teacher"""
        if not self.teacher_id:
            print("⚠️  Skipping - No teacher ID available")
            return True
        
        success, response = self.run_test(
            "Delete Teacher",
            "DELETE",
            f"teachers/{self.teacher_id}",
            200
        )
        return success

    def test_delete_cycle(self):
        """Test deleting a cycle (should cascade delete blocks)"""
        if not self.cycle_id:
            print("⚠️  Skipping - No cycle ID available")
            return True
        
        success, response = self.run_test(
            "Delete Cycle",
            "DELETE",
            f"cycles/{self.cycle_id}",
            200
        )
        return success

def main():
    print("=" * 60)
    print("UNIVERSITY SCHEDULE SYSTEM - BACKEND API TESTING")
    print("=" * 60)
    
    tester = UniversityScheduleAPITester()
    
    # Run all tests in order
    print("\n📋 BASIC ENDPOINTS")
    tester.test_root_endpoint()
    tester.test_time_slots()
    
    print("\n📚 COURSES CRUD")
    tester.test_create_course()
    tester.test_get_courses()
    tester.test_get_course_by_id()
    tester.test_update_course()
    
    print("\n👨‍🏫 TEACHERS CRUD")
    tester.test_create_teacher()
    tester.test_get_teachers()
    tester.test_get_teacher_by_id()
    tester.test_update_teacher()
    
    print("\n🎓 CYCLES CRUD")
    tester.test_create_cycle()
    tester.test_get_cycles()
    tester.test_get_cycle_by_id()
    tester.test_update_cycle()
    
    print("\n📅 SCHEDULE BLOCKS CRUD")
    tester.test_create_schedule_block()
    tester.test_get_schedule_blocks()
    tester.test_get_blocks_by_cycle()
    tester.test_get_blocks_by_teacher()
    tester.test_get_block_by_id()
    tester.test_update_schedule_block()
    
    print("\n🗑️  DELETE OPERATIONS")
    tester.test_delete_schedule_block()
    tester.test_delete_course()
    tester.test_delete_teacher()
    tester.test_delete_cycle()
    
    # Print summary
    print("\n" + "=" * 60)
    print(f"📊 TESTS SUMMARY: {tester.tests_passed}/{tester.tests_run} PASSED")
    print("=" * 60)
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"Success Rate: {success_rate:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("✅ All tests passed!")
        return 0
    else:
        print(f"❌ {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())
