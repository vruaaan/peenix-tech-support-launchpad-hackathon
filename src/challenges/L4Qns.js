import { withBlocksNeeded } from './blocksNeeded.js';

const level4QuestionsRaw = [
  {
    "id": "L4Q1",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Students completed all CS sections",
    "difficulty": "Advanced",
    "prompt": "List students who have completed every section offered under the \"CS\" department.",
    "ans": "SELECT s.student_id, s.student_firstname, s.student_lastname FROM student s JOIN take t ON s.student_id = t.student_id JOIN section sec ON t.section_id = sec.section_id JOIN course c ON sec.course_code = c.course_code WHERE c.department_code = 'CS' GROUP BY s.student_id, s.student_firstname, s.student_lastname HAVING COUNT(DISTINCT sec.section_id) = (SELECT COUNT(*) FROM section sec2 JOIN course c2 ON sec2.course_code = c2.course_code WHERE c2.department_code = 'CS');"
  },
  {
    "id": "L4Q2",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Instructors above avg distinct courses",
    "difficulty": "Advanced",
    "prompt": "List instructors who teach more distinct courses than the average number of distinct courses taught per instructor, naming the course count num_courses.",
    "ans": "SELECT i.instructor_id, i.instructor_name, COUNT(DISTINCT sec.course_code) AS num_courses FROM instructor i JOIN section sec ON i.instructor_id = sec.instructor_id GROUP BY i.instructor_id, i.instructor_name HAVING COUNT(DISTINCT sec.course_code) > (SELECT AVG(course_cnt) FROM (SELECT COUNT(DISTINCT course_code) AS course_cnt FROM section GROUP BY instructor_id) sub);"
  },
  {
    "id": "L4Q3",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Students across multiple departments",
    "difficulty": "Advanced",
    "prompt": "List students who have taken courses from more than one distinct department, along with the number of distinct departments named num_departments.",
    "ans": "SELECT s.student_id, s.student_firstname, s.student_lastname, COUNT(DISTINCT c.department_code) AS num_departments FROM student s JOIN take t ON s.student_id = t.student_id JOIN section sec ON t.section_id = sec.section_id JOIN course c ON sec.course_code = c.course_code GROUP BY s.student_id, s.student_firstname, s.student_lastname HAVING COUNT(DISTINCT c.department_code) > 1;"
  },
  {
    "id": "L4Q4",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Courses with most instructors",
    "difficulty": "Advanced",
    "prompt": "List the course(s) that have been taught by the highest number of distinct instructors, naming the instructor count num_instructors.",
    "ans": "SELECT c.course_code, c.course_name, COUNT(DISTINCT sec.instructor_id) AS num_instructors FROM course c JOIN section sec ON c.course_code = sec.course_code GROUP BY c.course_code, c.course_name HAVING COUNT(DISTINCT sec.instructor_id) = (SELECT MAX(instr_cnt) FROM (SELECT COUNT(DISTINCT instructor_id) AS instr_cnt FROM section GROUP BY course_code) sub);"
  },
  {
    "id": "L4Q5",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Never below A- (2+ sections)",
    "difficulty": "Advanced",
    "prompt": "List students who have taken at least 2 sections and have never received a grade below \"A-\".",
    "ans": "SELECT s.student_id, s.student_firstname, s.student_lastname FROM student s WHERE s.student_id IN (SELECT student_id FROM take GROUP BY student_id HAVING COUNT(*) >= 2) AND s.student_id NOT IN (SELECT student_id FROM take WHERE grade NOT IN ('A+', 'A', 'A-'));"
  },
  {
    "id": "L4Q6",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Departments with highest avg enrollment",
    "difficulty": "Advanced",
    "prompt": "List the department(s) with the highest average number of enrolled students per section, naming the average avg_enrollment.",
    "ans": "SELECT d.department_code, d.department_name, AVG(sc.num_students) AS avg_enrollment FROM department d JOIN course c ON d.department_code = c.department_code JOIN section sec ON c.course_code = sec.course_code JOIN (SELECT section_id, COUNT(*) AS num_students FROM take GROUP BY section_id) sc ON sec.section_id = sc.section_id GROUP BY d.department_code, d.department_name HAVING AVG(sc.num_students) = (SELECT MAX(avg_enroll) FROM (SELECT d2.department_code, AVG(sc2.num_students) AS avg_enroll FROM department d2 JOIN course c2 ON d2.department_code = c2.department_code JOIN section sec2 ON c2.course_code = sec2.course_code JOIN (SELECT section_id, COUNT(*) AS num_students FROM take GROUP BY section_id) sc2 ON sec2.section_id = sc2.section_id GROUP BY d2.department_code) sub);"
  },
  {
    "id": "L4Q7",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Faculties above avg sections",
    "difficulty": "Advanced",
    "prompt": "List the faculty(ies) whose total number of sections offered, named total_sections, exceeds the average number of sections offered per faculty.",
    "ans": "SELECT f.faculty_name, COUNT(sec.section_id) AS total_sections FROM faculty f JOIN department d ON f.faculty_name = d.faculty_name JOIN course c ON d.department_code = c.department_code JOIN section sec ON c.course_code = sec.course_code GROUP BY f.faculty_name HAVING COUNT(sec.section_id) > (SELECT AVG(cnt) FROM (SELECT f2.faculty_name, COUNT(sec2.section_id) AS cnt FROM faculty f2 JOIN department d2 ON f2.faculty_name = d2.faculty_name JOIN course c2 ON d2.department_code = c2.department_code JOIN section sec2 ON c2.course_code = sec2.course_code GROUP BY f2.faculty_name) sub);"
  },
  {
    "id": "L4Q8",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Heads not teaching",
    "difficulty": "Advanced",
    "prompt": "List department heads (instructors listed as a head_id) who are not currently teaching any section.",
    "ans": "SELECT i.instructor_id, i.instructor_name FROM instructor i WHERE i.instructor_id IN (SELECT head_id FROM department) AND i.instructor_id NOT IN (SELECT instructor_id FROM section);"
  },
  {
    "id": "L4Q9",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Students taught by home department instructors",
    "difficulty": "Advanced",
    "prompt": "List students who are taking at least one course taught by an instructor from their own home department.",
    "ans": "SELECT DISTINCT s.student_id, s.student_firstname, s.student_lastname FROM student s WHERE s.student_id IN (SELECT t.student_id FROM take t JOIN section sec ON t.section_id = sec.section_id JOIN instructor i ON sec.instructor_id = i.instructor_id WHERE i.department_code = s.department_code);"
  },
  {
    "id": "L4Q10",
    "levelId": "L4",
    "datasetName": "UniversityEnrollmentDB",
    "title": "Classrooms with multi-instructor & multi-dept",
    "difficulty": "Advanced",
    "prompt": "List classrooms that have hosted sections taught by more than one distinct instructor and belonging to more than one distinct department, naming the counts num_instructors and num_departments.",
    "ans": "SELECT cl.classroom_id, cl.building, COUNT(DISTINCT sec.instructor_id) AS num_instructors, COUNT(DISTINCT c.department_code) AS num_departments FROM classroom cl JOIN section sec ON cl.classroom_id = sec.classroom_id JOIN course c ON sec.course_code = c.course_code GROUP BY cl.classroom_id, cl.building HAVING COUNT(DISTINCT sec.instructor_id) > 1 AND COUNT(DISTINCT c.department_code) > 1;"
  }
];

export const level4Questions = withBlocksNeeded(level4QuestionsRaw);
