/**
 * Anjana & Vihanga – RSVP + Wishes → Google Sheets
 *
 * Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1omw5N2QqH51MEkTJ5eP0w4xBhXJ_ODpCSsr4-DhdMZQ/edit
 *
 * The "RSVP" and "Wishes" sheets are created automatically (with formatted
 * headers) the first time something is submitted, or when you run setup().
 */

const SPREADSHEET_ID = "1omw5N2QqH51MEkTJ5eP0w4xBhXJ_ODpCSsr4-DhdMZQ";

const SHEETS = {
  rsvp: {
    name: "RSVP",
    headers: ["Timestamp", "Name", "Attendance", "Number of Guests", "Invited As"],
    widths: [170, 220, 130, 140, 220],
  },
  wish: {
    name: "Wishes",
    headers: ["Timestamp", "Name", "Wish", "Invited As"],
    widths: [170, 220, 480, 220],
  },
};

const MAX_LEN = { name: 120, message: 2000, invitedAs: 160 };

/** Run once from the editor (▶ Run → setup) to create both sheets right away. */
function setup() {
  getSheet_(SHEETS.rsvp);
  getSheet_(SHEETS.wish);
}

function doPost(e) {
  return handleRequest_(e);
}

function doGet(e) {
  // A plain visit to the web app URL just confirms it is running.
  if (!e || !e.parameter || !e.parameter.action) {
    return jsonResponse_({ ok: true, message: "Wedding RSVP service is running" });
  }
  return handleRequest_(e);
}

function handleRequest_(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000); // avoid two guests writing to the same row at once

    const params = parseParams_(e);
    const action = clean_(params.action, 20).toLowerCase();

    if (action === "rsvp") return jsonResponse_(saveRsvp_(params));
    if (action === "wish") return jsonResponse_(saveWish_(params));

    return jsonResponse_({ ok: false, message: "Invalid action" });
  } catch (error) {
    return jsonResponse_({
      ok: false,
      message: error && error.message ? error.message : "Unexpected error",
    });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

function saveRsvp_(params) {
  const name = clean_(params.name, MAX_LEN.name);
  if (!name) return { ok: false, message: "Name is required" };

  const attendance =
    clean_(params.attendance, 30) ||
    (String(params.guests) === "0" ? "Not attending" : "Attending");
  const attending = attendance.toLowerCase() === "attending";

  let guests = parseInt(params.guests, 10);
  if (!attending) guests = 0;
  else if (isNaN(guests) || guests < 1) guests = 1;
  else if (guests > 20) guests = 20;

  const sheet = getSheet_(SHEETS.rsvp);
  sheet.appendRow([
    new Date(),
    safeCell_(name),
    attending ? "Attending" : "Not attending",
    guests,
    safeCell_(clean_(params.invitedAs, MAX_LEN.invitedAs)),
  ]);

  return { ok: true, message: "RSVP saved" };
}

function saveWish_(params) {
  const name = clean_(params.name, MAX_LEN.name);
  const message = clean_(params.message, MAX_LEN.message);
  if (!name || !message) return { ok: false, message: "Name and wish are required" };

  const sheet = getSheet_(SHEETS.wish);
  sheet.appendRow([
    new Date(),
    safeCell_(name),
    safeCell_(message),
    safeCell_(clean_(params.invitedAs, MAX_LEN.invitedAs)),
  ]);

  return { ok: true, message: "Wish saved" };
}

/** Returns the sheet, creating it and its header row if missing. */
function getSheet_(config) {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(config.name);
  if (!sheet) sheet = spreadsheet.insertSheet(config.name);

  if (sheet.getLastRow() === 0) {
    const header = sheet.getRange(1, 1, 1, config.headers.length);
    header
      .setValues([config.headers])
      .setFontWeight("bold")
      .setFontColor("#ffffff")
      .setBackground("#1f3c88")
      .setHorizontalAlignment("center")
      .setVerticalAlignment("middle");
    sheet.setFrozenRows(1);
    sheet.setRowHeight(1, 32);
    config.widths.forEach(function (w, i) { sheet.setColumnWidth(i + 1, w); });
    sheet.getRange("A:A").setNumberFormat("dd/mm/yyyy hh:mm");
    if (config.name === SHEETS.wish.name) sheet.getRange("C:C").setWrap(true);
  }

  return sheet;
}

function clean_(value, maxLength) {
  return String(value == null ? "" : value).trim().slice(0, maxLength);
}

/** Stops guest input from being interpreted as a spreadsheet formula. */
function safeCell_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function parseParams_(e) {
  const params = Object.assign({}, (e && e.parameter) || {});
  const contents = e && e.postData && e.postData.contents ? String(e.postData.contents).trim() : "";
  if (contents.charAt(0) === "{") {
    try { Object.assign(params, JSON.parse(contents)); } catch (ignored) {}
  }
  return params;
}

function jsonResponse_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
