export const practiceLevels = [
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
];

export const practiceQuestions = [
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
];
