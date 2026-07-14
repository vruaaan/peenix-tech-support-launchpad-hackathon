Flow:faculty → departments → courses → sections  
People:instructors (teach sections), students (take sections)  
Locations: classrooms (host sections)

Key relationships
- department.faculty_name → faculty.faculty_name
- course.department_code → department.department_code
- instructor.department_code → department.department_code
- student.department_code → department.department_code
- section.course_code → course.course_code
- section.instructor_id → instructor.instructor_id
- section.classroom_id → classroom.classroom_id
- take.student_id → student.student_id
- take.section_id → section.section_id

