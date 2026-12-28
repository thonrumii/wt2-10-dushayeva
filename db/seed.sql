-- sample data for database. run after schema.sql
INSERT INTO courses (id, code, title, credits, trimester, language, capacity, seats_available, topic, notes, created_at, updated_at) VALUES
  ('b6071151-906c-4226-9fa4-4aaf5ba9c6d4', 'WT1208', 'Web Technologies 1', 5, 4, 'en', 30, 29,
   'web_development', 'Done by Dushayeva Aida, student id: 253462',
   '2026-09-01T09:00:00Z', '2026-09-01T09:00:00Z'),
  ('3d1eab68-dafb-40d4-a061-d7fe561dc3c5', 'WT2113', 'Web Technologies 2', 6, 6, 'en', 45, 43,
   'web_development', NULL, '2026-09-01T09:15:00Z', '2026-09-01T09:15:00Z'),
  ('968fd7b3-c964-43b8-9889-7c56aa8b0e0b', 'RL5063', 'Russian Language', 5, 4, 'ru', 25, 25,
   'linguistics', NULL, '2026-09-01T09:30:00Z', '2026-09-01T09:30:00Z'),
  ('2f271ef0-af54-482a-81e9-a7aaee11bf60', 'AD1459', 'Algorithms and Data Structures', 6, 7, 'en', 40, 39,
   'algorithms', NULL, '2026-09-01T09:33:00Z', '2026-09-01T09:33:00Z'),
  ('20cda8d0-f385-4302-96b6-6942cecb1e92', 'SA3684', 'Software Architecture', 8, 10, 'en', 24, 23,
   'software_engineering', NULL, '2026-09-01T09:00:00Z', '2026-09-01T09:00:00Z'),
  ('2314278b-8f7a-4fe2-8aa0-a308b3aeab69', 'KZ1112', 'Kazakh Language Foundations', 4, 1, 'kz', 24, 23,
   'linguistics', NULL, '2026-09-01T09:51:00Z', '2026-09-01T09:51:00Z'),
  ('a1c2a07e-4634-4d17-9cdd-01bb9414e065', 'HK9846', 'History of Kazakhstan', 6, 3, 'kz', 31, 30,
   'history', NULL, '2026-09-01T10:00:00Z', '2026-09-01T10:00:00Z'),
  ('3e7682f8-bbd1-4d40-ae86-f7ccf27e7810', 'DM4723', 'Discrete Mathematics', 5, 8, 'ru', 30, 30,
   'mathematics', NULL, '2026-09-01T10:10:00Z', '2026-09-01T10:11:00Z'),
  ('30000000-0000-4000-8000-000000000001', 'OS1301', 'Operating Systems', 6, 5, 'en', 30, 30,
   'operating_systems', NULL, '2026-09-02T09:00:00Z', '2026-09-02T09:00:00Z'),
  ('30000000-0000-4000-8000-000000000002', 'DB2201', 'Database Systems', 6, 5, 'en', 35, 35,
   'databases', NULL, '2026-09-02T09:10:00Z', '2026-09-02T09:10:00Z');

INSERT INTO students (id, student_code, full_name, created_at) VALUES
  ('10000000-0000-4000-8000-000000000001', '253462', 'Aida Dushayeva', '2026-09-01T09:00:00Z'),
  ('10000000-0000-4000-8000-000000000002', '240101', 'Arman Serikov',  '2026-09-01T09:05:00Z'),
  ('10000000-0000-4000-8000-000000000003', '240217', 'Dana Nurlanova', '2026-09-01T09:10:00Z'),
  ('10000000-0000-4000-8000-000000000004', '240333', 'Timur Askarov',  '2026-09-01T09:15:00Z'),
  ('10000000-0000-4000-8000-000000000005', '240452', 'Aliya Bekova',   '2026-09-01T09:20:00Z'),
  ('10000000-0000-4000-8000-000000000006', '240519', 'Nurlan Omarov',  '2026-09-01T09:25:00Z');

INSERT INTO enrollments (student_id, course_id, grade_percent, status, created_at) VALUES
  ('10000000-0000-4000-8000-000000000001', 'b6071151-906c-4226-9fa4-4aaf5ba9c6d4', 92.50, 'completed', '2026-09-05T10:00:00Z'),
  ('10000000-0000-4000-8000-000000000001', '3d1eab68-dafb-40d4-a061-d7fe561dc3c5', NULL,  'enrolled',  '2026-09-12T10:00:00Z'),
  ('10000000-0000-4000-8000-000000000001', '2f271ef0-af54-482a-81e9-a7aaee11bf60', NULL,  'enrolled',  '2026-10-03T10:00:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'b6071151-906c-4226-9fa4-4aaf5ba9c6d4', NULL,  'enrolled',  '2026-09-05T11:00:00Z'),
  ('10000000-0000-4000-8000-000000000002', '968fd7b3-c964-43b8-9889-7c56aa8b0e0b', 78.00, 'completed', '2026-09-06T10:00:00Z'),
  ('10000000-0000-4000-8000-000000000003', 'b6071151-906c-4226-9fa4-4aaf5ba9c6d4', 85.00, 'completed', '2026-09-05T12:00:00Z'),
  ('10000000-0000-4000-8000-000000000003', '3e7682f8-bbd1-4d40-ae86-f7ccf27e7810', 64.50, 'completed', '2026-10-20T10:00:00Z'),
  ('10000000-0000-4000-8000-000000000004', '3d1eab68-dafb-40d4-a061-d7fe561dc3c5', NULL,  'enrolled',  '2026-09-12T11:00:00Z'),
  ('10000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000002', NULL,  'dropped',   '2026-09-14T10:00:00Z'),
  ('10000000-0000-4000-8000-000000000005', '2f271ef0-af54-482a-81e9-a7aaee11bf60', 71.25, 'completed', '2026-09-20T10:00:00Z'),
  ('10000000-0000-4000-8000-000000000005', '2314278b-8f7a-4fe2-8aa0-a308b3aeab69', NULL,  'enrolled',  '2026-11-08T10:00:00Z'),
  ('10000000-0000-4000-8000-000000000006', 'a1c2a07e-4634-4d17-9cdd-01bb9414e065', NULL,  'enrolled',  '2026-11-08T11:00:00Z'),
  ('10000000-0000-4000-8000-000000000006', '20cda8d0-f385-4302-96b6-6942cecb1e92', NULL, 'enrolled', '2026-11-08T12:00:00Z');