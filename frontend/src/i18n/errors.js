import { t } from "./translations.js";

// Backend returns { error: "<English>", code: "<stable_code>" }.
// Map codes (and legacy English messages, for older deployments) to
// localised strings so users never see raw English errors in hi/kn.
export const CODE_KEYS = {
  GOOGLE_CREDENTIAL_MISSING: "errGoogleFailed",
  GOOGLE_SIGN_IN_FAILED: "errGoogleFailed",
  GOOGLE_ACCOUNT_UNVERIFIED: "errGoogleUnverified",
  SIGN_IN_FAILED: "signInFailed",
  SIGN_IN_REQUIRED: "errSignInRequired",
  SESSION_EXPIRED: "errSessionExpired",
  VALIDATION_USERNAME: "errInvalidUsername",
  VALIDATION_EMAIL: "errInvalidEmail",
  VALIDATION_PASSWORD: "errInvalidPassword",
  EMAIL_OR_USERNAME_EXISTS: "errAccountExists",
  ACCOUNT_CREATE_FAILED: "errCreateAccountFailed",
  VALIDATION_EMAIL_PASSWORD_REQUIRED: "errEnterEmailPassword",
  INVALID_CREDENTIALS: "errInvalidCredentials",
  LOGIN_FAILED: "signInFailed",
  TOO_MANY_ATTEMPTS: "errTooManyAttempts",
  ACCOUNT_NOT_FOUND: "errAccountNotFound",
  INCORRECT_PASSWORD: "errIncorrectPassword",
  ACCOUNT_DELETE_CONFIRM_REQUIRED: "errDeleteAccountFailed",
  ACCOUNT_DELETE_PASSWORD_REQUIRED: "errIncorrectPassword",
  ACCOUNT_DELETE_FAILED: "errDeleteAccountFailed",
  AI_REPORT_INVALID_REASON: "errReportFailed",
  AI_REPORT_NOTE_TOO_LONG: "errReportFailed",
  AI_REPORT_FAILED: "errReportFailed",
  TOO_MANY_REPORTS: "errTooManyAttempts",
  VALIDATION_DIAGNOSIS_INPUT: "errDeviceProblemRequired",
  AI_DIAGNOSIS_EMPTY: "errDiagnosisEmpty",
  AI_DIAGNOSIS_FAILED: "errDiagnosisFailed",
  UPLOAD_REQUIRED: "errUploadRequired",
  AI_MEDIA_EMPTY: "errDiagnosisEmpty",
  AI_MEDIA_FAILED: "errMediaAnalysisFailed",
  AI_HEALTH_EMPTY: "errDiagnosisEmpty",
  AI_COMPARISON_EMPTY: "errDiagnosisEmpty",
  UNSUPPORTED_FILE_TYPE: "errUnsupportedFile",
  FILE_TOO_LARGE: "errFileTooLarge",
  UPLOAD_FAILED: "errMediaAnalysisFailed",
  DEVICES_FETCH_FAILED: "errDevicesLoad",
  DEVICE_FIELDS_REQUIRED: "errDeviceFieldsRequired",
  DEVICE_CREATE_FAILED: "errDeviceRegister",
  INVALID_DEVICE_ID: "errDeviceNotFound",
  DEVICE_NOT_FOUND: "errDeviceNotFound",
  DEVICE_DELETE_FAILED: "errDeviceDelete",
  HISTORY_FETCH_FAILED: "errHistoryLoad",
  INVALID_HISTORY_ID: "errHistoryNotFound",
  HISTORY_NOT_FOUND: "errHistoryNotFound",
  HISTORY_DELETE_FAILED: "errHistoryDelete",
  INVALID_CHECKPOINT_DAY: "errHealthCreate",
  HEALTH_RECORD_CREATE_FAILED: "errHealthCreate",
  HEALTH_RECORDS_FETCH_FAILED: "errHealthLoad",
  HEALTH_COMPARE_FAILED: "errHealthCompare",
  HEALTH_COMPARE_NEEDS_TWO_CHECKPOINTS: "errHealthCompare",
  INVALID_HEALTH_RECORD_ID: "errHealthNotFound",
  HEALTH_RECORD_NOT_FOUND: "errHealthNotFound",
  HEALTH_RECORD_DELETE_FAILED: "errHealthDelete",
  VALIDATION_COORDINATES: "errStoresLoad",
  STORES_FETCH_FAILED: "errStoresLoad",
  FEEDBACK_INVALID_CATEGORY: "errFeedbackCategory",
  FEEDBACK_INVALID_RATING: "errFeedbackRating",
  FEEDBACK_MESSAGE_REQUIRED: "errFeedbackMessage",
  FEEDBACK_MESSAGE_TOO_LONG: "errFeedbackTooLong",
  FEEDBACK_INVALID_CONTACT: "errFeedbackFailed",
  FEEDBACK_INVALID_STATUS: "errFeedbackUpdate",
  FEEDBACK_FAILED: "errFeedbackFailed",
  TOO_MANY_FEEDBACK: "errTooManyFeedback",
  ADMIN_ACCESS_DENIED: "errAdminDenied",
  ADMIN_CHECK_FAILED: "errFeedbackLoad",
  FEEDBACK_NOT_FOUND: "errFeedbackNotFound",
  FEEDBACK_LOAD_FAILED: "errFeedbackLoad",
  FEEDBACK_UPDATE_FAILED: "errFeedbackUpdate",
  FEEDBACK_DELETE_FAILED: "errFeedbackDelete",
  ORIGIN_NOT_ALLOWED: "errGeneric",
  DATABASE_UNAVAILABLE: "errConnect",
  SERVER_ERROR: "errGeneric",
};

