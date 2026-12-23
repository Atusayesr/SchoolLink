# API quick reference

Base URL: `http://localhost:3000/api`

- `POST /login` — `{ email, password, role }`
- `GET /me` — current signed-in account
- `GET /overview` — administrator dashboard counts
- `GET /students` — student directory (admin/lecturer)
- `GET /courses` — course list
- `GET /attendance` — attendance list (admin/lecturer)
- `POST /attendance` — add attendance `{ student_id, course_id, attendance_date, status }`
- `GET /results` — results (student sees own records)
- `POST /results` — add result `{ student_id, course_id, assessment, score, max_score }`
- `GET /reports/attendance` — attendance totals (admin)
- `GET /reports/results` — average score by course (admin)

Authenticated routes require `Authorization: Bearer <token>`.
