"use strict";

// Stable, machine-readable error codes for every user-visible API error.
//
// Responses keep the existing English `error` string (so older clients
// keep working) and add a `code` the frontend maps to a localised
// message in the UI language. Codes are part of the API contract:
// never rename or reuse one for a different meaning; add new codes
// instead.

const ERROR_MESSAGES = Object.freeze({
  // Auth
  GOOGLE_CREDENTIAL_MISSING: "Missing Google credential.",
  GOOGLE_SIGN_IN_FAILED: "Google sign-in failed. Please try again.",
  GOOGLE_ACCOUNT_UNVERIFIED: "Your Google account could not be verified.",
  SIGN_IN_FAILED: "Could not complete sign-in. Please try again.",
  SIGN_IN_REQUIRED: "Please sign in to continue.",
  SESSION_EXPIRED: "Your session has expired. Please sign in again.",
  VALIDATION_USERNAME:
    "Username must be 3-30 characters and contain only letters, numbers, and underscores.",
  VALIDATION_EMAIL: "Enter a valid email address.",
  VALIDATION_PASSWORD: "Password must be 8 to 72 characters long.",
  EMAIL_OR_USERNAME_EXISTS: "Email or username already exists.",
  ACCOUNT_CREATE_FAILED: "Could not create account. Please try again.",
  VALIDATION_EMAIL_PASSWORD_REQUIRED: "Enter your email and password.",
  INVALID_CREDENTIALS:
    "Incorrect email or password. If you signed up with Google, use Continue with Google.",
  LOGIN_FAILED: "Could not sign in. Please try again.",
  TOO_MANY_ATTEMPTS: "Too many attempts. Try again in a few minutes.",

  // Account deletion
  ACCOUNT_NOT_FOUND: "Account not found.",
  INCORRECT_PASSWORD: "Incorrect password.",
  ACCOUNT_DELETE_CONFIRM_REQUIRED: "Type DELETE to confirm account deletion.",
  ACCOUNT_DELETE_PASSWORD_REQUIRED:
    "Enter your password to delete your account.",
  ACCOUNT_DELETE_FAILED: "Could not delete your account. Please try again.",

  // AI content reports
  AI_REPORT_INVALID_REASON: "Choose a valid report reason.",
  AI_REPORT_NOTE_TOO_LONG: "Report details must be 1000 characters or fewer.",
  AI_REPORT_FAILED: "Could not send the report. Please try again.",
  TOO_MANY_REPORTS: "Too many reports. Try again in a few minutes.",

  // In-app feedback + admin inbox
  FEEDBACK_INVALID_CATEGORY: "Choose a valid feedback category.",
  FEEDBACK_INVALID_RATING: "Choose a rating from 1 to 5 stars.",
  FEEDBACK_MESSAGE_REQUIRED: "Please write a little more feedback.",
  FEEDBACK_MESSAGE_TOO_LONG: "Feedback must be 2000 characters or fewer.",
  FEEDBACK_INVALID_CONTACT: "Contact preference must be true or false.",
  FEEDBACK_INVALID_STATUS: "Choose a valid feedback status.",
  FEEDBACK_FAILED: "Could not send feedback. Please try again.",
  TOO_MANY_FEEDBACK: "Too much feedback. Try again in a few minutes.",
  ADMIN_ACCESS_DENIED: "You do not have admin access.",
  ADMIN_CHECK_FAILED: "Could not verify admin access. Please try again.",
  FEEDBACK_NOT_FOUND: "Feedback not found.",
  FEEDBACK_LOAD_FAILED: "Could not load feedback. Please try again.",
  FEEDBACK_UPDATE_FAILED: "Could not update feedback. Please try again.",
  FEEDBACK_DELETE_FAILED: "Could not delete feedback. Please try again.",

  // AI diagnosis / media / health / comparison
  VALIDATION_DIAGNOSIS_INPUT:
    "Please provide a device and a problem description of 5000 characters or fewer.",
  AI_DIAGNOSIS_EMPTY: "The AI did not return a diagnosis. Please try again.",
  AI_DIAGNOSIS_FAILED: "Diagnosis failed. Please try again.",
  UPLOAD_REQUIRED: "Please upload an image or video.",
  AI_MEDIA_EMPTY: "The AI did not return an analysis. Please try again.",
  AI_MEDIA_FAILED: "Image/video analysis failed. Please try again.",
  AI_HEALTH_EMPTY: "The AI did not return a health report. Please try again.",
  AI_COMPARISON_EMPTY: "The AI could not generate a comparison.",
  UNSUPPORTED_FILE_TYPE:
    "Unsupported file type. Upload a JPG, PNG, WEBP, GIF, MP4, WEBM, or MOV file.",
  FILE_TOO_LARGE: "File is too large. Maximum upload size is 25 MB.",
  UPLOAD_FAILED: "The upload could not be processed. Please try again.",

  // Devices
  DEVICES_FETCH_FAILED: "Could not fetch devices.",
  DEVICE_FIELDS_REQUIRED: "Category, brand, and model are required.",
  DEVICE_CREATE_FAILED: "Failed to register device. Please try again.",
  INVALID_DEVICE_ID: "Invalid device ID.",
  DEVICE_NOT_FOUND: "Device not found.",
  DEVICE_DELETE_FAILED: "Could not delete device.",

  // Repair history
  HISTORY_FETCH_FAILED: "Could not fetch repair history.",
  INVALID_HISTORY_ID: "Invalid history ID.",
  HISTORY_NOT_FOUND: "Repair history record not found.",
  HISTORY_DELETE_FAILED: "Could not delete repair history.",

  // Machine health records
  INVALID_CHECKPOINT_DAY: "checkpoint_day must be 1, 7, 14, or 28.",
  HEALTH_RECORD_CREATE_FAILED: "Could not create health record.",
  HEALTH_RECORDS_FETCH_FAILED: "Could not retrieve health records.",
  HEALTH_COMPARE_FAILED: "Could not compare health records.",
  HEALTH_COMPARE_NEEDS_TWO_CHECKPOINTS:
    "Upload records for at least two different checkpoints to compare observations.",
  INVALID_HEALTH_RECORD_ID: "Invalid health record ID.",
  HEALTH_RECORD_NOT_FOUND: "Health record not found.",
  HEALTH_RECORD_DELETE_FAILED: "Could not delete health record.",

  // Stores
  VALIDATION_COORDINATES: "Valid lat and lng are required.",
  STORES_FETCH_FAILED: "Could not load stores.",

  // General
  ORIGIN_NOT_ALLOWED: "Origin not allowed.",
  DATABASE_UNAVAILABLE: "Backend is running, but MySQL is unavailable.",
  SERVER_ERROR: "An unexpected server error occurred.",
});

const ERROR_CODES = Object.freeze(Object.keys(ERROR_MESSAGES));

// Builds an error response body: { error, code, ...extra }.
// `extra` may carry e.g. a development-only `details` field; it can
// never override `error`/`code`. An unknown code (a programming error)
// degrades to SERVER_ERROR rather than leaking an unmapped code.
function apiError(code, extra = {}) {
  if (!Object.prototype.hasOwnProperty.call(ERROR_MESSAGES, code)) {
    return { ...extra, error: ERROR_MESSAGES.SERVER_ERROR, code: "SERVER_ERROR" };
  }
  return { ...extra, error: ERROR_MESSAGES[code], code };
}

module.exports = { ERROR_MESSAGES, ERROR_CODES, apiError };
