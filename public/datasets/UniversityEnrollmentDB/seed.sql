INSERT INTO faculty (faculty_name, faculty_office, faculty_phone, dean_id) VALUES
  ('SOC', 'COM1-01-01', '6111-1111', NULL),
  ('FASS', 'AS1-01-01', '6222-1111', NULL),
  ('BIZ', 'BIZ1-01-01', '6333-1111', NULL);

INSERT INTO department (department_name, department_code, department_office, department_phone, faculty_name, head_id, start_date) VALUES
  ('Computer Science', 'CS', 'COM1-02-01', '6111-2222', 'SOC', NULL, DATE '2021-01-01'),
  ('Information Systems and Analytics', 'DISA', 'COM1-03-01', '6111-3333', 'SOC', NULL, DATE '2020-01-01'),
  ('Economics', 'ECON', 'AS1-02-01', '6222-2222', 'FASS', NULL, DATE '2021-07-01'),
  ('Philosophy', 'PHL', 'AS1-03-01', '6222-3333', 'FASS', NULL, DATE '2019-12-01'),
  ('Marketing', 'MKT', 'BIZ1-02-01', '6333-2222', 'BIZ', NULL, DATE '2020-08-01'),
  ('Finance', 'FIN', 'BIZ1-03-01', '6333-3333', 'BIZ', NULL, DATE '2019-01-01');

INSERT INTO course (course_code, course_name, course_level, course_hours, course_description, department_code) VALUES
  ('CS101', 'Introduction to Algorithms', 1, 50, 'This course offers introduction to basic computing algorithms and programming methods.', 'CS'),
  ('BT101', 'Introduction to Business Analytics', 1, 50, 'This course offers introduction to basic business analytics methods.', 'DISA'),
  ('EC400', 'Behavioral Economics', 4, 60, 'This course introduces behavioral economics theories and research.', 'ECON'),
  ('PL201', 'Chinese Philosophy', 2, 45, 'This course introduces Chinese philosophy schools and theories.', 'PHL'),
  ('MKT350', 'Marketing Case Discussion', 3, 40, 'This course enables students to discuss successful marketing cases.', 'MKT'),
  ('FIN300', 'International Financial Markets and Institutions', 3, 55, 'This course introduces international financial markets and institutions.', 'FIN');

INSERT INTO instructor (instructor_id, instructor_name, instructor_office, instructor_phone, instructor_rank, department_code) VALUES
  ('A1', 'John', 'COM1-02-02', '6111-4444', 'full professor', 'CS'),
  ('A2', 'Mike', 'COM1-02-03', '6111-5555', 'associate professor', 'CS'),
  ('A3', 'Emma', 'COM1-03-02', '6111-6666', 'full professor', 'DISA'),
  ('B1', 'Rachel', 'AS-02-02', '6222-44444', 'full professor', 'ECON'),
  ('B2', 'Monica', 'AS-02-03', '6222-5555', 'associate professor', 'ECON'),
  ('B3', 'Chandler', 'AS-03-02', '6222-6666', 'assistant professor', 'PHL'),
  ('C1', 'Ross', 'BIZ1-02-02', '6333-4444', 'associate professor', 'MKT'),
  ('C2', 'Joey', 'BIZ1-02-03', '6333-5555', 'assistant professor', 'MKT'),
  ('C3', 'Phobe', 'BIZ1-03-02', '6333-6666', 'associate professor', 'FIN');

UPDATE faculty SET dean_id = 'A1' WHERE faculty_name = 'SOC';
UPDATE faculty SET dean_id = 'B1' WHERE faculty_name = 'FASS';
UPDATE faculty SET dean_id = 'C1' WHERE faculty_name = 'BIZ';

UPDATE department SET head_id = 'A2' WHERE department_code = 'CS';
UPDATE department SET head_id = 'A3' WHERE department_code = 'DISA';
UPDATE department SET head_id = 'B2' WHERE department_code = 'ECON';
UPDATE department SET head_id = 'B3' WHERE department_code = 'PHL';
UPDATE department SET head_id = 'C2' WHERE department_code = 'MKT';
UPDATE department SET head_id = 'C3' WHERE department_code = 'FIN';

