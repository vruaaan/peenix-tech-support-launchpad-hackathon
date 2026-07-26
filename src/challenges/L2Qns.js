import { withBlocksNeeded } from './blocksNeeded.js';

const level2QuestionsRaw = [
  {
    "id": "L2Q1",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Year above overall avg",
    "difficulty": "Beginner",
    "prompt": "Find all students whose year is greater than the average year of all students.",
    "hint": "put a subquery in WHERE : COLUMN > SUBQUERY, building the subquery to find the average year of all students.",
    "ans": "SELECT * FROM cefest WHERE year > (SELECT AVG(year) FROM cefest);"
  },
  {
    "id": "L2Q2",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "First choice above overall avg",
    "difficulty": "Beginner",
    "prompt": "List students whose first_choice is higher than the average first_choice across all students.",
    "hint": "put a subquery in WHERE : first_choice > SUBQUERY, building the subquery to find the average first_choice of all students.",
    "ans": "SELECT * FROM cefest WHERE first_choice > (SELECT AVG(first_choice) FROM cefest);"
  },
  {
    "id": "L2Q3",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Third choice above overall avg",
    "difficulty": "Beginner",
    "prompt": "List all students whose third_choice is above the overall average third_choice.",
    "hint": "put a subquery in WHERE : COLUMN > SUBQUERY, building the subquery to find the average third_choice of all students..",
    "ans": "SELECT * FROM cefest WHERE third_choice > (SELECT AVG(third_choice) FROM cefest);"
  },
  {
    "id": "L2Q4",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "First choice above faculty avg",
    "difficulty": "Beginner",
    "prompt": "Find students whose first_choice is higher than the average first_choice of students in their own faculty.",
    "hint": "use a correlated subquery matching faculty: WHERE c2.faculty = c1.faculty.",
    "ans": "SELECT * FROM cefest c1 WHERE first_choice > (SELECT AVG(c2.first_choice) FROM cefest c2 WHERE c2.faculty = c1.faculty);"
  },
  {
    "id": "L2Q5",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Year above house avg",
    "difficulty": "Beginner",
    "prompt": "Find students whose year is above the average year of students in their own house.",
    "hint": "use a correlated subquery matching house: WHERE c2.house = c1.house.",
    "ans": "SELECT * FROM cefest c1 WHERE year > (SELECT AVG(c2.year) FROM cefest c2 WHERE c2.house = c1.house);"
  },
  {
    "id": "L2Q6",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Oldest in each house",
    "difficulty": "Beginner",
    "prompt": "List students who are the oldest (highest year) within their own house, including the name, house and year.",
    "hint": "compare year to a correlated MAX(year) for the same house.",
    "ans": "SELECT name, house, year FROM cefest c1 WHERE year = (SELECT MAX(c2.year) FROM cefest c2 WHERE c2.house = c1.house);"
  },
  {
    "id": "L2Q7",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Faculties with > 30 students",
    "difficulty": "Beginner",
    "prompt": "List all students whose faculty is one of the faculties that has more than 30 students.",
    "hint": "use IN with a GROUP BY subquery: faculty IN (SELECT faculty ... HAVING COUNT(*) > 30).",
    "ans": "SELECT * FROM cefest WHERE faculty IN (SELECT faculty FROM cefest GROUP BY faculty HAVING COUNT(*) > 30);"
  },
  {
    "id": "L2Q8",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Majors with < 10 students",
    "difficulty": "Beginner",
    "prompt": "Find students whose major is one of the majors with fewer than 10 students.",
    "hint": "use IN with a GROUP BY subquery: major IN (SELECT major ... HAVING COUNT(*) < 10).",
    "ans": "SELECT * FROM cefest WHERE major IN (SELECT major FROM cefest GROUP BY major HAVING COUNT(*) < 10);"
  },
  {
    "id": "L2Q9",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "tele_handle not in first_choice=12",
    "difficulty": "Beginner",
    "prompt": "List students whose tele_handle is not among students who selected first_choice = 12.",
    "hint": "use NOT IN with a subquery of tele_handle values for first_choice = 12.",
    "ans": "SELECT * FROM cefest WHERE tele_handle NOT IN (SELECT tele_handle FROM cefest WHERE first_choice = 12);"
  },
  {
    "id": "L2Q10",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Majors with any Year 4 student",
    "difficulty": "Beginner",
    "prompt": "List distinct major values where at least one student in that major is in Year 4.",
    "hint": "use EXISTS with a correlated condition (c2.major = c1.major) and c2.year = 4.",
    "ans": "SELECT DISTINCT major FROM cefest c1 WHERE EXISTS (SELECT 1 FROM cefest c2 WHERE c2.major = c1.major AND c2.year = 4);"
  },
  {
    "id": "L2Q11",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Houses with all choices > 10",
    "difficulty": "Beginner",
    "prompt": "find distinct house values where at least one student has all three choices (first_choice, second_choice, third_choice) above 10.",
    "ans": "SELECT DISTINCT house FROM cefest c1 WHERE EXISTS (SELECT 1 FROM cefest c2 WHERE c2.house = c1.house AND c2.first_choice > 10 AND c2.second_choice > 10 AND c2.third_choice > 10);"
  },
  {
    "id": "L2Q12",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Faculties above avg students",
    "difficulty": "Beginner",
    "prompt": "Find faculties where the number of students, named num_students, is greater than the average number of students per faculty.",
    "ans": "SELECT faculty, COUNT(*) AS num_students FROM cefest GROUP BY faculty HAVING COUNT(*) > (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY faculty) sub);"
  },
  {
    "id": "L2Q13",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Majors below avg students",
    "difficulty": "Beginner",
    "prompt": "Find majors where the number of students, named num_students, is less than the average number of students per major.",
    "ans": "SELECT major, COUNT(*) AS num_students FROM cefest GROUP BY major HAVING COUNT(*) < (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY major) sub);"
  },
  {
    "id": "L2Q14",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Houses with max count",
    "difficulty": "Beginner",
    "prompt": "List houses where the count of students, named num_students, is equal to the maximum house count.",
    "ans": "SELECT house, COUNT(*) AS num_students FROM cefest GROUP BY house HAVING COUNT(*) = (SELECT MAX(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY house) sub);"
  },
  {
    "id": "L2Q15",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Second-highest faculty count",
    "difficulty": "Beginner",
    "prompt": "Find the faculty with the second-highest number of students, named num_students, using a subquery to exclude the max.",
    "ans": "SELECT faculty, COUNT(*) AS num_students FROM cefest GROUP BY faculty HAVING COUNT(*) = (SELECT MAX(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY faculty) sub WHERE cnt < (SELECT MAX(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY faculty) sub2));"
  },
  {
    "id": "L2Q16",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Genders below avg count",
    "difficulty": "Beginner",
    "prompt": "List genders where the number of students, named num_students, is below the overall average count per gender.",
    "ans": "SELECT gender, COUNT(*) AS num_students FROM cefest GROUP BY gender HAVING COUNT(*) < (SELECT AVG(cnt) FROM (SELECT COUNT(*) AS cnt FROM cefest GROUP BY gender) sub);"
  },
  {
    "id": "L2Q17",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Major with highest avg first_choice",
    "difficulty": "Beginner",
    "prompt": "Find the major with the highest average first_choice value, named avg_first_choice.",
    "ans": "SELECT major, AVG(first_choice) AS avg_first_choice FROM cefest GROUP BY major HAVING AVG(first_choice) = (SELECT MAX(avg_fc) FROM (SELECT AVG(first_choice) AS avg_fc FROM cefest GROUP BY major) sub);"
  },
  {
    "id": "L2Q18",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "House with lowest avg year",
    "difficulty": "Beginner",
    "prompt": "Find the house with the lowest average year, named avg_year.",
    "ans": "SELECT house, AVG(year) AS avg_year FROM cefest GROUP BY house HAVING AVG(year) = (SELECT MIN(avg_yr) FROM (SELECT AVG(year) AS avg_yr FROM cefest GROUP BY house) sub);"
  },
  {
    "id": "L2Q19",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Top 3 first-choice trails",
    "difficulty": "Beginner",
    "prompt": "Find all students whose first_choice is one of the 3 most common first_choice values.",
    "ans": "SELECT * FROM cefest WHERE first_choice IN (SELECT first_choice FROM cefest GROUP BY first_choice ORDER BY COUNT(*) DESC LIMIT 3);"
  },
  {
    "id": "L2Q20",
    "levelId": "L2",
    "datasetName": "cefest.csv",
    "title": "Faculties without Year 1 students",
    "difficulty": "Beginner",
    "prompt": "Find all students whose faculty is not among the faculties that have at least one Year 1 student.",
    "ans": "SELECT * FROM cefest WHERE faculty NOT IN (SELECT faculty FROM cefest WHERE year = 1);"
  }
];

export const level2Questions = withBlocksNeeded(level2QuestionsRaw);
