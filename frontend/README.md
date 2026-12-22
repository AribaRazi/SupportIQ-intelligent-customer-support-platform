# SupportIQ frontend

Responsive React and Vite workspace for the existing SupportIQ FastAPI service.

## Run locally

1. Install Node.js 18 or newer.
2. From this directory, run `npm install`.
3. Start the existing FastAPI backend on port 8000.
4. Run `npm run dev` and open http://localhost:5173.

To use a different API address, copy `.env.example` to `.env.local` and set
`VITE_API_BASE_URL` to the backend origin. Restart Vite after changing it.
The backend currently permits the localhost:5173 frontend origin.

## Build

Run `npm run build` to create the production bundle in `dist/`.
Run `npm run preview` to preview that bundle locally. The preview origin must
also be permitted by the backend for browser API requests to work.
Production hosting should serve `index.html` for application routes.

## Data

The dashboard aggregates the live ticket list. Ticket search, filtering and
sorting run locally on that list. Creating and updating tickets uses the
existing API. The AI Assistant calls the RAG suggestion endpoint and displays
the source filenames returned by the backend. No sample tickets are generated.

## Bulk ticket upload

Open Tickets and choose **Bulk Upload**. Download the sample CSV, replace its
example rows, and upload a UTF-8 CSV containing `customer_name` and
`instruction`. Files may contain up to 1,000 records and 2 MB of data.
Valid rows are classified and saved as open tickets. The result lists failed
lines so they can be corrected and uploaded separately.

The frontend sends the CSV as the request body to
`POST /api/tickets/bulk` with content type `text/csv`. Each successful row
is saved independently. If a connection is interrupted, check the ticket list
before retrying to avoid duplicate imports.

Run the isolated backend tests from `backend/` with
`python -m unittest discover -s tests -v`. They use an in-memory SQLite
database and a stub classifier.
