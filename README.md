# Certificate Generation Portal

## App Description
This is a full-stack Next.js application developed for event administrators to input large amounts of participant data and generate PDF certificates. Rather than pre-generating and storing thousands of files, the app stores participant records in a PostgreSQL database and stamps participant names onto a base PDF template whenever a download is requested.

## Features Implemented
* **Client-Side Data input:** Utilizes CSV uploads that are parsed entirely in the browser using `papaparse` to prevent server CPU bottlenecks.
* **Strict Pre-Upload checks:** Every row is validated against a `zod` schema before submission. Invalid rows are stripped out and surfaced in the UI so the admin can review them instantly.
* **Batch Insertion:** Uses Drizzle ORM to perform batch database insertions. A unique constraint on `email` and `eventId` ensures that if an admin accidentally uploads the same file twice, duplicate entries are silently ignored rather than crashing the server.
* **On-the-Fly PDF Generation:** A `GET` API route fetches participant data, utilizes `pdf-lib` to overlay the user's name onto a blank certificate template, and streams the document directly to the browser as a download.

## Local Project Setup
1. **Install Dependencies:**
   ```bash
   npm install

## Setup

### 1. Configure Environment Variables
Create a `.env` file in the root directory and add your PostgreSQL connection string:

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
```

### 2. Initialize the Database
Push the Drizzle schema to your database to create the required tables:

```bash
npx drizzle-kit push
```

### 3. Add the Template
Place a blank certificate PDF named exactly `template.pdf` inside the `public/` directory.

### 4. Run the Development Server

```bash
npm run dev
```

Access the admin portal at `http://localhost:3000/admin`.

---

## Assumptions Made

- **Storage Efficiency:** Storing thousands of generated PDFs in local storage would be unnecessarily expensive and hard to manage. The app generates PDFs upon request instead.

- **Data Scale:** CSV files could contain thousands of rows. Parsing locally ensures the server onlyreceives clean JSON.

- **Conflict Resolution:** The backend protects itself via unique database indexes and conflict resolution (`onConflictDoNothing`), while the frontend filters bad data before the network request is made.

- **Template Uniformity:** For the certificate generation, a standardized PDF template where the participant's name is printed horizontally centered near the middle of the page.