export const MESSAGE_KEYS = {
  "Incorrect email or password.": "errInvalidCredentials",
  "Email or username already exists.": "errAccountExists",
  "Your session has expired. Please sign in again.": "errSessionExpired",
  "Please sign in to continue.": "errSignInRequired",
  "Too many attempts. Try again in a few minutes.": "errTooManyAttempts",
  "Too many reports. Try again in a few minutes.": "errTooManyAttempts",
  "Incorrect password.": "errIncorrectPassword",
  "Account not found.": "errAccountNotFound",
  "Could not delete your account. Please try again.": "errDeleteAccountFailed",
  "Diagnosis failed. Please try again.": "errDiagnosisFailed",
  "The AI did not return a diagnosis. Please try again.": "errDiagnosisEmpty",
  "The AI did not return an analysis. Please try again.": "errDiagnosisEmpty",
  "Image/video analysis failed. Please try again.": "errMediaAnalysisFailed",
  "Please upload an image or video.": "errUploadRequired",
  "Device not found.": "errDeviceNotFound",
  "Health record not found.": "errHealthNotFound",
  "Could not send the report. Please try again.": "errReportFailed",
  "Google sign-in failed. Please try again.": "errGoogleFailed",
  "Your Google account could not be verified.": "errGoogleUnverified",
  "Enter a valid email address.": "errInvalidEmail",
  "Password must be 8 to 72 characters long.": "errInvalidPassword",
  "Enter your email and password.": "errEnterEmailPassword",
};

export function localiseApiError(language, data, fallbackKey = "errGeneric") {
  if (data && typeof data === "object") {
    if (data.code && CODE_KEYS[data.code]) return t(language, CODE_KEYS[data.code]);
    if (data.error && MESSAGE_KEYS[data.error]) return t(language, MESSAGE_KEYS[data.error]);
  }
  // Unknown code/message: never surface a raw key or server string.
  return t(language, fallbackKey);
}

// For caught errors: if the message is already a localised string we threw,
// keep it; known English/network messages map to localised equivalents.
export function localiseCaughtError(language, err, fallbackKey = "errGeneric") {
  const message = err?.message || "";
  if (MESSAGE_KEYS[message]) return t(language, MESSAGE_KEYS[message]);
  // A bare camelCase/snake_case token is a leaked key/code, not a
  // user-facing sentence (the 2026-12-26 "aiEmpty" banner).
  if (/^[A-Za-z][A-Za-z0-9_]*$/.test(message)) {
    return t(language, fallbackKey);
  }
  if (/offline/i.test(message)) return t(language, "errOffline");
  if (/failed to fetch|network|unable to connect/i.test(message)) {
    return t(language, "errConnect");
  }
  // Messages we threw ourselves are already localised via t(); anything
  // else that looks like raw English from the server gets the fallback.
  if (/^[A-Za-z0-9 ,.'’()/-]+$/.test(message) && language !== "en" && message.length > 3) {
    // Heuristic guard only applies when caller passed a specific fallback.
    return fallbackKey !== "errGeneric" ? t(language, fallbackKey) : message;
  }
  return message || t(language, fallbackKey);
}
