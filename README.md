# Variant 10 - University course platform and GPA calculator

- **Student:** Aida Dushayeva
- **StudentId:** 253462

An Express 5 application with an MVC structure. It has three parts:
- **Courses (main resource):** create, view, search, filter, sort, edit and delete courses. Data lives in `data/courses.json`.
- **GPA calculator (from A1):** calculates a credit-weighted GPA on the AITU scale, as a web page and a JSON endpoint.
- **Home and about pages.**

## How to install and run
**Requirements:** Node.js 24 LTS or newer, and npm.
```
git clone https://github.com/thonrumii/wt2-10-dushayeva
cd wt2-10-dushayeva
git checkout a2
npm install
npm test
npm start
```
Open http://localhost:3000 in a browser.
Optional environment variable: `PORT` (default `3000`).

## Pages
| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/` | Home page | 200 | — |
| GET | `/about` | Name, ID, variant, domain | 200 | — |
| GET | `/courses` | List with search, filter and sort | 200 | 400 invalid query value |
| GET | `/courses/new` | Empty form for a new course | 200 | — |
| POST | `/courses` | Create a course | 303 to the new course | 400 form again with errors; 409 duplicate code, form again |
| GET | `/courses/:id` | Course details | 200 | 404 |
| GET | `/courses/:id/edit` | Edit form | 200 | 404 |
| POST | `/courses/:id` | Update a course | 303 to the course | 400 form again; 404; 409 duplicate code |
| POST | `/courses/:id/delete` | Delete a course | 303 to the list | 404 |
| GET | `/calculator` | GPA calculator page | 200 | 400 invalid input, form again |

Query parameters for `/courses`:
- `q`: searches `code`, `title` and `notes`, case-insensitive.
- `language`: `en`, `ru` or `kz`. Empty means all.
- `sort`: `code`, `title`, `credits` or `trimester`. Default `code`.
- `order`: `asc` or `desc`. Default `asc`.

An empty value means the default. Any other unknown value returns 400.

## JSON API
| Method | Path | Input | Success | Errors |
|---|---|---|---|---|
| GET | `/api/courses` | Same query parameters as the list page | 200, JSON array | 400 `ValidationError` |
| GET | `/api/courses/:id` | Course ID | 200, JSON course | 404 `NotFound` |
| GET | `/api/calculate` | `credits`, `percentage` in the query string | 200, JSON GPA result | 400 `ValidationError` with `details` |

Unknown paths return 404: JSON for paths under `/api/`, an HTML page for everything else.

## Business rule
Course codes are unique, ignoring letter case. Creating or changing a course to a code that another course already uses returns **409 Conflict**. On the HTML form, the form is shown again with the message "This code is already used by another course."

## Screenshots
All of the screenshots, demonstrating following requirements, can be found in `doc/screenshots/a2` folder.
1. List with filters (list.png)
2. Form with errors (form-errors.png)
3. Duplicate code (409, form shown again) (duplicate.png)
4. Course details (details.png)
5. 404 page (404.png)
6. `<script>` test (xss.png)
7. API response (api.png)
8. Mobile layout (mobile.png)

## Decisions

- Services throw `validation`, `notFound`, `conflict` or `corrupted` errors. The error handler maps them to 400, 404, 409 and 500
- The validator attaches the view and the entered values to the error, so the user sees the same input again
- `notes` field holds the personal element required by the spec, and it is searchable.
- Reads and writes go through one queue. Writes use a temporary file and a rename, so a crash cannot leave a half-written file.
- The service also accepts partial updates, but the form always submits all editable fields.
- `GET /calculator` and `GET /api/calculate` calculate without writing anything.
- `/courses/new` is defined before `/courses/:id`,so `new` is not read as an ID.