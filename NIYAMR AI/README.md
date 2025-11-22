# PDF Checker with Google Gemini Integration

## Project Description
This project is a full-stack application that allows users to upload PDF documents and verify if they satisfy specific rules using Google's Gemini generative AI model. The backend extracts the text from uploaded PDFs and uses the Gemini model to analyze the documents against user-provided rules. The frontend provides a user-friendly React interface to upload PDFs, enter rules, and view the verification results.

---

## Prerequisites
- Node.js (v23 or above recommended)
- npm (Node.js package manager)

---

## Installation

### Backend
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install the required dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` folder with the following content:
   ```
   GEMINI_API_KEY=your_google_gemini_api_key_here
   ```
   Replace `your_google_gemini_api_key_here` with your actual Gemini API key.

### Frontend
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```

---

## Running the Application

### Backend Server
To start the backend server:
```bash
cd backend
npm run start
```
Alternatively, if there is no dedicated start script, run:
```bash
node server.js
```
The backend server listens on port `3001`.

### Frontend Development Server
To start the frontend React development server:
```bash
cd frontend
npm run dev
```
This will start Vite's dev server (usually at `http://localhost:5173/`). Open this URL in your browser to access the app.

---

## Usage Instructions

1. Open the frontend app in your web browser.
2. Upload a PDF document using the "Upload PDF" file input.
3. Enter exactly **three** rules in the input fields. These rules represent checks or conditions you want the document to satisfy.
4. Click the **Check Document** button.
5. The app will send the PDF and rules to the backend, which extracts text from the PDF and verifies compliance with each rule using the Gemini model.
6. Results will be displayed in a table showing, for each rule:
   - Status: pass or fail
   - Evidence: short excerpt or reason from the document
   - Reasoning: explanation of verification
   - Confidence: confidence score from 0 to 100

---

## Additional Notes

- The backend requires a valid Google Gemini API key for the AI analysis.
- Ensure that the rules are meaningful and formatted as plain text strings.
- The app strictly requires **three** rules per document; this is validated in the frontend and backend.

---

## Building for Production (Optional)

To build the frontend for production deployment:
```bash
cd frontend
npm run build
```
This will generate static files in the `dist` directory, which you can serve via any HTTP server.

---

## Stopping the Servers

- To stop the backend or frontend servers, press `Ctrl + C` in the terminal window where the servers are running.

---

Thank you for using this PDF Checker project! If you have any questions or issues, please feel free to reach out.