INSERT INTO student (student_id, student_firstname, student_secondname, student_lastname, student_major, student_address, student_phone, student_dob, department_code) VALUES
  ('A0001', 'Mary', NULL, 'Lee', 'computer science', '1 Pasir Panjang Road', '5111-1111', DATE '2000-01-01', 'CS'),
  ('A0002', 'Charlotte', NULL, 'Wong', 'business analytics', '2 Pasir Panjang Road', '5111-2222', DATE '2000-02-01', 'DISA'),
  ('A0003', 'Olivia', NULL, 'Tan', 'business analytics', '3 Pasir Panjang Road', '5111-3333', DATE '2000-03-01', 'DISA'),
  ('A0004', 'Noah', NULL, 'Lee', 'economics', '4 Pasir Panjang Road', '5111-4444', DATE '2000-04-01', 'ECON'),
  ('A0005', 'Alan', NULL, 'Wong', 'asian philosophy', '5 Pasir Panjang Road', '5111-5555', DATE '2000-05-01', 'PHL'),
  ('A0006', 'William', NULL, 'Tan', 'marketing', '6 Pasir Panjang Road', '5111-6666', DATE '2000-06-01', 'MKT'),
  ('A0007', 'Mia', NULL, 'Lee', 'financial management', '7 Pasir Panjang Road', '5111-7777', DATE '2000-07-01', 'FIN');

INSERT INTO classroom (classroom_id, building, room) VALUES
  ('MR1', 'COM1', '04-01'),
  ('MR2', 'COM1', '04-02'),
  ('SR1', 'AS1', '04-01'),
  ('SR2', 'AS1', '04-02'),
  ('LT1', 'BIZ1', '04-01'),
  ('LT2', 'BIZ1', '04-02');

INSERT INTO section (section_id, section_number, section_semester, section_year, section_daytime, classroom_id, course_code, instructor_id) VALUES
  ('CS101-01', 1, 'Semester1', 'AY2020/2021', 'Monday 9AM-11AM', 'MR1', 'CS101', 'A1'),
  ('CS101-02', 2, 'Semester1', 'AY2020/2021', 'Thursday 3PM-5PM', 'MR2', 'CS101', 'A2'),
  ('BT101-01', 1, 'Semester1', 'AY2020/2021', 'Tuesday 9AM-11AM', 'MR1', 'BT101', 'A3'),
  ('BT101-02', 2, 'Semester1', 'AY2020/2021', 'Wednesday 2PM-4PM', 'MR2', 'BT101', 'A3'),
  ('EC400-01', 1, 'Semester1', 'AY2020/2021', 'Friday 2PM-4PM', 'SR1', 'EC400', 'B1'),
  ('EC400-02', 2, 'Semester1', 'AY2020/2021', 'Tuesday 3PM-5PM', 'SR2', 'EC400', 'B2'),
  ('PL201-01', 1, 'Semester1', 'AY2020/2021', 'Monday 2PM-4PM', 'SR1', 'PL201', 'B3'),
  ('PL201-02', 2, 'Semester1', 'AY2020/2021', 'Thursday 9AM-11AM', 'SR1', 'PL201', 'B3'),
  ('MKT350-01', 1, 'Semester1', 'AY2020/2021', 'Wednesday 9AM-11AM', 'LT1', 'MKT350', 'C1'),
  ('MKT350-02', 2, 'Semester1', 'AY2020/2021', 'Friday 9AM-11AM', 'LT2', 'MKT350', 'C2'),
  ('FIN300-01', 1, 'Semester1', 'AY2020/2021', 'Tuesday 9AM-11AM', 'LT1', 'FIN300', 'C3'),
  ('FIN300-02', 2, 'Semester1', 'AY2020/2021', 'Wednesday 9AM-11AM', 'LT2', 'FIN300', 'C3');

INSERT INTO take (student_id, section_id, grade) VALUES
  ('A0001', 'CS101-01', 'A'),
  ('A0001', 'BT101-01', 'A+'),
  ('A0001', 'FIN300-02', 'A'),
  ('A0002', 'CS101-01', 'A-'),
  ('A0002', 'BT101-01', 'A'),
  ('A0002', 'FIN300-02', 'A+'),
  ('A0003', 'BT101-02', 'B+'),
  ('A0003', 'FIN300-01', 'B'),
  ('A0003', 'MKT350-02', 'A-'),
  ('A0003', 'EC400-01', 'A'),
  ('A0004', 'EC400-01', 'A'),
  ('A0004', 'FIN300-01', 'A-'),
  ('A0004', 'MKT350-01', 'A+'),
  ('A0005', 'PL201-01', 'A+'),
  ('A0005', 'MKT350-01', 'A+'),
  ('A0005', 'BT101-02', 'B+'),
  ('A0006', 'MKT350-02', 'B'),
  ('A0006', 'CS101-02', 'B-'),
  ('A0006', 'BT101-02', 'B+'),
  ('A0007', 'FIN300-02', 'B+'),
  ('A0007', 'EC400-02', 'A-'),
  ('A0007', 'MKT350-02', 'A');

