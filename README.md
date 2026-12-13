# Variant 10 - AITU GPA calculator (University course platform)

- **Student:** Aida Dushayeva
- **StudentId:** 253462

Plain Node.js web application for *Assignment 1*, calculating course grades and credit weighted GPA on the AITU grading scale.

## How to install and run

1. Install dependencies:
```
npm install
```
2. Run unit tests:
```
npm test
```
3. Start the server:
```
npm start
```

## Environment variables
Copy `.env.example` to `.env` if needed (`.env` is gitignored):
| Variable | Default | Description |
| -------- | ------- | ----------- |
| PORT     | 3000    | HTTP port the server listens on |

## Endpoints
| Method | Path | Input | Success | Errors |
| ------ | ---- | ----- | ------- | ------ |
| GET | `/` | - | `200` (`text/html; charset=utf-8`) GPA form page | `405` with `Allow:GET` on wrong method |
| GET | `/style.css` | - | `200` (`text/css; charset=utf-8`) stylesheet | `405` with `Allow:GET` on wrong method |
| POST | `/calculate` | `application/x-www-form-urlencoded (credits, percentage)` | `200` HTML result page + appends to history | `400` HTML form with errors & entered values; `413` if body > 10 KB |
| GET | `/api/calculate` | Query params (`credits`, `percentage`) | `200` (`application/json`) result object + appends to history | `400` `{ "error": "ValidationError", "details": { ... } }` on invalid limit |
| GET | `/api/history` | Optional `?limit= (1–100, default 20)` | `200` (`application/json`) array, newest first | `400` on valid `limit` |
| DELETE | `/api/history` | - | `204` empty body | `405` with `Allow:GET, DELETE` on wrong method |
| GET | `/about` | - | `200` HTML page with name, student ID, variant, and domain | `405` with `Allow:GET` on wrong method |
| Any | Unknown path | - | - | `404` HTML(or `404` JSON) |

## Screenshots
All of the screenshots, demonstrating following requirements, can be found in `doc/screenshots` folder.
1. Form (`form1.png`, `form2.png`)
2. Result (`results.png`)
3. 400 page (`400page1.png`, `400page2.png`)
4. Postman for /api/calculate (`postman.png`)

## Decisions
I built the service with Node.js's built-in node:http module and CommonJS modules without external runtime packages so request parsing, routing, headers, and status codes remain explicit. lib/calculator.js is kept pure (no file, network, or console I/O) and rounds only final displayed/returned GPA values to two decimal places while preserving full precision during weighted point summation.