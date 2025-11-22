require("dotenv").config();

const express = require("express");
const multer = require("multer");
const fs = require("fs");
const cors = require("cors");

// ✅ Gemini SDK
const { GoogleGenerativeAI } = require("@google/generative-ai");

// ✅ PDFJS for Node
const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");
pdfjsLib.GlobalWorkerOptions.workerSrc = null;

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Gemini Init
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-001" });

// ✅ Multer file upload
const upload = multer({ dest: "uploads/" });

// ✅ Ensure uploads folder exists
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// ✅ PDF Text Extractor
async function extractTextFromPDF(filePath) {
  try {
    const data = new Uint8Array(fs.readFileSync(filePath));

    const loadingTask = pdfjsLib.getDocument({
      data,
      disableWorker: true,
    });

    const pdf = await loadingTask.promise;
    let text = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map(item => item.str);
      text += strings.join(" ") + "\n";
    }

    return text;
  } catch (error) {
    console.error("❌ PDF READ ERROR:", error);
    throw new Error("Failed to extract PDF text");
  }
}

// ✅ Rule checking with Gemini
async function checkRuleWithLLM(text, rule) {
  const prompt = `
Analyze the following document text and check if it satisfies the rule: "${rule}"

Document text:
${text}

Respond ONLY in this JSON format:
{
  "status": "pass" or "fail",
  "evidence": "short evidence from document or 'No evidence found'",
  "reasoning": "brief explanation",
  "confidence": number from 0-100
}
`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response.text().trim();

    let parsed;

    try {
      const jsonStart = response.indexOf("{");
      const jsonEnd = response.lastIndexOf("}") + 1;
      const cleanJson = response.slice(jsonStart, jsonEnd);

      parsed = JSON.parse(cleanJson);
    } catch (err) {
      console.error("❌ JSON Parse Error:", response);
      parsed = {
        status: "fail",
        evidence: "Parsing failed",
        reasoning: "Gemini returned invalid JSON",
        confidence: 0
      };
    }

    return parsed;
  } catch (error) {
    console.error("❌ Gemini ERROR:", error);

    return {
      status: "fail",
      evidence: "LLM Error",
      reasoning: "Gemini failed to process rule",
      confidence: 0,
    };
  }
}

// ✅ MAIN API
app.post("/check", upload.single("pdf"), async (req, res) => {
  try {
    console.log("📥 /check request received");

    if (!req.file) {
      return res.status(400).json({ error: "PDF file is required" });
    }

    let rules = [];

    try {
      rules = req.body.rules ? JSON.parse(req.body.rules) : [];
    } catch (err) {
      console.error("❌ RULE PARSE ERROR:", err);
      return res.status(400).json({ error: "Invalid rules JSON" });
    }

    if (!Array.isArray(rules) || rules.length !== 3) {
      return res.status(400).json({ error: "Exactly 3 rules are required" });
    }

    console.log("✅ Extracting PDF text...");
    const text = await extractTextFromPDF(req.file.path);
    console.log("✅ Text extracted:", text.length, "characters");

    const results = [];

    for (const rule of rules) {
      const result = await checkRuleWithLLM(text, rule);
      results.push({ rule, ...result });
    }

    // Cleanup
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      results,
    });

  } catch (error) {
    console.error("❌ SERVER ERROR:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ✅ Start Server
app.listen(port, () => {
  console.log(`✅ Server running at: http://localhost:${port}`);
});
