import { withBlocksNeeded } from './blocksNeeded.js';

const level3QuestionsRaw = [
  {
    "id": "L3Q1",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Courses above avg hours",
    "difficulty": "Intermediate",
    "prompt": "List all courses with their department name where course_hours is higher than the average course_hours across all courses.",
    "hint": "JOIN course → department on department_code, then filter with course_hours > (SELECT AVG(course_hours) FROM course).",
    "ans": "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.course_hours > (SELECT AVG(course_hours) FROM course);"
  },
  {
    "id": "L3Q2",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Courses in multi-course depts",
    "difficulty": "Intermediate",
    "prompt": "List all courses with their department name for departments that offer more than one course.",
    "hint": "use IN with a grouped subquery on course: department_code IN (SELECT department_code ... HAVING COUNT(*) > 1).",
    "ans": "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.department_code IN (SELECT department_code FROM course GROUP BY department_code HAVING COUNT(*) > 1);"
  },
  {
    "id": "L3Q3",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Courses at highest level",
    "difficulty": "Intermediate",
    "prompt": "List all courses with their department name where course_level equals the highest course_level among all courses.",
    "hint": "find MAX(course_level) in a scalar subquery, then compare with WHERE c.course_level = (subquery).",
    "ans": "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.course_level = (SELECT MAX(course_level) FROM course);"
  },
  {
    "id": "L3Q4",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Courses never offered",
    "difficulty": "Intermediate",
    "prompt": "List all courses with their department name for courses that have never been offered in any section.",
    "hint": "use NOT IN: c.course_code NOT IN (SELECT course_code FROM section).",
    "ans": "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.course_code NOT IN (SELECT course_code FROM section);"
  },
  {
    "id": "L3Q5",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Courses offered multiple times",
    "difficulty": "Intermediate",
    "prompt": "List all courses with their department name for courses that have been offered in more than one section.",
    "hint": "use GROUP BY to group sections by course_code and HAVING COUNT(*) > 1, then filter courses with IN.",
    "ans": "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.course_code IN (SELECT course_code FROM section GROUP BY course_code HAVING COUNT(*) > 1);"
  },
  {
    "id": "L3Q6",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "SOC full professors",
    "difficulty": "Intermediate",
    "prompt": "List all instructors with their department name for instructors who are \"full professor\" and belong to a department under faculty \"SOC\".",
    "hint": "JOIN instructor → department; filter instructor_rank = 'full professor'; restrict departments using a subquery where faculty_name = 'SOC'.",
    "ans": "SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.instructor_rank = 'full professor' AND i.department_code IN (SELECT department_code FROM department WHERE faculty_name = 'SOC');"
  },
  {
    "id": "L3Q7",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Instructors who are heads",
    "difficulty": "Intermediate",
    "prompt": "List all instructors with their department name for instructors who are also serving as the head of a department.",
    "hint": "filter with IN: i.instructor_id IN (SELECT head_id FROM department).",
    "ans": "SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.instructor_id IN (SELECT head_id FROM department);"
  },
  {
    "id": "L3Q8",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Instructors who are not deans",
    "difficulty": "Intermediate",
    "prompt": "List all instructors with their department name for instructors who are not currently the dean of any faculty.",
    "hint": "filter with NOT IN: i.instructor_id NOT IN (SELECT dean_id FROM faculty).",
    "ans": "SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.instructor_id NOT IN (SELECT dean_id FROM faculty);"
  },
  {
    "id": "L3Q9",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Depts with >2 instructors",
    "difficulty": "Intermediate",
    "prompt": "List all instructors with their department name for departments that have more than 2 instructors.",
    "hint": "use a grouped subquery on instructor: department_code IN (SELECT department_code ... HAVING COUNT(*) > 2).",
    "ans": "SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.department_code IN (SELECT department_code FROM instructor GROUP BY department_code HAVING COUNT(*) > 2);"
  },
  {
    "id": "L3Q10",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Instructors teaching Tuesday",
    "difficulty": "Intermediate",
    "prompt": "List all instructors with their department name for instructors who teach at least one section held on \"Tuesday\".",
    "hint": "get matching instructor_id from section (LIKE 'Tuesday%') and filter instructors with IN.",
    "ans": "SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.instructor_id IN (SELECT instructor_id FROM section WHERE section_daytime LIKE 'Tuesday%');"
  },
  {
    "id": "L3Q11",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Students in top faculty (by dept count)",
    "difficulty": "Intermediate",
    "prompt": "List all students with their department name for departments belonging to the faculty with the most departments.",
    "ans": "SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE d.faculty_name = (SELECT faculty_name FROM department GROUP BY faculty_name ORDER BY COUNT(*) DESC LIMIT 1);"
  },
  {
    "id": "L3Q12",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Students in earliest department",
    "difficulty": "Intermediate",
    "prompt": "List all students with their department name for students enrolled in the department(s) with the earliest start_date.",
    "ans": "SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE d.start_date = (SELECT MIN(start_date) FROM department);"
  },
  {
    "id": "L3Q13",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Students in early-start departments",
    "difficulty": "Intermediate",
    "prompt": "List all students with their department name for departments whose start_date is earlier than '2020-01-01'.",
    "ans": "SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE d.department_code IN (SELECT department_code FROM department WHERE start_date < DATE('2020-01-01'));"
  },
  {
    "id": "L3Q14",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Students with A-range grade",
    "difficulty": "Intermediate",
    "prompt": "List all students with their department name for students who have obtained at least one grade of \"A\" or better.",
    "ans": "SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE s.student_id IN (SELECT student_id FROM take WHERE grade IN ('A', 'A+', 'A-'));"
  },
  {
    "id": "L3Q15",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Students above avg sections taken",
    "difficulty": "Intermediate",
    "prompt": "List all students with their department name for students who have taken more sections than the average number of sections taken per student.",
    "ans": "SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE s.student_id IN (SELECT student_id FROM take GROUP BY student_id HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM take GROUP BY student_id) sub));"
  },
  {
    "id": "L3Q16",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Sections where course > avg hours",
    "difficulty": "Intermediate",
    "prompt": "List all sections with their course name for courses with course_hours above the average course_hours.",
    "ans": "SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE c.course_hours > (SELECT AVG(course_hours) FROM course);"
  },
  {
    "id": "L3Q17",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Sections for multi-section courses",
    "difficulty": "Intermediate",
    "prompt": "List all sections with their course name for courses taught in more than one section.",
    "ans": "SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE c.course_code IN (SELECT course_code FROM section GROUP BY course_code HAVING COUNT(*) > 1);"
  },
  {
    "id": "L3Q18",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Sections taught by dept heads",
    "difficulty": "Intermediate",
    "prompt": "List all sections with their course name for sections whose instructor is also the head of a department.",
    "ans": "SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE sec.instructor_id IN (SELECT head_id FROM department);"
  },
  {
    "id": "L3Q19",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Sections for FASS courses",
    "difficulty": "Intermediate",
    "prompt": "List all sections with their course name for courses that belong to a department under faculty \"FASS\".",
    "ans": "SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE c.department_code IN (SELECT department_code FROM department WHERE faculty_name = 'FASS');"
  },
  {
    "id": "L3Q20",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Sections above avg enrollment",
    "difficulty": "Intermediate",
    "prompt": "List all sections with their course name for sections whose enrolled student count (from take) is above the average enrollment per section.",
    "ans": "SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE sec.section_id IN (SELECT section_id FROM take GROUP BY section_id HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM take GROUP BY section_id) sub));"
  },
  {
    "id": "L3Q21",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Sections taught by busy instructors",
    "difficulty": "Intermediate",
    "prompt": "List all sections with their instructor's name for instructors who teach more than one section.",
    "ans": "SELECT sec.section_id, i.instructor_name FROM section sec JOIN instructor i ON sec.instructor_id = i.instructor_id WHERE sec.instructor_id IN (SELECT instructor_id FROM section GROUP BY instructor_id HAVING COUNT(*) > 1);"
  },
  {
    "id": "L3Q22",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Sections held in COM1",
    "difficulty": "Intermediate",
    "prompt": "List all sections with their classroom's building for sections held in classrooms located in building \"COM1\".",
    "ans": "SELECT sec.section_id, cl.building FROM section sec JOIN classroom cl ON sec.classroom_id = cl.classroom_id WHERE cl.classroom_id IN (SELECT classroom_id FROM classroom WHERE building = 'COM1');"
  },
  {
    "id": "L3Q23",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Classrooms above avg hosted sections",
    "difficulty": "Intermediate",
    "prompt": "List all classrooms with their building for classrooms that have hosted more sections than the average number of sections per classroom.",
    "ans": "SELECT cl.classroom_id, cl.building FROM classroom cl JOIN section sec ON cl.classroom_id = sec.classroom_id GROUP BY cl.classroom_id, cl.building HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM section GROUP BY classroom_id) sub);"
  },
  {
    "id": "L3Q24",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Sections by assoc profs in early depts",
    "difficulty": "Intermediate",
    "prompt": "List all sections with their instructor's name for sections taught by instructors ranked \"associate professor\" who belong to a department starting a program before '2020-01-01'.",
    "ans": "SELECT sec.section_id, i.instructor_name FROM section sec JOIN instructor i ON sec.instructor_id = i.instructor_id WHERE i.instructor_rank = 'associate professor' AND i.department_code IN (SELECT department_code FROM department WHERE start_date < DATE('2020-01-01'));"
  },
  {
    "id": "L3Q25",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Take records for heavy takers",
    "difficulty": "Intermediate",
    "prompt": "List all take records with the student's name for students who have taken more than 2 sections.",
    "ans": "SELECT t.student_id, s.student_firstname, s.student_lastname, t.section_id, t.grade FROM take t JOIN student s ON t.student_id = s.student_id WHERE t.student_id IN (SELECT student_id FROM take GROUP BY student_id HAVING COUNT(*) > 2);"
  },
  {
    "id": "L3Q26",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "A+ CS majors take records",
    "difficulty": "Intermediate",
    "prompt": "List all take records with the student name for students whose grade is \"A+\" and whose major is \"computer science\".",
    "ans": "SELECT t.student_id, s.student_firstname, s.student_lastname, t.section_id, t.grade FROM take t JOIN student s ON t.student_id = s.student_id WHERE t.grade = 'A+' AND t.student_id IN (SELECT student_id FROM student WHERE student_major = 'computer science');"
  },
  {
    "id": "L3Q27",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Monday take records",
    "difficulty": "Intermediate",
    "prompt": "List all take records with the section's daytime for sections held on \"Monday\".",
    "ans": "SELECT t.student_id, t.section_id, sec.section_daytime FROM take t JOIN section sec ON t.section_id = sec.section_id WHERE t.section_id IN (SELECT section_id FROM section WHERE section_daytime LIKE 'Monday%');"
  },
  {
    "id": "L3Q28",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Take records for BIZ faculty students",
    "difficulty": "Intermediate",
    "prompt": "List all take records with the student's name for students enrolled in a department that belongs to faculty \"BIZ\".",
    "ans": "SELECT t.student_id, s.student_firstname, s.student_lastname, t.section_id FROM take t JOIN student s ON t.student_id = s.student_id WHERE s.department_code IN (SELECT department_code FROM department WHERE faculty_name = 'BIZ');"
  },
  {
    "id": "L3Q29",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Take records for assoc prof sections",
    "difficulty": "Intermediate",
    "prompt": "List all take records with the section course_code for sections taught by an instructor ranked \"associate professor\".",
    "ans": "SELECT t.student_id, t.section_id, sec.course_code FROM take t JOIN section sec ON t.section_id = sec.section_id WHERE sec.instructor_id IN (SELECT instructor_id FROM instructor WHERE instructor_rank = 'associate professor');"
  },
  {
    "id": "L3Q30",
    "levelId": "L3",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Faculties above avg department count",
    "difficulty": "Intermediate",
    "prompt": "List all faculties with the dean's name, named dean_name, for faculties whose total number of departments exceeds the average number of departments per faculty.",
    "ans": "SELECT f.faculty_name, i.instructor_name AS dean_name FROM faculty f JOIN instructor i ON f.dean_id = i.instructor_id WHERE f.faculty_name IN (SELECT faculty_name FROM department GROUP BY faculty_name HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM department GROUP BY faculty_name) sub));"
  }
];

export const level3Questions = withBlocksNeeded(level3QuestionsRaw);
