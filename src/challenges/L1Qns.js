import { withBlocksNeeded } from './blocksNeeded.js';

const level1QuestionsRaw = [
  {
    "id": "L1Q1",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Math expression",
    "difficulty": "Beginner",
    "prompt": "Show name and the average of (first_choice, second_choice, third_choice) renaming the column as avg_choice.",
    "hint": "compute (first_choice + second_choice + third_choice) / 3.0 and alias it as avg_choice.",
    "ans": "SELECT name, (first_choice + second_choice + third_choice) / 3.0 AS avg_choice FROM cefest;"
  },
  {
    "id": "L1Q2",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Top 5 by computed value",
    "difficulty": "Beginner",
    "prompt": "Show the 5 students with the highest avg_choice (average of the 3 choices).",
    "hint": "use ORDER BY avg_choice DESC and LIMIT 5, avg_choice can be computed in SELECT.",
    "ans": "SELECT name, (first_choice + second_choice + third_choice) / 3.0 AS avg_choice FROM cefest ORDER BY avg_choice DESC LIMIT 5;"
  },
  {
    "id": "L1Q3",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Group count",
    "difficulty": "Beginner",
    "prompt": "Count how many students are in each house, storing it as num_students",
    "hint": "use COUNT(*) to select the rows and then GROUP BY COLUMN to group by the column itself.",
    "ans": "SELECT house, COUNT(*) AS num_students FROM cefest GROUP BY house;"
  },
  {
    "id": "L1Q4",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Group + sort",
    "difficulty": "Beginner",
    "prompt": "Count students per faculty, storing it as num_students and sort from most to least.",
    "hint": "use COUNT(*), assign the new column a name and then GROUP BY another column before ORDER BY to order it by a certain COLUMN",
    "ans": "SELECT faculty, COUNT(*) AS num_students FROM cefest GROUP BY faculty ORDER BY num_students DESC;"
  },
  {
    "id": "L1Q5",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "HAVING (filter groups)",
    "difficulty": "Beginner",
    "prompt": "Show houses that have at least 10 students.",
    "hint": "use HAVING COUNT(*) >= VALUE after GROUP BY COLUMN. HAVING is used instead of WHERE for conditions when aggregate functions are used",
    "ans": "SELECT house, COUNT(*) FROM cefest GROUP BY house HAVING COUNT(*) >= 10;"
  },
  {
    "id": "L1Q6",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Two-level ORDER BY",
    "difficulty": "Beginner",
    "prompt": "Order students by year (ascending), then by name (ascending).",
    "hint": "use ORDER BY COLUMN ASC, COLUMN ASC to utilise 2 sorting keys",
    "ans": "SELECT * FROM cefest ORDER BY year ASC, name ASC;"
  },
  {
    "id": "L1Q7",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "LIMIT + OFFSET",
    "difficulty": "Beginner",
    "prompt": "Show 5 rows starting from the 6th row (i.e. skip 5 rows, then take 5).",
    "hint": "use OFFSET 5 to skip the first 5 rows before using LIMIT",
    "ans": "SELECT * FROM cefest LIMIT 5 OFFSET 5;"
  },
  {
    "id": "L1Q8",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Putting it together",
    "difficulty": "Beginner",
    "prompt": "Show name, house, and year for year 2–4 students, ordered by year then name, and only show the first 10 rows.",
    "hint": "use WHERE COLUMN BETWEEN to set an interval for the filtering conditon, then ORDER BY COLUMN COLUMN before using LIMIT.",
    "ans": "SELECT name, house, year FROM cefest WHERE year BETWEEN 2 AND 4 ORDER BY year ASC, name ASC LIMIT 10;"
  },
  {
    "id": "L1Q9",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Roc house students",
    "difficulty": "Beginner",
    "prompt": "Select all columns for every student in \"Roc\" house.",
    "hint": "use WHERE house = 'Roc'.",
    "ans": "SELECT * FROM cefest WHERE house = 'Roc';"
  },
  {
    "id": "L1Q10",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Year 4 contacts",
    "difficulty": "Beginner",
    "prompt": "List the name and email of all students in Year 4.",
    "hint": "select only name and email, then filter with WHERE COLUMN =.",
    "ans": "SELECT name, email FROM cefest WHERE year = 4;"
  },
  {
    "id": "L1Q11",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Distinct faculties",
    "difficulty": "Beginner",
    "prompt": "Find all distinct values in the faculty column.",
    "hint": "use SELECT DISTINCT COLUMN",
    "ans": "SELECT DISTINCT faculty FROM cefest;"
  },
  {
    "id": "L1Q12",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Total contacts count",
    "difficulty": "Beginner",
    "prompt": "Count how many students have an email address, storing the result as total_contacts.",
    "hint": "use COUNT(email), then AS to assign an alias.",
    "ans": "SELECT COUNT(email) AS total_contacts FROM cefest;"
  },
  {
    "id": "L1Q13",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Female students (A→Z)",
    "difficulty": "Beginner",
    "prompt": "List all students whose gender is \"Female\", ordered by name alphabetically.",
    "hint": "use WHERE to set a filtering condition and ORDER BY COLUMN ASC to set the sorting key and sorting direction.",
    "ans": "SELECT * FROM cefest WHERE gender = 'Female' ORDER BY name ASC;"
  },
  {
    "id": "L1Q14",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Students per year",
    "difficulty": "Beginner",
    "prompt": "Find the number of students in each year, storing the column as num_students.",
    "hint": "use COUNT(*) and then AS to assign an alias, then GROUP BY COLUMN to group by a certain column.",
    "ans": "SELECT year, COUNT(*) AS num_students FROM cefest GROUP BY year;"
  },
  {
    "id": "L1Q15",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Computer Science majors",
    "difficulty": "Beginner",
    "prompt": "List all columns of students majoring in \"Computer Science\".",
    "hint": "use WHERE COLUMN = VALUE to set a filtering condition",
    "ans": "SELECT * FROM cefest WHERE major = 'Computer Science';"
  },
  {
    "id": "L1Q16",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Average first choice",
    "difficulty": "Beginner",
    "prompt": "Find the average first_choice value across all students, storing it as avg_first_choice.",
    "hint": "use AVG COLUMN to find the average value of a certain column across all the rows.",
    "ans": "SELECT AVG(first_choice) AS avg_first_choice FROM cefest;"
  },
  {
    "id": "L1Q17",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "First choice = 12",
    "difficulty": "Beginner",
    "prompt": "List students whose first_choice is 12.",
    "hint": "use WHERE first_choice = VALUE to set a filtering condition.",
    "ans": "SELECT * FROM cefest WHERE first_choice = 12;"
  },
  {
    "id": "L1Q18",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Max/min year",
    "difficulty": "Beginner",
    "prompt": "Find the maximum and minimum year values in the dataset, storing the maximum as max_year and minimum as min_year",
    "hint": "use MAX(COLUMN) AS and MIN(year) AS in the same SELECT to assign an alias to both columns .",
    "ans": "SELECT MAX(year) AS max_year, MIN(year) AS min_year FROM cefest;"
  },
  {
    "id": "L1Q19",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Prefer not to say count",
    "difficulty": "Beginner",
    "prompt": "Count how many students did not disclose their gender (i.e. gender = \"Prefer not to say\").",
    "ans": "SELECT COUNT(*) FROM cefest WHERE gender = 'Prefer not to say';"
  },
  {
    "id": "L1Q20",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Law faculty handles",
    "difficulty": "Beginner",
    "prompt": "List all students from \"Faculty of Law\", showing only name and tele_handle.",
    "ans": "SELECT name, tele_handle FROM cefest WHERE faculty = 'Faculty of Law';"
  },
  {
    "id": "L1Q21",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Top 5 by avg choice",
    "difficulty": "Beginner",
    "prompt": "List the top 5 students with the highest average value for their choices (avg of the 3 choices), storing this column as avg_choice",
    "ans": "SELECT *, ((first_choice + second_choice + third_choice) / 3.0) AS avg_choice FROM cefest ORDER BY avg_choice DESC LIMIT 5;"
  },
  {
    "id": "L1Q22",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Students per faculty",
    "difficulty": "Beginner",
    "prompt": "Count the number of students in each faculty, storing the column as num_students",
    "ans": "SELECT faculty, COUNT(*) AS num_students FROM cefest GROUP BY faculty;"
  },
  {
    "id": "L1Q23",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Name starts with S",
    "difficulty": "Beginner",
    "prompt": "Find all students whose name starts with the letter \"S\".",
    "ans": "SELECT * FROM cefest WHERE name LIKE 'S%';"
  },
  {
    "id": "L1Q24",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Phoenix or Roc",
    "difficulty": "Beginner",
    "prompt": "List all students in \"Phoenix\" or \"Roc\" house.",
    "ans": "SELECT * FROM cefest WHERE house IN ('Phoenix', 'Roc');"
  },
  {
    "id": "L1Q25",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Distinct faculties count",
    "difficulty": "Beginner",
    "prompt": "Find the number of distinct faculty values in the dataset, storing it as distinct_faculties.",
    "ans": "SELECT COUNT(DISTINCT faculty) AS distinct_faculties FROM cefest;"
  },
  {
    "id": "L1Q26",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Third choice 3–8",
    "difficulty": "Beginner",
    "prompt": "List all students whose third_choice is between 3 and 8 (inclusive).",
    "ans": "SELECT * FROM cefest WHERE third_choice BETWEEN 3 AND 8;"
  },
  {
    "id": "L1Q27",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Least common first_choice",
    "difficulty": "Beginner",
    "prompt": "Find the trail with the least number of students selecting it as their first_choice, renaming first_choice as trail and the count as signups.",
    "ans": "SELECT first_choice AS trail, COUNT(*) AS signups FROM cefest GROUP BY first_choice ORDER BY signups ASC LIMIT 1;"
  },
  {
    "id": "L1Q28",
    "levelId": "L1",
    "datasetName": "cefest.csv",
    "title": "Top 3 first_choice trails",
    "difficulty": "Beginner",
    "prompt": "Find the top 3 trails with the most students selecting them as their first_choice, renaming first_choice as trail and the count as signups.",
    "ans": "SELECT first_choice AS trail, COUNT(*) AS signups FROM cefest GROUP BY first_choice ORDER BY signups DESC LIMIT 3;"
  }
];

export const level1Questions = withBlocksNeeded(level1QuestionsRaw);
