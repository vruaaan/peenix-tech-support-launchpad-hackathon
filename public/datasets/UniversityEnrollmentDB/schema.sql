-- Generated for browser (DuckDB) loading.
-- Source of truth lives in: db/UniversityEnrollment/schema.sql

CREATE TABLE IF NOT EXISTS faculty (
  faculty_name TEXT NOT NULL,
  faculty_office TEXT NOT NULL,
  faculty_phone TEXT NOT NULL,
  dean_id TEXT,
  PRIMARY KEY (faculty_name)
);

CREATE TABLE IF NOT EXISTS department (
  department_name TEXT NOT NULL,
  department_code TEXT NOT NULL,
  department_office TEXT NOT NULL,
  department_phone TEXT NOT NULL,
  faculty_name TEXT NOT NULL,
  head_id TEXT,
  start_date DATE NOT NULL,
  PRIMARY KEY (department_code)
);

CREATE TABLE IF NOT EXISTS course (
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  course_level INTEGER NOT NULL,
  course_hours INTEGER NOT NULL,
  course_description TEXT NOT NULL,
  department_code TEXT NOT NULL,
  PRIMARY KEY (course_code)
);

CREATE TABLE IF NOT EXISTS instructor (
  instructor_id TEXT NOT NULL,
  instructor_name TEXT NOT NULL,
  instructor_office TEXT NOT NULL,
  instructor_phone TEXT NOT NULL,
  instructor_rank TEXT NOT NULL,
  department_code TEXT NOT NULL,
  PRIMARY KEY (instructor_id)
);

CREATE TABLE IF NOT EXISTS student (
  student_id TEXT NOT NULL,
  student_firstname TEXT NOT NULL,
  student_secondname TEXT,
  student_lastname TEXT NOT NULL,
  student_major TEXT NOT NULL,
  student_address TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  student_dob DATE NOT NULL,
  department_code TEXT NOT NULL,
  PRIMARY KEY (student_id)
);

CREATE TABLE IF NOT EXISTS classroom (
  classroom_id TEXT NOT NULL,
  building TEXT NOT NULL,
  room TEXT NOT NULL,
  PRIMARY KEY (classroom_id)
);

CREATE TABLE IF NOT EXISTS section (
  section_id TEXT NOT NULL,
  section_number INTEGER NOT NULL,
  section_semester TEXT NOT NULL,
  section_year TEXT NOT NULL,
  section_daytime TEXT NOT NULL,
  classroom_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  instructor_id TEXT NOT NULL,
  PRIMARY KEY (section_id)
);

CREATE TABLE IF NOT EXISTS take (
  student_id TEXT NOT NULL,
  section_id TEXT NOT NULL,
  grade TEXT NOT NULL,
  PRIMARY KEY (student_id, section_id)
);

