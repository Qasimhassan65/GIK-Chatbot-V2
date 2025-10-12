const fs = require("fs");
const path = require("path");
const { google } = require("googleapis");

// Google Sheets configuration
const SHEET_ID = "1I8LbIaLr4Fp359GMs3VjrVJuE5wOr6uXkg-xC7Z1_4Y";
const RANGE = "Sheet1!A:G";

// Check if running locally or on Vercel
const isLocal = !process.env.VERCEL;

// Google Sheets authentication
async function getGoogleSheetsClient() {
  try {
    // For Vercel, use environment variable with service account credentials
    const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS || "{}");

    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const client = await auth.getClient();
    return google.sheets({ version: "v4", auth: client });
  } catch (error) {
    console.error("Error initializing Google Sheets:", error);
    return null;
  }
}

// Save feedback to Google Sheets (Production)
async function saveToGoogleSheets(feedbackData) {
  try {
    const sheets = await getGoogleSheetsClient();
    if (!sheets) {
      throw new Error("Failed to initialize Google Sheets client");
    }

    const { timestamp, feedbackType, userComment, lastQuestion, lastResponse, fullConversation, sessionId } = feedbackData;

    // Prepare row data
    const row = [timestamp, feedbackType, userComment || "", lastQuestion, lastResponse, JSON.stringify(fullConversation), sessionId];

    // Append to sheet
    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: RANGE,
      valueInputOption: "USER_ENTERED",
      resource: {
        values: [row],
      },
    });

    console.log("✅ Feedback saved to Google Sheets");
    return true;
  } catch (error) {
    console.error("Error saving to Google Sheets:", error);
    throw error;
  }
}

// Save feedback to local JSON files (Development)
function saveToLocalFile(feedbackData) {
  try {
    const { feedbackType } = feedbackData;
    const fileName = feedbackType === "positive" ? "good-feedback.json" : "bad-feedback.json";
    const filePath = path.join(process.cwd(), fileName);

    let existingData = [];
    if (fs.existsSync(filePath)) {
      const fileContent = fs.readFileSync(filePath, "utf8");
      existingData = JSON.parse(fileContent);
    }

    existingData.push(feedbackData);
    fs.writeFileSync(filePath, JSON.stringify(existingData, null, 2), "utf8");

    console.log(`✅ Feedback saved to ${fileName}`);
    return true;
  } catch (error) {
    console.error("Error saving to local file:", error);
    throw error;
  }
}

module.exports = async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { feedbackType, userComment, lastQuestion, lastResponse, fullConversation, sessionId } = req.body;

    // Validate required fields
    if (!feedbackType || !lastQuestion || !lastResponse || !fullConversation) {
      return res.status(400).json({
        error: "Missing required fields",
        required: ["feedbackType", "lastQuestion", "lastResponse", "fullConversation"],
      });
    }

    // Validate feedbackType
    if (!["positive", "negative"].includes(feedbackType)) {
      return res.status(400).json({
        error: "Invalid feedbackType. Must be 'positive' or 'negative'",
      });
    }

    // Prepare feedback data
    const feedbackData = {
      timestamp: new Date().toISOString(),
      feedbackType,
      userComment: userComment || "",
      lastQuestion,
      lastResponse,
      fullConversation,
      sessionId: sessionId || `sess_${Date.now()}`,
    };

    // Always save to Google Sheets
    await saveToGoogleSheets(feedbackData);
    console.log("✅ Feedback saved to Google Sheets successfully");

    res.status(200).json({
      status: "success",
      message: "Feedback saved to Google Sheets successfully",
    });
  } catch (error) {
    console.error("Error processing feedback:", error);
    res.status(500).json({
      error: "Failed to save feedback",
      details: error.message,
    });
  }
};
