export const practiceLevels = [ // details for rendering inside questions page
  {
    id: 'L1',
    title: 'Level 1',
    difficulty: 'Beginner',
    datasetName: 'cefest.csv',
    prompt: '20 questions on a single table.'
  },
  {
    id: 'L2',
    title: 'Level 2',
    difficulty: 'Beginner',
    datasetName: 'cefest.csv',
    prompt: '20 questions uisng subqueries.'
  },
  {
    id: 'L3',
    title: 'Level 3',
    difficulty: 'Intermediate',
    datasetName: 'UniversityEnrollmentDB',
    prompt: '35 questions using JOIN and subqueries'
  },
  {
    id: 'L4',
    title: 'Level 4',
    difficulty: 'Advanced',
    datasetName: 'UniversityEnrollmentDB',
    prompt: '10 questions using JOIN + subqueries.'
  },
];

export const practiceQuestions = [ // question bank
  {
    id: 'L1Q1',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Dragon house students',
    difficulty: 'Beginner',
    prompt: 'Select all columns for every student in "Dragon" house.',
    ans: "SELECT * FROM cefest WHERE house = 'Dragon';"
  },
  {
    id: 'L1Q2',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Year 4 contacts',
    difficulty: 'Beginner',
    prompt: 'List the name and email of all students in Year 4.',
    ans: 'SELECT name, email FROM cefest WHERE year = 4;'
  },
  {
    id: 'L1Q3',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Distinct faculties',
    difficulty: 'Beginner',
    prompt: 'Find all distinct values in the faculty column.',
    ans: 'SELECT DISTINCT faculty FROM cefest;'
  },
  {
    id: 'L1Q4',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Total students count',
    difficulty: 'Beginner',
    prompt: 'Count the total number of students in the dataset.',
    ans: 'SELECT COUNT(*) FROM cefest;'
  },
  {
    id: 'L1Q5',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Female students (A→Z)',
    difficulty: 'Beginner',
    prompt: 'List all students whose gender is "Female", ordered by name alphabetically.',
    ans: "SELECT * FROM cefest WHERE gender = 'Female' ORDER BY name ASC;"
  },
  {
    id: 'L1Q6',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Students per house',
    difficulty: 'Beginner',
    prompt: 'Find the number of students in each house.',
    ans: 'SELECT house, COUNT(*) AS num_students FROM cefest GROUP BY house;'
  },
  {
    id: 'L1Q7',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Computer Science majors',
    difficulty: 'Beginner',
    prompt: 'List all students majoring in "Computer Science".',
    ans: "SELECT * FROM cefest WHERE major = 'Computer Science';"
  },
  {
    id: 'L1Q8',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Average year',
    difficulty: 'Beginner',
    prompt: 'Find the average year of all students.',
    ans: 'SELECT AVG(year) FROM cefest;'
  },
  {
    id: 'L1Q9',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'First choice = 12',
    difficulty: 'Beginner',
    prompt: 'List students whose first_choice is 12.',
    ans: 'SELECT * FROM cefest WHERE first_choice = 12;'
  },
  {
    id: 'L1Q10',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Max/min year',
    difficulty: 'Beginner',
    prompt: 'Find the maximum and minimum year values in the dataset.',
    ans: 'SELECT MAX(year) AS max_year, MIN(year) AS min_year FROM cefest;'
  },
  {
    id: 'L1Q11',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Prefer not to say count',
    difficulty: 'Beginner',
    prompt: 'Count how many students did not disclose their gender (i.e. gender = "Prefer not to say").',
    ans: "SELECT COUNT(*) FROM cefest WHERE gender = 'Prefer not to say';"
  },
  {
    id: 'L1Q12',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Law faculty handles',
    difficulty: 'Beginner',
    prompt: 'List all students from "Faculty of Law", showing only name and tele_handle.',
    ans: "SELECT name, tele_handle FROM cefest WHERE faculty = 'Faculty of Law';"
  },
  {
    id: 'L1Q13',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Top 5 by avg choice',
    difficulty: 'Beginner',
    prompt: 'List the top 5 students with the highest average value for their choices (avg of the 3 choices).',
    ans: 'SELECT *, ((first_choice + second_choice + third_choice) / 3.0) AS avg_choice FROM cefest ORDER BY avg_choice DESC LIMIT 5;'
  },
  {
    id: 'L1Q14',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Students per faculty',
    difficulty: 'Beginner',
    prompt: 'Count the number of students in each faculty.',
    ans: 'SELECT faculty, COUNT(*) AS num_students FROM cefest GROUP BY faculty;'
  },
  {
    id: 'L1Q15',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Major starts with A',
    difficulty: 'Beginner',
    prompt: 'Find all students whose major starts with the letter "A".',
    ans: "SELECT * FROM cefest WHERE major LIKE 'A%';"
  },
  {
    id: 'L1Q16',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Tulpar or Garuda',
    difficulty: 'Beginner',
    prompt: 'List all students in "Tulpar" or "Garuda" house.',
    ans: "SELECT * FROM cefest WHERE house IN ('Tulpar', 'Garuda');"
  },
  {
    id: 'L1Q17',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Distinct majors count',
    difficulty: 'Beginner',
    prompt: 'Find the number of distinct major values in the dataset.',
    ans: 'SELECT COUNT(DISTINCT major) FROM cefest;'
  },
  {
    id: 'L1Q18',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Second choice 5–10',
    difficulty: 'Beginner',
    prompt: 'List all students whose second_choice is between 5 and 10 (inclusive).',
    ans: 'SELECT * FROM cefest WHERE second_choice BETWEEN 5 AND 10;'
  },
  {
    id: 'L1Q19',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Least common first_choice',
    difficulty: 'Beginner',
    prompt: 'Find the trail with the least number of students selecting it as their first_choice.',
    ans: 'SELECT first_choice AS trail, COUNT(*) AS signups FROM cefest GROUP BY first_choice ORDER BY signups ASC LIMIT 1;'
  },
  {
    id: 'L1Q20',
    levelId: 'L1',
    datasetName: 'cefest.csv',
    title: 'Top 3 first_choice trails',
    difficulty: 'Beginner',
    prompt: 'Find the top 3 trails with the most students selecting them as their first_choice.',
    ans: 'SELECT first_choice AS trail, COUNT(*) AS signups FROM cefest GROUP BY first_choice ORDER BY signups DESC LIMIT 3;'
  },

  // Level 2
  {
    id: 'L2Q1',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Year above overall avg',
    difficulty: 'Beginner',
    prompt: 'Find all students whose year is greater than the average year of all students.',
    ans: 'SELECT * FROM cefest WHERE year > (SELECT AVG(year) FROM cefest);'
  },
  {
    id: 'L2Q2',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'First choice above overall avg',
    difficulty: 'Beginner',
    prompt: 'List students whose first_choice is higher than the average first_choice across all students.',
    ans: 'SELECT * FROM cefest WHERE first_choice > (SELECT AVG(first_choice) FROM cefest);'
  },
  {
    id: 'L2Q3',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Third choice above overall avg',
    difficulty: 'Beginner',
    prompt: 'List all students whose third_choice is above the overall average third_choice.',
    ans: 'SELECT * FROM cefest WHERE third_choice > (SELECT AVG(third_choice) FROM cefest);'
  },
  {
    id: 'L2Q4',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'First choice above faculty avg',
    difficulty: 'Beginner',
    prompt: 'Find students whose first_choice is higher than the average first_choice of students in their own faculty.',
    ans: 'SELECT * FROM cefest c1 WHERE first_choice > (SELECT AVG(c2.first_choice) FROM cefest c2 WHERE c2.faculty = c1.faculty);'
  },
  {
    id: 'L2Q5',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Year above house avg',
    difficulty: 'Beginner',
    prompt: 'Find students whose year is above the average year of students in their own house.',
    ans: 'SELECT * FROM cefest c1 WHERE year > (SELECT AVG(c2.year) FROM cefest c2 WHERE c2.house = c1.house);'
  },
  {
    id: 'L2Q6',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Oldest in each house',
    difficulty: 'Beginner',
    prompt: 'List students who are the oldest (highest year) within their own house, including the name, house and year.',
    ans: 'SELECT name, house, year FROM cefest c1 WHERE year = (SELECT MAX(c2.year) FROM cefest c2 WHERE c2.house = c1.house);'
  },
  {
    id: 'L2Q7',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Faculties with > 30 students',
    difficulty: 'Beginner',
    prompt: 'List all students whose faculty is one of the faculties that has more than 30 students.',
    ans: 'SELECT * FROM cefest WHERE faculty IN (SELECT faculty FROM cefest GROUP BY faculty HAVING COUNT(*) > 30);'
  },
  {
    id: 'L2Q8',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Majors with < 10 students',
    difficulty: 'Beginner',
    prompt: 'Find students whose major is one of the majors with fewer than 10 students.',
    ans: 'SELECT * FROM cefest WHERE major IN (SELECT major FROM cefest GROUP BY major HAVING COUNT(*) < 10);'
  },
  {
    id: 'L2Q9',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'tele_handle not in first_choice=12',
    difficulty: 'Beginner',
    prompt: 'List students whose tele_handle is not among students who selected first_choice = 12.',
    ans: 'SELECT * FROM cefest WHERE tele_handle NOT IN (SELECT tele_handle FROM cefest WHERE first_choice = 12);'
  },
  {
    id: 'L2Q10',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Majors with any Year 4 student',
    difficulty: 'Beginner',
    prompt: 'List distinct major values where at least one student in that major is in Year 4.',
    ans: 'SELECT DISTINCT major FROM cefest c1 WHERE EXISTS (SELECT 1 FROM cefest c2 WHERE c2.major = c1.major AND c2.year = 4);'
  },
  {
    id: 'L2Q11',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Houses with all choices > 10',
    difficulty: 'Beginner',
    prompt: 'Find distinct house values where at least one student has all three choices (first_choice, second_choice, third_choice) above 10.',
    ans: 'SELECT DISTINCT house FROM cefest c1 WHERE EXISTS (SELECT 1 FROM cefest c2 WHERE c2.house = c1.house AND c2.first_choice > 10 AND c2.second_choice > 10 AND c2.third_choice > 10);'
  },
  {
    id: 'L2Q12',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Faculties above avg students',
    difficulty: 'Beginner',
    prompt: 'Find faculties where the number of students is greater than the average number of students per faculty.',
    ans: 'SELECT faculty, COUNT(*) AS num_students FROM cefest GROUP BY faculty HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY faculty) sub);'
  },
  {
    id: 'L2Q13',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Majors below avg students',
    difficulty: 'Beginner',
    prompt: 'Find majors where the number of students is less than the average number of students per major.',
    ans: 'SELECT major, COUNT(*) AS num_students FROM cefest GROUP BY major HAVING COUNT(*) < (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY major) sub);'
  },
  {
    id: 'L2Q14',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Houses with max count',
    difficulty: 'Beginner',
    prompt: 'List houses where the count of students is equal to the maximum house count.',
    ans: 'SELECT house, COUNT(*) AS num_students FROM cefest GROUP BY house HAVING COUNT(*) = (SELECT MAX(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY house) sub);'
  },
  {
    id: 'L2Q15',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Second-highest faculty count',
    difficulty: 'Beginner',
    prompt: 'Find the faculty with the second-highest number of students (using a subquery to exclude the max).',
    ans: 'SELECT faculty, COUNT(*) AS num_students FROM cefest GROUP BY faculty HAVING COUNT(*) = (SELECT MAX(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY faculty) sub WHERE cnt < (SELECT MAX(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY faculty) sub2));'
  },
  {
    id: 'L2Q16',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Genders below avg count',
    difficulty: 'Beginner',
    prompt: 'List genders where the number of students is below the overall average count per gender.',
    ans: 'SELECT gender, COUNT(*) AS num_students FROM cefest GROUP BY gender HAVING COUNT(*) < (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY gender) sub);'
  },
  {
    id: 'L2Q17',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Major with highest avg first_choice',
    difficulty: 'Beginner',
    prompt: 'Find the major with the highest average first_choice value.',
    ans: 'SELECT major, AVG(first_choice) AS avg_first_choice FROM cefest GROUP BY major HAVING AVG(first_choice) = (SELECT MAX(avg_fc) FROM (SELECT AVG(first_choice) AS avg_fc FROM cefest GROUP BY major) sub);'
  },
  {
    id: 'L2Q18',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'House with lowest avg year',
    difficulty: 'Beginner',
    prompt: 'Find the house with the lowest average year.',
    ans: 'SELECT house, AVG(year) AS avg_year FROM cefest GROUP BY house HAVING AVG(year) = (SELECT MIN(avg_yr) FROM (SELECT AVG(year) AS avg_yr FROM cefest GROUP BY house) sub);'
  },
  {
    id: 'L2Q19',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Top 10 first-third diffs',
    difficulty: 'Beginner',
    prompt: 'Find the first 10 students with the largest difference between first_choice and third_choice, ordered by alphabetical order.',
    ans: 'WITH ranked AS (SELECT *, ABS(first_choice - third_choice) AS diff FROM cefest ORDER BY diff DESC LIMIT 10) SELECT * FROM ranked ORDER BY name ASC;'
  },
  {
    id: 'L2Q20',
    levelId: 'L2',
    datasetName: 'cefest.csv',
    title: 'Year above overall avg (again)',
    difficulty: 'Beginner',
    prompt: 'Find all students whose year is greater than the average year of all students.',
    ans: 'SELECT * FROM cefest WHERE year > (SELECT AVG(year) FROM cefest);'
  },
  {
    id: 'L3Q1',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Courses above avg hours',
    difficulty: 'Intermediate',
    prompt: 'List all courses with their department name where course_hours is higher than the average course_hours across all courses.',
    ans: "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.course_hours > (SELECT AVG(course_hours) FROM course);"
  },
  {
    id: 'L3Q2',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Courses in multi-course depts',
    difficulty: 'Intermediate',
    prompt: 'List all courses with their department name for departments that offer more than one course.',
    ans: "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.department_code IN (SELECT department_code FROM course GROUP BY department_code HAVING COUNT(*) > 1);"
  },
  {
    id: 'L3Q3',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Courses at highest level',
    difficulty: 'Intermediate',
    prompt: 'List all courses with their department name where course_level equals the highest course_level among all courses.',
    ans: "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.course_level = (SELECT MAX(course_level) FROM course);"
  },
  {
    id: 'L3Q4',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Courses never offered',
    difficulty: 'Intermediate',
    prompt: 'List all courses with their department name for courses that have never been offered in any section.',
    ans: "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.course_code NOT IN (SELECT course_code FROM section);"
  },
  {
    id: 'L3Q5',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Courses offered multiple times',
    difficulty: 'Intermediate',
    prompt: 'List all courses with their department name for courses that have been offered in more than one section.',
    ans: "SELECT c.course_code, c.course_name, d.department_name FROM course c JOIN department d ON c.department_code = d.department_code WHERE c.course_code IN (SELECT course_code FROM section GROUP BY course_code HAVING COUNT(*) > 1);"
  },
  {
    id: 'L3Q6',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'SOC full professors',
    difficulty: 'Intermediate',
    prompt: 'List all instructors with their department name for instructors who are "full professor" and belong to a department under faculty "SOC".',
    ans: "SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.instructor_rank = 'full professor' AND i.department_code IN (SELECT department_code FROM department WHERE faculty_name = 'SOC');"
  },
  {
    id: 'L3Q7',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Instructors who are heads',
    difficulty: 'Intermediate',
    prompt: 'List all instructors with their department name for instructors who are also serving as the head of a department.',
    ans: 'SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.instructor_id IN (SELECT head_id FROM department);'
  },
  {
    id: 'L3Q8',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Instructors who are not deans',
    difficulty: 'Intermediate',
    prompt: 'List all instructors with their department name for instructors who are not currently the dean of any faculty.',
    ans: 'SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.instructor_id NOT IN (SELECT dean_id FROM faculty);'
  },
  {
    id: 'L3Q9',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Depts with >2 instructors',
    difficulty: 'Intermediate',
    prompt: 'List all instructors with their department name for departments that have more than 2 instructors.',
    ans: 'SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.department_code IN (SELECT department_code FROM instructor GROUP BY department_code HAVING COUNT(*) > 2);'
  },
  {
    id: 'L3Q10',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Instructors teaching Tuesday',
    difficulty: 'Intermediate',
    prompt: 'List all instructors with their department name for instructors who teach at least one section held on "Tuesday".',
    ans: "SELECT i.instructor_name, d.department_name FROM instructor i JOIN department d ON i.department_code = d.department_code WHERE i.instructor_id IN (SELECT instructor_id FROM section WHERE section_daytime LIKE 'Tuesday%');"
  },
  {
    id: 'L3Q11',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Students in top faculty (by dept count)',
    difficulty: 'Intermediate',
    prompt: 'List all students with their department name for departments belonging to the faculty with the most departments.',
    ans: 'SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE d.faculty_name = (SELECT faculty_name FROM department GROUP BY faculty_name ORDER BY COUNT(*) DESC LIMIT 1);'
  },
  {
    id: 'L3Q12',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Students in earliest department',
    difficulty: 'Intermediate',
    prompt: 'List all students with their department name for students enrolled in the department(s) with the earliest start_date.',
    ans: 'SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE d.start_date = (SELECT MIN(start_date) FROM department);'
  },
  {
    id: 'L3Q13',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Students in early-start departments',
    difficulty: 'Intermediate',
    prompt: "List all students with their department name for departments whose start_date is earlier than '2020-01-01'.",
    ans: "SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE d.department_code IN (SELECT department_code FROM department WHERE start_date < DATE('2020-01-01'));"
  },
  {
    id: 'L3Q14',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Students with A-range grade',
    difficulty: 'Intermediate',
    prompt: 'List all students with their department name for students who have obtained at least one grade of "A" or better.',
    ans: "SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE s.student_id IN (SELECT student_id FROM take WHERE grade IN ('A', 'A+', 'A-'));"
  },
  {
    id: 'L3Q15',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Students above avg sections taken',
    difficulty: 'Intermediate',
    prompt: 'List all students with their department name for students who have taken more sections than the average number of sections taken per student.',
    ans: 'SELECT s.student_firstname, s.student_lastname, d.department_name FROM student s JOIN department d ON s.department_code = d.department_code WHERE s.student_id IN (SELECT student_id FROM take GROUP BY student_id HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM take GROUP BY student_id) sub));'
  },
  {
    id: 'L3Q16',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Sections where course > avg hours',
    difficulty: 'Intermediate',
    prompt: 'List all sections with their course name for courses with course_hours above the average course_hours.',
    ans: 'SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE c.course_hours > (SELECT AVG(course_hours) FROM course);'
  },
  {
    id: 'L3Q17',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Sections for multi-section courses',
    difficulty: 'Intermediate',
    prompt: 'List all sections with their course name for courses taught in more than one section.',
    ans: 'SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE c.course_code IN (SELECT course_code FROM section GROUP BY course_code HAVING COUNT(*) > 1);'
  },
  {
    id: 'L3Q18',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Sections taught by dept heads',
    difficulty: 'Intermediate',
    prompt: 'List all sections with their course name for sections whose instructor is also the head of a department.',
    ans: 'SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE sec.instructor_id IN (SELECT head_id FROM department);'
  },
  {
    id: 'L3Q19',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Sections for FASS courses',
    difficulty: 'Intermediate',
    prompt: 'List all sections with their course name for courses that belong to a department under faculty "FASS".',
    ans: "SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE c.department_code IN (SELECT department_code FROM department WHERE faculty_name = 'FASS');"
  },
  {
    id: 'L3Q20',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Sections above avg enrollment',
    difficulty: 'Intermediate',
    prompt: 'List all sections with their course name for sections whose enrolled student count (from take) is above the average enrollment per section.',
    ans: 'SELECT sec.section_id, c.course_name FROM section sec JOIN course c ON sec.course_code = c.course_code WHERE sec.section_id IN (SELECT section_id FROM take GROUP BY section_id HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM take GROUP BY section_id) sub));'
  },
  {
    id: 'L3Q21',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Sections taught by busy instructors',
    difficulty: 'Intermediate',
    prompt: "List all sections with their instructor's name for instructors who teach more than one section.",
    ans: 'SELECT sec.section_id, i.instructor_name FROM section sec JOIN instructor i ON sec.instructor_id = i.instructor_id WHERE sec.instructor_id IN (SELECT instructor_id FROM section GROUP BY instructor_id HAVING COUNT(*) > 1);'
  },
  {
    id: 'L3Q22',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Sections held in COM1',
    difficulty: 'Intermediate',
    prompt: "List all sections with their classroom's building for sections held in classrooms located in building \"COM1\".",
    ans: "SELECT sec.section_id, cl.building FROM section sec JOIN classroom cl ON sec.classroom_id = cl.classroom_id WHERE cl.classroom_id IN (SELECT classroom_id FROM classroom WHERE building = 'COM1');"
  },
  {
    id: 'L3Q23',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Classrooms above avg hosted sections',
    difficulty: 'Intermediate',
    prompt: 'List all classrooms with their building for classrooms that have hosted more sections than the average number of sections per classroom.',
    ans: 'SELECT cl.classroom_id, cl.building FROM classroom cl JOIN section sec ON cl.classroom_id = sec.classroom_id GROUP BY cl.classroom_id, cl.building HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM section GROUP BY classroom_id) sub);'
  },
  {
    id: 'L3Q24',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Sections by assoc profs in early depts',
    difficulty: 'Intermediate',
    prompt: "List all sections with their instructor's name for sections taught by instructors ranked \"associate professor\" who belong to a department starting a program before '2020-01-01'.",
    ans: "SELECT sec.section_id, i.instructor_name FROM section sec JOIN instructor i ON sec.instructor_id = i.instructor_id WHERE i.instructor_rank = 'associate professor' AND i.department_code IN (SELECT department_code FROM department WHERE start_date < DATE('2020-01-01'));"
  },
  {
    id: 'L3Q25',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Take records for heavy takers',
    difficulty: 'Intermediate',
    prompt: "List all take records with the student's name for students who have taken more than 2 sections.",
    ans: 'SELECT t.student_id, s.student_firstname, s.student_lastname, t.section_id, t.grade FROM take t JOIN student s ON t.student_id = s.student_id WHERE t.student_id IN (SELECT student_id FROM take GROUP BY student_id HAVING COUNT(*) > 2);'
  },
  {
    id: 'L3Q26',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'A+ CS majors take records',
    difficulty: 'Intermediate',
    prompt: 'List all take records with the student name for students whose grade is "A+" and whose major is "computer science".',
    ans: "SELECT t.student_id, s.student_firstname, s.student_lastname, t.section_id, t.grade FROM take t JOIN student s ON t.student_id = s.student_id WHERE t.grade = 'A+' AND t.student_id IN (SELECT student_id FROM student WHERE student_major = 'computer science');"
  },
  {
    id: 'L3Q27',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Monday take records',
    difficulty: 'Intermediate',
    prompt: "List all take records with the section's daytime for sections held on \"Monday\".",
    ans: "SELECT t.student_id, t.section_id, sec.section_daytime FROM take t JOIN section sec ON t.section_id = sec.section_id WHERE t.section_id IN (SELECT section_id FROM section WHERE section_daytime LIKE 'Monday%');"
  },
  {
    id: 'L3Q28',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Take records for BIZ faculty students',
    difficulty: 'Intermediate',
    prompt: "List all take records with the student's name for students enrolled in a department that belongs to faculty \"BIZ\".",
    ans: "SELECT t.student_id, s.student_firstname, s.student_lastname, t.section_id FROM take t JOIN student s ON t.student_id = s.student_id WHERE s.department_code IN (SELECT department_code FROM department WHERE faculty_name = 'BIZ');"
  },
  {
    id: 'L3Q29',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Take records for assoc prof sections',
    difficulty: 'Intermediate',
    prompt: 'List all take records with the section course_code for sections taught by an instructor ranked "associate professor".',
    ans: "SELECT t.student_id, t.section_id, sec.course_code FROM take t JOIN section sec ON t.section_id = sec.section_id WHERE sec.instructor_id IN (SELECT instructor_id FROM instructor WHERE instructor_rank = 'associate professor');"
  },
  {
    id: 'L3Q30',
    levelId: 'L3',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Faculties above avg department count',
    difficulty: 'Intermediate',
    prompt: "List all faculties with the dean's name for faculties whose total number of departments exceeds the average number of departments per faculty.",
    ans: 'SELECT f.faculty_name, i.instructor_name AS dean_name FROM faculty f JOIN instructor i ON f.dean_id = i.instructor_id WHERE f.faculty_name IN (SELECT faculty_name FROM department GROUP BY faculty_name HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM department GROUP BY faculty_name) sub));'
  },
  {
    id: 'L4Q1',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Students completed all CS sections',
    difficulty: 'Advanced',
    prompt: 'List students who have completed every section offered under the "CS" department.',
    ans: "SELECT s.student_id, s.student_firstname, s.student_lastname FROM student s JOIN take t ON s.student_id = t.student_id JOIN section sec ON t.section_id = sec.section_id JOIN course c ON sec.course_code = c.course_code WHERE c.department_code = 'CS' GROUP BY s.student_id, s.student_firstname, s.student_lastname HAVING COUNT(DISTINCT sec.section_id) = (SELECT COUNT(*) FROM section sec2 JOIN course c2 ON sec2.course_code = c2.course_code WHERE c2.department_code = 'CS');"
  },
  {
    id: 'L4Q2',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Instructors above avg distinct courses',
    difficulty: 'Advanced',
    prompt: 'List instructors who teach more distinct courses than the average number of distinct courses taught per instructor.',
    ans: 'SELECT i.instructor_id, i.instructor_name, COUNT(DISTINCT sec.course_code) AS num_courses FROM instructor i JOIN section sec ON i.instructor_id = sec.instructor_id GROUP BY i.instructor_id, i.instructor_name HAVING COUNT(DISTINCT sec.course_code) > (SELECT AVG(course_cnt) FROM (SELECT COUNT(DISTINCT course_code) AS course_cnt FROM section GROUP BY instructor_id) sub);'
  },
  {
    id: 'L4Q3',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Students across multiple departments',
    difficulty: 'Advanced',
    prompt: 'List students who have taken courses from more than one distinct department, along with the number of distinct departments.',
    ans: 'SELECT s.student_id, s.student_firstname, s.student_lastname, COUNT(DISTINCT c.department_code) AS num_departments FROM student s JOIN take t ON s.student_id = t.student_id JOIN section sec ON t.section_id = sec.section_id JOIN course c ON sec.course_code = c.course_code GROUP BY s.student_id, s.student_firstname, s.student_lastname HAVING COUNT(DISTINCT c.department_code) > 1;'
  },
  {
    id: 'L4Q4',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Courses with most instructors',
    difficulty: 'Advanced',
    prompt: 'List the course(s) that have been taught by the highest number of distinct instructors.',
    ans: 'SELECT c.course_code, c.course_name, COUNT(DISTINCT sec.instructor_id) AS num_instructors FROM course c JOIN section sec ON c.course_code = sec.course_code GROUP BY c.course_code, c.course_name HAVING COUNT(DISTINCT sec.instructor_id) = (SELECT MAX(instr_cnt) FROM (SELECT COUNT(DISTINCT instructor_id) AS instr_cnt FROM section GROUP BY course_code) sub);'
  },
  {
    id: 'L4Q5',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Never below A- (2+ sections)',
    difficulty: 'Advanced',
    prompt: 'List students who have taken at least 2 sections and have never received a grade below "A-".',
    ans: "SELECT s.student_id, s.student_firstname, s.student_lastname FROM student s WHERE s.student_id IN (SELECT student_id FROM take GROUP BY student_id HAVING COUNT(*) >= 2) AND s.student_id NOT IN (SELECT student_id FROM take WHERE grade NOT IN ('A+', 'A', 'A-'));"
  },
  {
    id: 'L4Q6',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Departments with highest avg enrollment',
    difficulty: 'Advanced',
    prompt: 'List the department(s) with the highest average number of enrolled students per section.',
    ans: 'SELECT d.department_code, d.department_name, AVG(sc.num_students) AS avg_enrollment FROM department d JOIN course c ON d.department_code = c.department_code JOIN section sec ON c.course_code = sec.course_code JOIN (SELECT section_id, COUNT(*) AS num_students FROM take GROUP BY section_id) sc ON sec.section_id = sc.section_id GROUP BY d.department_code, d.department_name HAVING AVG(sc.num_students) = (SELECT MAX(avg_enroll) FROM (SELECT d2.department_code, AVG(sc2.num_students) AS avg_enroll FROM department d2 JOIN course c2 ON d2.department_code = c2.department_code JOIN section sec2 ON c2.course_code = sec2.course_code JOIN (SELECT section_id, COUNT(*) AS num_students FROM take GROUP BY section_id) sc2 ON sec2.section_id = sc2.section_id GROUP BY d2.department_code) sub);'
  },
  {
    id: 'L4Q7',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Faculties above avg sections',
    difficulty: 'Advanced',
    prompt: 'List the faculty(ies) whose total number of sections offered exceeds the average number of sections offered per faculty.',
    ans: 'SELECT f.faculty_name, COUNT(sec.section_id) AS total_sections FROM faculty f JOIN department d ON f.faculty_name = d.faculty_name JOIN course c ON d.department_code = c.department_code JOIN section sec ON c.course_code = sec.course_code GROUP BY f.faculty_name HAVING COUNT(sec.section_id) > (SELECT AVG(cnt) FROM (SELECT f2.faculty_name, COUNT(sec2.section_id) AS cnt FROM faculty f2 JOIN department d2 ON f2.faculty_name = d2.faculty_name JOIN course c2 ON d2.department_code = c2.department_code JOIN section sec2 ON c2.course_code = sec2.course_code GROUP BY f2.faculty_name) sub);'
  },
  {
    id: 'L4Q8',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Heads not teaching',
    difficulty: 'Advanced',
    prompt: 'List department heads (instructors listed as a head_id) who are not currently teaching any section.',
    ans: 'SELECT i.instructor_id, i.instructor_name FROM instructor i WHERE i.instructor_id IN (SELECT head_id FROM department) AND i.instructor_id NOT IN (SELECT instructor_id FROM section);'
  },
  {
    id: 'L4Q9',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Students taught by home department instructors',
    difficulty: 'Advanced',
    prompt: 'List students who are taking at least one course taught by an instructor from their own home department.',
    ans: 'SELECT DISTINCT s.student_id, s.student_firstname, s.student_lastname FROM student s WHERE s.student_id IN (SELECT t.student_id FROM take t JOIN section sec ON t.section_id = sec.section_id JOIN instructor i ON sec.instructor_id = i.instructor_id WHERE i.department_code = s.department_code);'
  },
  {
    id: 'L4Q10',
    levelId: 'L4',
    datasetName: 'UniversityEnrollmentDB',
    title: 'Classrooms with multi-instructor & multi-dept',
    difficulty: 'Advanced',
    prompt: 'List classrooms that have hosted sections taught by more than one distinct instructor and belonging to more than one distinct department.',
    ans: 'SELECT cl.classroom_id, cl.building, COUNT(DISTINCT sec.instructor_id) AS num_instructors, COUNT(DISTINCT c.department_code) AS num_departments FROM classroom cl JOIN section sec ON cl.classroom_id = sec.classroom_id JOIN course c ON sec.course_code = c.course_code GROUP BY cl.classroom_id, cl.building HAVING COUNT(DISTINCT sec.instructor_id) > 1 AND COUNT(DISTINCT c.department_code) > 1;'
  },
];