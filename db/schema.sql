CREATE EXTENSION IF NOT EXISTS pgcrypto;

DROP TABLE IF EXISTS enrollments, courses, students CASCADE;

CREATE TABLE students (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    student_code varchar(6)   NOT NULL UNIQUE
                CHECK (student_code ~ '^[0-9]{6}$'),
    full_name    varchar(100) NOT NULL
                CHECK (length(full_name) >= 2),
    created_at   timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE courses (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code            varchar(6)   NOT NULL UNIQUE
                    CHECK (code ~ '^[A-Z]{2}[0-9]{4}$'),
    title           varchar(200) NOT NULL
                    CHECK (length(title) >= 2),
    credits         integer      NOT NULL CHECK (credits BETWEEN 1 AND 10),
    trimester       integer      NOT NULL CHECK (trimester BETWEEN 1 AND 12),
    language        varchar(2)   NOT NULL CHECK (language IN ('en', 'ru', 'kz')),
    capacity        integer      NOT NULL CHECK (capacity > 0),
    seats_available integer      NOT NULL CHECK (seats_available >= 0),
    topic           varchar(100),
    notes           text,
    created_at      timestamptz  NOT NULL DEFAULT now(),
    updated_at      timestamptz  NOT NULL DEFAULT now(),
    CHECK (seats_available <= capacity)
);

CREATE TABLE enrollments (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id    uuid NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
    course_id     uuid NOT NULL REFERENCES courses(id)  ON DELETE RESTRICT,
    grade_percent numeric(5,2) CHECK (grade_percent BETWEEN 0 AND 100),
    status        varchar(20) NOT NULL DEFAULT 'enrolled'
                    CHECK (status IN ('enrolled', 'completed', 'dropped')),
    created_at    timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT enrollments_student_course_uq UNIQUE (student_id, course_id)
);

CREATE INDEX enrollments_student_id_idx ON enrollments (student_id);
CREATE INDEX enrollments_course_id_idx  ON enrollments (course_id);
CREATE INDEX courses_title_idx          ON courses (title);