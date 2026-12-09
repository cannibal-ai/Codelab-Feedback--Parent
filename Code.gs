/**
 * Google Apps Script endpoint for the CodeLab Thailand course survey.
 *
 * Setup:
 * 1. Paste this file into the Apps Script project deployed as a Web App.
 * 2. Set SPREADSHEET_ID to the ID from the Google Sheets URL.
 * 3. Deploy a new version as a Web App (execute as you; access as anyone).
 */
const SPREADSHEET_ID = 'PASTE_YOUR_GOOGLE_SHEET_ID_HERE';
const SHEET_NAME = 'Responses';

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('Missing POST body');
    }

    const response = JSON.parse(e.postData.contents);
    if (!response || typeof response !== 'object' || Array.isArray(response)) {
      throw new Error('Request body must be a JSON object');
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
      appendResponse_(sheet, response);
    } finally {
      lock.releaseLock();
    }

    return jsonOutput_({ ok: true });
  } catch (error) {
    console.error(error && error.stack ? error.stack : error);
    return jsonOutput_({ ok: false, error: String(error.message || error) });
  }
}

function doGet() {
  return jsonOutput_({ ok: true, message: 'CodeLab survey endpoint is ready.' });
}

function appendResponse_(sheet, response) {
  const incomingHeaders = Object.keys(response);
  if (incomingHeaders.length === 0) throw new Error('No response fields received');

  let headers = [];
  if (sheet.getLastRow() > 0) {
    headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
      .map(value => String(value || '').trim());
  }

  if (headers.length === 0 || headers.every(header => !header)) {
    headers = incomingHeaders;
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  } else {
    incomingHeaders.forEach(header => {
      if (headers.indexOf(header) === -1) {
        headers.push(header);
        sheet.getRange(1, headers.length).setValue(header);
      }
    });
  }

  const row = headers.map(header => toCellValue_(response[header]));
  sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length).setValues([row]);
}

function toCellValue_(value) {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  // Keep submitted text as text instead of letting Sheets evaluate it as a formula.
  if (typeof value === 'string' && /^[=+\-@]/.test(value)) return "'" + value;
  return value;
}

function jsonOutput_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
