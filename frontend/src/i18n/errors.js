import { t } from "./translations";

// Backend returns { error: "<English>", code: "<stable_code>" }.
// Map codes (and legacy English messages, for older deployments) to
// localised strings so users never see raw English errors in hi/kn.
const CODE_KEYS = {
  GOOGLE_CREDENTIAL_MISSING: "googleSignInFailed",
  GOOGLE_SIGN_IN_FAILED: "googleSignInFailed",
  GOOGLE_ACCOUNT_UNVERIFIED: "googleSignInFailed",
  SIGN_IN_FAILED: "signInFailed",
  SIGN_IN_REQUIRED: "sessionExpired",
  SESSION_EXPIRED: "sessionExpired",
  VALIDATION_USERNAME: "usernameInvalid",
  VALIDATION_EMAIL: "emailInvalid",
  VALIDATION_PASSWORD: "passwordTooShort",
  EMAIL_OR_USERNAME_EXISTS: "accountExists",
  ACCOUNT_CREATE_FAILED: "registerFailed",
  VALIDATION_EMAIL_PASSWORD_REQUIRED: "emailPasswordRequired",
  INVALID_CREDENTIALS: "invalidCredentials",
  LOGIN_FAILED: "signInFailed",
  TOO_MANY_ATTEMPTS: "tooManyAttempts",
  ACCOUNT_NOT_FOUND: "deleteAccountFailed",
  INCORRECT_PASSWORD: "incorrectPassword",
  ACCOUNT_DELETE_CONFIRM_REQUIRED: "typeDeleteToConfirm",
  ACCOUNT_DELETE_PASSWORD_REQUIRED: "enterPasswordToDelete",
  ACCOUNT_DELETE_FAILED: "deleteAccountFailed",
  AI_REPORT_INVALID_REASON: "reportSendFailed",
  AI_REPORT_NOTE_TOO_LONG: "reportSendFailed",
  AI_REPORT_FAILED: "reportSendFailed",
  TOO_MANY_REPORTS: "tooManyAttempts",
  VALIDATION_DIAGNOSIS_INPUT: "describeProblemFirst",
  AI_DIAGNOSIS_EMPTY: "aiEmpty",
  AI_DIAGNOSIS_FAILED: "diagnosisFailed",
  UPLOAD_REQUIRED: "uploadMediaFirst",
  AI_MEDIA_EMPTY: "aiEmpty",
  AI_MEDIA_FAILED: "diagnosisFailed",
  AI_HEALTH_EMPTY: "aiEmpty",
  AI_COMPARISON_EMPTY: "aiEmpty",
  UNSUPPORTED_FILE_TYPE: "unsupportedFile",
  FILE_TOO_LARGE: "fileTooLarge",
  UPLOAD_FAILED: "diagnosisFailed",
  DEVICES_FETCH_FAILED: "loadDevicesFailed",
  DEVICE_FIELDS_REQUIRED: "deviceFieldsRequired",
  DEVICE_CREATE_FAILED: "addDeviceFailed",
  INVALID_DEVICE_ID: "loadDevicesFailed",
  DEVICE_NOT_FOUND: "loadDevicesFailed",
  DEVICE_DELETE_FAILED: "deleteDeviceFailed",
  HISTORY_FETCH_FAILED: "loadHistoryFailed",
  INVALID_HISTORY_ID: "loadHistoryFailed",
  HISTORY_NOT_FOUND: "loadHistoryFailed",
  HISTORY_DELETE_FAILED: "deleteHistoryFailed",
  INVALID_CHECKPOINT_DAY: "healthRecordFailed",
  HEALTH_RECORD_CREATE_FAILED: "healthRecordFailed",
  HEALTH_RECORDS_FETCH_FAILED: "loadHealthFailed",
  HEALTH_COMPARE_FAILED: "compareFailed",
  HEALTH_COMPARE_NEEDS_TWO_CHECKPOINTS: "compareNeedsTwo",
  INVALID_HEALTH_RECORD_ID: "loadHealthFailed",
  HEALTH_RECORD_NOT_FOUND: "loadHealthFailed",
  HEALTH_RECORD_DELETE_FAILED: "deleteHealthFailed",
  VALIDATION_COORDINATES: "storesLoadFailed",
  STORES_FETCH_FAILED: "storesLoadFailed",
  ORIGIN_NOT_ALLOWED: "genericError",
  DATABASE_UNAVAILABLE: "serverUnavailable",
  SERVER_ERROR: "genericError",
};

const MESSAGE_KEYS = {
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
  return t(language, fallbackKey);
}

// For caught errors: if the message is already a localised string we threw,
// keep it; known English/network messages map to localised equivalents.
export function localiseCaughtError(language, err, fallbackKey = "errGeneric") {
  const message = err?.message || "";
  if (MESSAGE_KEYS[message]) return t(language, MESSAGE_KEYS[message]);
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
