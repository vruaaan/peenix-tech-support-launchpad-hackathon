import { withBlocksNeeded } from './blocksNeeded.js';

const tutorialQuestionsRaw = [
  {
    "id": "TQ1",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "See the table",
    "difficulty": "Complete Beginner",
    "prompt": "Show all columns for all rows in the dataset.",
    "hint": "start query with SELECT, connect * to indicate all the columns and connect FROM table name (cefest) below.",
    "ans": "SELECT * FROM cefest;"
  },
  {
    "id": "TQ2",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "First 5 rows",
    "difficulty": "Complete Beginner",
    "prompt": "Show only the first 5 rows.",
    "hint": "chain LIMIT at the end of your query to limit the number of rows returned.",
    "ans": "SELECT * FROM cefest LIMIT 5;"
  },
  {
    "id": "TQ3",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Pick two columns",
    "difficulty": "Complete Beginner",
    "prompt": "Show only each student’s name and email.",
    "hint": "chain multiple column blocks to SELECT to select more than one column at once.",
    "ans": "SELECT name, email FROM cefest;"
  },
  {
    "id": "TQ4",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Simple filter (year)",
    "difficulty": "Complete Beginner",
    "prompt": "Show all columns of students in year 1.",
    "hint": "connect WHERE COLUMN = VALUE below FROM to start a filtering condition.",
    "ans": "SELECT * FROM cefest WHERE year = 1;"
  },
  {
    "id": "TQ5",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Simple filter (text)",
    "difficulty": "Complete Beginner",
    "prompt": "Show all students in the \"Dragon\" house.",
    "hint": "text values for filtering conditions need quotes, e.g. house = 'Dragon'.",
    "ans": "SELECT * FROM cefest WHERE house = 'Dragon';"
  },
  {
    "id": "TQ6",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Sort A→Z",
    "difficulty": "Complete Beginner",
    "prompt": "List all columns of students ordered by name A to Z.",
    "hint": "connect ORDER BY COLUMN ASC/DESC after FROM to sort by a specific key.",
    "ans": "SELECT * FROM cefest ORDER BY name ASC;"
  },
  {
    "id": "TQ7",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Sort Z→A",
    "difficulty": "Complete Beginner",
    "prompt": "List all columns of students ordered by name Z to A.",
    "hint": "connect ORDER BY COLUMN ASC/DESC after FROM to sort by a specific key.",
    "ans": "SELECT * FROM cefest ORDER BY name DESC;"
  },
  {
    "id": "TQ8",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Filter + sort",
    "difficulty": "Complete Beginner",
    "prompt": "Show year 4 students ordered by name A to Z.",
    "hint": "chain WHERE and ORDER BY vertically after FROM to filter and sort results",
    "ans": "SELECT * FROM cefest WHERE year = 4 ORDER BY name ASC;"
  },
  {
    "id": "TQ9",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Count rows",
    "difficulty": "Complete Beginner",
    "prompt": "Count the total number of students as total_students.",
    "hint": "connect COUNT(*) after SELECT to count the number of rows and chain AS to assign a new name to the data.",
    "ans": "SELECT COUNT(*) AS total_students FROM cefest;"
  },
  {
    "id": "TQ10",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Count with a condition",
    "difficulty": "Complete Beginner",
    "prompt": "Count how many students are in the \"Garuda\" house as garuda_students.",
    "hint": "use COUNT(*) with WHERE to implement a filter condition.",
    "ans": "SELECT COUNT(*) AS garuda_students FROM cefest WHERE house = 'Garuda';"
  },
  {
    "id": "TQ11",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Distinct values",
    "difficulty": "Complete Beginner",
    "prompt": "Show all distinct houses.",
    "hint": "use SELECT DISTINCT COLUMN to select only DISTINCT entries for the column.",
    "ans": "SELECT DISTINCT house FROM cefest;"
  },
  {
    "id": "TQ12",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Distinct count",
    "difficulty": "Complete Beginner",
    "prompt": "Count how many distinct majors there are as distinct_majors.",
    "hint": "use COUNT(DISTINCT COLUMN) to count the number of distinct values for only a certain column",
    "ans": "SELECT COUNT(DISTINCT major) AS distinct_majors FROM cefest;"
  },
  {
    "id": "TQ13",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "AND condition",
    "difficulty": "Complete Beginner",
    "prompt": "Show all columns of students who are in year 2 AND in the \"Dragon\" house.",
    "hint": "use the AND block to implement 2 filtering conditions.",
    "ans": "SELECT * FROM cefest WHERE year = 2 AND house = 'Dragon';"
  },
  {
    "id": "TQ14",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "OR condition",
    "difficulty": "Complete Beginner",
    "prompt": "Show all columns of students who are in the \"Tulpar\" house OR the \"Garuda\" house.",
    "hint": "use the OR block to implement optionality of 2 filtering conditions.",
    "ans": "SELECT * FROM cefest WHERE house = 'Tulpar' OR house = 'Garuda';"
  },
  {
    "id": "TQ15",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "IN list",
    "difficulty": "Complete Beginner",
    "prompt": "Show all columns for students whose house is either \"Tulpar\" or \"Garuda\" (using IN).",
    "hint": "use WHERE COLUMN IN VALUE VALUE to filter by multiple membership.",
    "ans": "SELECT * FROM cefest WHERE house IN ('Tulpar', 'Garuda');"
  },
  {
    "id": "TQ16",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "BETWEEN (numbers)",
    "difficulty": "Complete Beginner",
    "prompt": "Show all columns of students whose second_choice is between 5 and 10 inclusive.",
    "hint": "use COLUMN BETWEEN to create a filter condition with an interval.",
    "ans": "SELECT * FROM cefest WHERE second_choice BETWEEN 5 AND 10;"
  },
  {
    "id": "TQ17",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "LIKE starts with",
    "difficulty": "Complete Beginner",
    "prompt": "Show all columns of students whose major starts with \"A\".",
    "hint": "use LIKE 'A%' to make a filter condition that checks if something starts with \"A\".",
    "ans": "SELECT * FROM cefest WHERE major LIKE 'A%';"
  },
  {
    "id": "TQ18",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "LIKE contains",
    "difficulty": "Complete Beginner",
    "prompt": "Show all columns of students whose name contains \"a\" anywhere (case-sensitive).",
    "hint": "use LIKE with wildcards: NAME LIKE '%a%' to check if the letter \"a\" appears anywhere.",
    "ans": "SELECT * FROM cefest WHERE name LIKE '%a%';"
  },
  {
    "id": "TQ19",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Column aliases",
    "difficulty": "Complete Beginner",
    "prompt": "Show each student’s name and tele_handle, but rename the columns to StudentName and Telegram.",
    "hint": "use AS to rename columns",
    "ans": "SELECT name AS StudentName, tele_handle AS Telegram FROM cefest;"
  },
  {
    "id": "TQ20",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "MIN and MAX",
    "difficulty": "Complete Beginner",
    "prompt": "Find the minimum and maximum year in the dataset.",
    "hint": "use both MIN COLUMN and MAX COLUMN in the same SELECT.",
    "ans": "SELECT MIN(year), MAX(year) FROM cefest;"
  },
  {
    "id": "TQ21",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Average",
    "difficulty": "Complete Beginner",
    "prompt": "Find the average year of all students, renaming the column as avg_year.",
    "hint": "use AVG COLUMN to find the average value of the column across all rows.",
    "ans": "SELECT AVG(year) AS avg_year FROM cefest;"
  },
  {
    "id": "TQ22",
    "levelId": "T",
    "datasetName": "cefest.csv",
    "title": "Combine filters",
    "difficulty": "Complete Beginner",
    "prompt": "Show students in year 3 whose major starts with \"C\".",
    "hint": "use AND with LIKE: year = 3 AND major LIKE 'C%'.",
    "ans": "SELECT * FROM cefest WHERE year = 3 AND major LIKE 'C%';"
  }
];

export const tutorialQuestions = withBlocksNeeded(tutorialQuestionsRaw);
