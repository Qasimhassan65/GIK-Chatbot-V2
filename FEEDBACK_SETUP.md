# Feedback System Setup Guide

## Overview

Your GIKI Chatbot now has a complete feedback system that tracks user responses with thumbs up/down functionality!

## How It Works

### Local Development

- Feedback is saved to **JSON files** in your project directory:
  - `good-feedback.json` - Positive feedback
  - `bad-feedback.json` - Negative feedback with optional comments

### Production (Vercel)

- Feedback is automatically sent to **Google Sheets**:
  - Sheet ID: `1I8LbIaLr4Fp359GMs3VjrVJuE5wOr6uXkg-xC7Z1_4Y`
  - [View Your Sheet](https://docs.google.com/spreadsheets/d/1I8LbIaLr4Fp359GMs3VjrVJuE5wOr6uXkg-xC7Z1_4Y/edit)

## Features

✅ **Thumbs Up/Down Buttons** on every bot response  
✅ **Optional Feedback Text** for negative responses  
✅ **Full Conversation History** stored with each feedback  
✅ **Session Tracking** to group related conversations  
✅ **Automatic Environment Detection** (local vs production)

---

## Setting Up Google Sheets for Vercel (Production)

### Step 1: Create a Google Cloud Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one (e.g., "GIKI Chatbot")
3. Enable **Google Sheets API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Google Sheets API"
   - Click "Enable"

### Step 2: Create Service Account

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "Service Account"
3. Fill in details:
   - **Name**: `giki-chatbot-feedback`
   - **Description**: `Service account for GIKI chatbot feedback logging`
4. Click "Create and Continue"
5. Skip optional steps (roles and users)
6. Click "Done"

### Step 3: Generate Service Account Key

1. Click on the service account you just created
2. Go to "Keys" tab
3. Click "Add Key" → "Create new key"
4. Choose **JSON** format
5. Click "Create"
6. A JSON file will be downloaded - **keep this safe!**

The JSON file will look like this:

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...",
  "client_email": "giki-chatbot-feedback@your-project.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  ...
}
```

### Step 4: Share Google Sheet with Service Account

1. Open your [Google Sheet](https://docs.google.com/spreadsheets/d/1I8LbIaLr4Fp359GMs3VjrVJuE5wOr6uXkg-xC7Z1_4Y/edit)
2. Click the **"Share"** button
3. Copy the `client_email` from your JSON file (looks like: `...@....iam.gserviceaccount.com`)
4. Paste it in the share dialog
5. Set permission to **"Editor"**
6. **IMPORTANT**: Uncheck "Notify people" (it's a service account, not a person)
7. Click "Share"

### Step 5: Add Credentials to Vercel

1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add a new environment variable:
   - **Name**: `GOOGLE_SHEETS_CREDENTIALS`
   - **Value**: Copy the ENTIRE contents of the JSON file (all of it)
   - **Environment**: Select all (Production, Preview, Development)
4. Click "Save"

### Step 6: Redeploy on Vercel

1. Go to "Deployments" tab
2. Click the three dots on the latest deployment
3. Click "Redeploy"
4. Or simply push a new commit to trigger deployment

---

## Testing the Feedback System

### Local Testing

1. Start the server: `npm run local`
2. Open http://localhost:3000
3. Ask a question (e.g., "What are the admission requirements?")
4. Click 👍 or 👎 on the bot's response
5. For 👎, optionally add a comment
6. Check the generated JSON files:
   - `good-feedback.json`
   - `bad-feedback.json`

### Production Testing (After Vercel Setup)

1. Go to https://giki-bot.vercel.app
2. Ask a question
3. Give feedback (👍 or 👎)
4. Open your [Google Sheet](https://docs.google.com/spreadsheets/d/1I8LbIaLr4Fp359GMs3VjrVJuE5wOr6uXkg-xC7Z1_4Y/edit)
5. Check that a new row was added with:
   - Timestamp
   - Feedback type
   - User comment (if provided)
   - Question and response
   - Full conversation history
   - Session ID

---

## Feedback Data Structure

Each feedback entry contains:

| Field              | Description                  | Example                               |
| ------------------ | ---------------------------- | ------------------------------------- |
| `timestamp`        | When feedback was given      | `2025-10-12T14:30:00Z`                |
| `feedbackType`     | positive or negative         | `negative`                            |
| `userComment`      | Optional user comment        | `"Response was too technical"`        |
| `lastUserQuestion` | The question that was asked  | `"What is the admission fee?"`        |
| `lastBotResponse`  | The bot's answer             | `"The admission fee structure..."`    |
| `fullConversation` | Complete chat history (JSON) | `[{role:"user", message:"..."}, ...]` |
| `sessionId`        | Unique session identifier    | `sess_1728734445123`                  |

---

## Troubleshooting

### "Failed to save feedback" Error

**Local Development:**

- Check file permissions in project directory
- Ensure the server has write access

**Production (Vercel):**

- Verify `GOOGLE_SHEETS_CREDENTIALS` environment variable is set
- Check that the service account email has Editor access to the sheet
- Look at Vercel function logs for detailed errors

### Service Account Can't Access Sheet

- Make sure you shared the sheet with the `client_email` from JSON
- Verify permission is set to "Editor"
- Sheet must be the exact ID in `api/feedback.js`: `1I8LbIaLr4Fp359GMs3VjrVJuE5wOr6uXkg-xC7Z1_4Y`

### Feedback Buttons Not Appearing

- Check browser console for JavaScript errors
- Ensure you're testing with bot responses (not error messages)
- Clear cache and refresh the page

---

## Analyzing Feedback

### Quick Stats in Google Sheets

Add these formulas to analyze your feedback:

**Total Feedback Count:**

```
=COUNTA(A:A)-1
```

**Positive Feedback Count:**

```
=COUNTIF(B:B,"positive")
```

**Negative Feedback Count:**

```
=COUNTIF(B:B,"negative")
```

**Positive Feedback Percentage:**

```
=COUNTIF(B:B,"positive")/(COUNTA(B:B)-1)*100&"%"
```

### Filter Bad Responses

1. Click on column B header
2. Click the filter icon
3. Uncheck "positive"
4. Now you see only negative feedback to improve!

---

## Next Steps

Now that the feedback system is set up:

1. ✅ Test locally with `npm run local`
2. ✅ Set up Google Cloud service account
3. ✅ Add credentials to Vercel
4. ✅ Redeploy and test on production
5. ✅ Monitor feedback regularly to improve responses
6. ✅ Analyze patterns in negative feedback

---

## Support

If you encounter any issues:

1. Check Vercel function logs
2. Verify Google Sheet permissions
3. Ensure environment variables are set correctly
4. Test locally first to isolate the issue

Happy tracking! 🎉
