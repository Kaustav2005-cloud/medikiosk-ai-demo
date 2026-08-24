// mock-ai-service.js
// A FAKE version of Aditee's AI service + the ABDM mock adapters.
// Run this on its own, point your real Express backend at it,
// and swap it out for the real thing later without touching your routes.

const express = require("express");
const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.MOCK_PORT || 8001;

// Small helper so every response looks like it came from a real service
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------- AI SERVICE ENDPOINTS ----------

// 1. POST /generate-history
app.post("/generate-history", async (req, res) => {
  await delay(300); // fake network delay
  const { patientId, transcript } = req.body;

  if (!patientId || !transcript) {
    return res.status(400).json({ error: true, message: "patientId and transcript are required" });
  }

  res.json({
    red_flags: triggerFlag
      ? [
          {
            label: "High fever with breathlessness",
            severity: "high"
          }
        ]
      : [],
    priority: triggerFlag ? "URGENT" : "ROUTINE",
    requiresUrgentReview: triggerFlag
  });
});

// 2. POST /generate-summary
app.post("/generate-summary", async (req, res) => {
  await delay(300);
  const { patientId, history } = req.body;

  if (!patientId) {
    return res.status(400).json({ error: true, message: "patientId is required" });
  }

  res.json({
    summary: "35-year-old patient presenting with 3-day history of fever and fatigue. No red flag symptoms reported. Recommend routine evaluation.",
    generatedAt: new Date().toISOString()
  });
});

// 3. POST /red-flags
app.post("/red-flags", async (req, res) => {
  await delay(200);
  const { patientId } = req.body;

  if (!patientId) {
    return res.status(400).json({ error: true, message: "patientId is required" });
  }

  // Randomly trigger a red flag ~30% of the time so your demo has both cases to show
  const triggerFlag = Math.random() < 0.3;

  res.json({
    redFlags: triggerFlag
      ? [{ label: "High fever with breathlessness", severity: "high" }]
      : [],
    requiresUrgentReview: triggerFlag
  });
});

// 4. POST /extract-document
app.post("/extract-document", async (req, res) => {
  await delay(400);
  const { documentId, fileUrl } = req.body;

  if (!documentId) {
    return res.status(400).json({ error: true, message: "documentId is required" });
  }

  res.json({
    extractedText: "Patient advised Paracetamol 500mg twice daily for 3 days.",
    entities: [
      { type: "medication", value: "Paracetamol" },
      { type: "dosage", value: "500mg twice daily" },
      { type: "date", value: new Date().toISOString().split("T")[0] }
    ]
  });
});

// ---------- ABDM MOCK ADAPTERS ----------

// 5. POST /mock/verify-abha
app.post("/mock/verify-abha", async (req, res) => {
  await delay(250);
  const { abhaId } = req.body;

  if (!abhaId) {
    return res.status(400).json({ error: true, message: "abhaId is required" });
  }

  res.json({
    verified: true,
    abhaId: `ABHA-DEMO-${String(abhaId).replace(/\D/g, '')}`,
    name: "Demo Patient",
    dob: "1998-05-14",
    gender: "female"
  });
});

// 6. POST /mock/verify-hpr
app.post("/mock/verify-hpr", async (req, res) => {
  await delay(250);
  const { hprId } = req.body;

  if (!hprId) {
    return res.status(400).json({ error: true, message: "hprId is required" });
  }

  res.json({
    verified: true,
    doctorName: "Dr. Demo Sharma",
    specialization: "General Medicine",
    registrationNumber: "HPR-2024-00123"
  });
});

// Health check so you can quickly confirm the mock server is alive
app.get("/health", (req, res) => res.json({ status: "mock AI service running" }));

app.listen(PORT,'0.0.0.0', () => {
  console.log(`Mock AI + ABDM service running on http://localhost:${PORT}`);
  console.log("Endpoints: /generate-history /generate-summary /red-flags /extract-document /mock/verify-abha /mock/verify-hpr");
});
