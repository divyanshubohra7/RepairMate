import { extraTranslations } from "./translations-extra.js";
import { legalTranslations } from "./translations-legal.js";
import { feedbackTranslations } from "./translations-feedback.js";

const baseTranslations = {
  en: {
    appName: "RepairMate",
    tagline: "Smart device repair assistant",
    dashboard: "Dashboard",
    myDevices: "My Devices",
    repairHistory: "Repair History",
    machineHealth: "Machine Health",
    language: "Language",
    welcome: "Welcome to RepairMate",
    dashboardDescription: "Your smart device repair companion",
    totalDevices: "Total Devices",
    totalRepairs: "Total Repairs",
    recentRepairs: "Recent Repairs",
    viewHistory: "View History",
    registerDevice: "Register Device",
    deviceName: "Device Name",
    deviceCategory: "Device Category",
    brand: "Brand",
    model: "Model",
    serialNumber: "Serial Number",
    enterDeviceName: "Enter device name",
    enterBrand: "Enter brand",
    enterModel: "Enter model",
    register: "Register",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    save: "Save",
    back: "Back",
    loading: "Loading...",
    noDevices: "No devices registered yet.",
    noRepairs: "No repair history available.",
    deviceRegistered: "Device registered successfully!",
    registrationFailed: "Device registration failed.",
    deleteConfirmation: "Are you sure you want to delete this?",
    reportIssue: "Report an Issue",
    diagnose: "Diagnose Problem",
    partsMode: "Find Replacement Parts",
    describeProblem: "Describe the problem",
    problemPlaceholder: "Describe what is happening with your device...",
    uploadMedia: "Upload Photo or Video",
    chooseFile: "Choose File",
    submit: "Submit",
    diagnosing: "Analyzing your problem...",
    diagnosisResult: "Diagnosis Result",
    diagnosisFailed: "Unable to diagnose the problem. Please try again.",
    selectDevice: "Select a device",
    selectCategory: "Select category",
    selectBrand: "Select brand",
    selectModel: "Select model",
    phone: "Smartphone",
    laptop: "Laptop",
    tablet: "Tablet",
    watch: "Smartwatch",
    headphones: "Headphones",
    gamingConsole: "Gaming Console",
    other: "Other",
    checkpoint: "Checkpoint",
    day: "Day",
    uploadReport: "Upload Health Report",
    healthProgress: "Device Health Progress",
    compareReports: "Compare Reports",
    selectCheckpoint: "Select checkpoint",
    describeObservation: "Describe your observation",
    observationPlaceholder: "Describe any changes in device performance...",
    uploading: "Uploading...",
    comparing: "Comparing reports...",
    noHealthRecords: "No health records available yet.",
    healthReportSaved: "Health report saved successfully!",
    comparisonResult: "Health Comparison",
    error: "Something went wrong. Please try again.",
    confirm: "Confirm",
    close: "Close",
    status: "Status",
    date: "Date",
    actions: "Actions",
    all: "All",
    search: "Search",
    noResults: "No results found.",
    footer: "Smart troubleshooting for your devices",
    deviceCareHub: "YOUR DEVICE CARE HUB",
dashboardSubtitle: "Diagnose problems, manage your devices, and track every repair.",
reportIssueButton: "Report an Issue",
savedDiagnoses: "Saved Diagnoses",
aiPowered: "AI-powered",
diagnosisRecords: "diagnosis records",
activeRepairs: "Active Repairs",
inProgress: "In progress",
repairsTracked: "repairs being tracked",
completedRepairs: "Completed Repairs",
completed: "Completed",
repairsFinished: "repairs marked finished",
recentRepairsSubtitle: "Your latest device diagnoses in one place.",
viewAll: "View all",
loadingRepairs: "Loading your repairs...",
unableLoadRepairs: "Unable to load repairs",
tryAgain: "Try again",
workspaceReady: "Your repair workspace is ready",
workspaceDescription: "Start by reporting a device problem. RepairMate will generate an AI-assisted diagnosis that you can save and revisit later.",
diagnoseFirstIssue: "Diagnose your first issue",
quickAccess: "QUICK ACCESS",
manageDevices: "Manage your devices",
manageDevicesDescription: "Everything you need to keep your electronics organised.",
addDevice: "Add Device",
registerNewDevice: "Register a New Device",
deviceCategoryLabel: "Device Category",
deviceModel: "Device Model",
nicknameOptional: "Nickname (Optional)",
modelPlaceholder: "e.g. iPhone 15, MacBook Air M4",
nicknamePlaceholder: "e.g. My personal laptop",
savingDevice: "Saving Device...",
registeredDevice: "registered device",
registeredDevices: "registered devices",
loadingDevices: "Loading your devices...",
noDevicesTitle: "No devices registered yet",
noDevicesDescription: "Add your smartphone, laptop, tablet, or another electronic device to start building your personal device collection.",
addFirstDevice: "Add Your First Device",
removeDevice: "Remove device",
registeredOn: "Registered",
signInPrompt: "Sign in to continue",
signOut: "Sign out",
signInFailed: "Sign-in failed. Please try again.",
    settings: "Settings",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    deleteAccount: "Delete account",
    reportAiResult: "Report this AI result",
    useApproximateLocation: "Use my approximate location",
  },

  hi: {
    appName: "रिपेयरमेट",
    tagline: "स्मार्ट डिवाइस रिपेयर सहायक",
    dashboard: "डैशबोर्ड",
    myDevices: "मेरे डिवाइस",
    repairHistory: "रिपेयर इतिहास",
    machineHealth: "डिवाइस की सेहत",
    language: "भाषा",
    welcome: "रिपेयरमेट में आपका स्वागत है",
    dashboardDescription: "आपके स्मार्ट डिवाइस की मरम्मत में सहायक",
    totalDevices: "कुल डिवाइस",
    totalRepairs: "कुल मरम्मत",
    recentRepairs: "हाल की मरम्मत",
    viewHistory: "इतिहास देखें",
    registerDevice: "डिवाइस रजिस्टर करें",
    deviceName: "डिवाइस का नाम",
    deviceCategory: "डिवाइस की श्रेणी",
    brand: "ब्रांड",
    model: "मॉडल",
    serialNumber: "सीरियल नंबर",
    enterDeviceName: "डिवाइस का नाम दर्ज करें",
    enterBrand: "ब्रांड दर्ज करें",
    enterModel: "मॉडल दर्ज करें",
    register: "रजिस्टर करें",
    cancel: "रद्द करें",
    delete: "हटाएँ",
    edit: "बदलें",
    save: "सेव करें",
    back: "वापस",
    loading: "लोड हो रहा है...",
    noDevices: "अभी तक कोई डिवाइस रजिस्टर नहीं किया गया है।",
    noRepairs: "मरम्मत का कोई इतिहास उपलब्ध नहीं है।",
    deviceRegistered: "डिवाइस सफलतापूर्वक रजिस्टर हो गया!",
    registrationFailed: "डिवाइस रजिस्टर नहीं हो पाया।",
    deleteConfirmation: "क्या आप वाकई इसे हटाना चाहते हैं?",
    reportIssue: "समस्या बताएँ",
    diagnose: "समस्या की जाँच करें",
    partsMode: "बदलने वाले पार्ट्स खोजें",
    describeProblem: "समस्या का विवरण दें",
    problemPlaceholder: "बताएँ कि आपके डिवाइस में क्या समस्या आ रही है...",
    uploadMedia: "फोटो या वीडियो अपलोड करें",
    chooseFile: "फ़ाइल चुनें",
    submit: "जमा करें",
    diagnosing: "आपकी समस्या की जाँच हो रही है...",
    diagnosisResult: "जाँच का परिणाम",
    diagnosisFailed: "समस्या की जाँच नहीं हो पाई। कृपया फिर से कोशिश करें।",
    selectDevice: "डिवाइस चुनें",
    selectCategory: "श्रेणी चुनें",
    selectBrand: "ब्रांड चुनें",
    selectModel: "मॉडल चुनें",
    phone: "स्मार्टफोन",
    laptop: "लैपटॉप",
    tablet: "टैबलेट",
    watch: "स्मार्टवॉच",
    headphones: "हेडफ़ोन",
    gamingConsole: "गेमिंग कंसोल",
    other: "अन्य",
    checkpoint: "जाँच चरण",
    day: "दिन",
    uploadReport: "डिवाइस की स्वास्थ्य रिपोर्ट अपलोड करें",
    healthProgress: "डिवाइस की स्थिति में बदलाव",
    compareReports: "रिपोर्ट की तुलना करें",
    selectCheckpoint: "जाँच चरण चुनें",
    describeObservation: "अपना निरीक्षण बताएँ",
    observationPlaceholder: "डिवाइस के प्रदर्शन में बदलाव का विवरण दें...",
    uploading: "अपलोड हो रहा है...",
    comparing: "रिपोर्ट की तुलना हो रही है...",
    noHealthRecords: "अभी तक कोई स्वास्थ्य रिपोर्ट उपलब्ध नहीं है।",
    healthReportSaved: "स्वास्थ्य रिपोर्ट सफलतापूर्वक सेव हो गई!",
    comparisonResult: "स्वास्थ्य तुलना",
    error: "कुछ गलत हो गया। कृपया फिर से कोशिश करें।",
    confirm: "पुष्टि करें",
    close: "बंद करें",
    status: "स्थिति",
    date: "तारीख",
    actions: "कार्रवाई",
    all: "सभी",
    search: "खोजें",
    noResults: "कोई परिणाम नहीं मिला।",
    footer: "आपके डिवाइस के लिए स्मार्ट समस्या-समाधान",
    deviceCareHub: "आपके डिवाइस की देखभाल का केंद्र",
dashboardSubtitle: "समस्याओं की जाँच करें, अपने डिवाइस प्रबंधित करें और मरम्मत का रिकॉर्ड रखें।",
reportIssueButton: "समस्या बताएँ",
savedDiagnoses: "सेव की गई जाँच",
aiPowered: "AI द्वारा संचालित",
diagnosisRecords: "जाँच के रिकॉर्ड",
activeRepairs: "चल रही मरम्मत",
inProgress: "प्रगति पर",
repairsTracked: "ट्रैक की जा रही मरम्मत",
completedRepairs: "पूरी हुई मरम्मत",
completed: "पूरी हुई",
repairsFinished: "पूरी हुई मरम्मत के रिकॉर्ड",
recentRepairsSubtitle: "आपके हाल के डिवाइस जाँच परिणाम एक जगह।",
viewAll: "सभी देखें",
loadingRepairs: "मरम्मत का रिकॉर्ड लोड हो रहा है...",
unableLoadRepairs: "मरम्मत का रिकॉर्ड लोड नहीं हो पाया",
tryAgain: "फिर कोशिश करें",
workspaceReady: "आपका रिपेयर वर्कस्पेस तैयार है",
workspaceDescription: "डिवाइस की समस्या बताएँ। RepairMate AI की मदद से जाँच का परिणाम तैयार करेगा, जिसे आप सेव करके बाद में देख सकते हैं।",
diagnoseFirstIssue: "पहली समस्या की जाँच करें",
quickAccess: "त्वरित पहुँच",
manageDevices: "अपने डिवाइस प्रबंधित करें",
manageDevicesDescription: "अपने इलेक्ट्रॉनिक डिवाइस व्यवस्थित रखने के लिए ज़रूरी सभी सुविधाएँ।",
addDevice: "डिवाइस जोड़ें",
registerNewDevice: "नया डिवाइस रजिस्टर करें",
deviceCategoryLabel: "डिवाइस की श्रेणी",
deviceModel: "डिवाइस का मॉडल",
nicknameOptional: "उपनाम (वैकल्पिक)",
modelPlaceholder: "जैसे iPhone 15, MacBook Air M4",
nicknamePlaceholder: "जैसे मेरा निजी लैपटॉप",
savingDevice: "डिवाइस सेव हो रहा है...",
registeredDevice: "रजिस्टर किया गया डिवाइस",
registeredDevices: "रजिस्टर किए गए डिवाइस",
loadingDevices: "आपके डिवाइस लोड हो रहे हैं...",
noDevicesTitle: "अभी तक कोई डिवाइस रजिस्टर नहीं किया गया",
noDevicesDescription: "अपने डिवाइस का संग्रह बनाने के लिए स्मार्टफोन, लैपटॉप, टैबलेट या कोई अन्य इलेक्ट्रॉनिक डिवाइस जोड़ें।",
addFirstDevice: "अपना पहला डिवाइस जोड़ें",
removeDevice: "डिवाइस हटाएँ",
registeredOn: "रजिस्टर किया गया",
signInPrompt: "जारी रखने के लिए साइन इन करें",
signOut: "साइन आउट",
signInFailed: "साइन-इन नहीं हो पाया। कृपया फिर से कोशिश करें।",
    settings: "सेटिंग्स",
    privacyPolicy: "गोपनीयता नीति",
    termsOfService: "सेवा की शर्तें",
    deleteAccount: "खाता हटाएं",
    reportAiResult: "इस AI परिणाम की रिपोर्ट करें",
    useApproximateLocation: "मेरा अनुमानित स्थान उपयोग करें",
  },

  kn: {
    appName: "ರಿಪೇರ್‌ಮೇಟ್",
    tagline: "ಸ್ಮಾರ್ಟ್ ಸಾಧನ ದುರಸ್ತಿ ಸಹಾಯಕ",
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    myDevices: "ನನ್ನ ಸಾಧನಗಳು",
    repairHistory: "ದುರಸ್ತಿ ಇತಿಹಾಸ",
    machineHealth: "ಸಾಧನದ ಆರೋಗ್ಯ",
    language: "ಭಾಷೆ",
    welcome: "ರಿಪೇರ್‌ಮೇಟ್‌ಗೆ ಸುಸ್ವಾಗತ",
    dashboardDescription: "ನಿಮ್ಮ ಸ್ಮಾರ್ಟ್ ಸಾಧನದ ದುರಸ್ತಿಗೆ ಸಹಾಯಕ",
    totalDevices: "ಒಟ್ಟು ಸಾಧನಗಳು",
    totalRepairs: "ಒಟ್ಟು ದುರಸ್ತಿಗಳು",
    recentRepairs: "ಇತ್ತೀಚಿನ ದುರಸ್ತಿಗಳು",
    viewHistory: "ಇತಿಹಾಸ ವೀಕ್ಷಿಸಿ",
    registerDevice: "ಸಾಧನವನ್ನು ನೋಂದಾಯಿಸಿ",
    deviceName: "ಸಾಧನದ ಹೆಸರು",
    deviceCategory: "ಸಾಧನದ ವರ್ಗ",
    brand: "ಬ್ರ್ಯಾಂಡ್",
    model: "ಮಾದರಿ",
    serialNumber: "ಸೀರಿಯಲ್ ಸಂಖ್ಯೆ",
    enterDeviceName: "ಸಾಧನದ ಹೆಸರನ್ನು ನಮೂದಿಸಿ",
    enterBrand: "ಬ್ರ್ಯಾಂಡ್ ನಮೂದಿಸಿ",
    enterModel: "ಮಾದರಿ ನಮೂದಿಸಿ",
    register: "ನೋಂದಾಯಿಸಿ",
    cancel: "ರದ್ದುಮಾಡಿ",
    delete: "ಅಳಿಸಿ",
    edit: "ತಿದ್ದುಪಡಿ",
    save: "ಉಳಿಸಿ",
    back: "ಹಿಂದೆ",
    loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    noDevices: "ಇನ್ನೂ ಯಾವುದೇ ಸಾಧನವನ್ನು ನೋಂದಾಯಿಸಿಲ್ಲ.",
    noRepairs: "ದುರಸ್ತಿ ಇತಿಹಾಸ ಲಭ್ಯವಿಲ್ಲ.",
    deviceRegistered: "ಸಾಧನವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನೋಂದಾಯಿಸಲಾಗಿದೆ!",
    registrationFailed: "ಸಾಧನ ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ.",
    deleteConfirmation: "ನೀವು ಇದನ್ನು ಅಳಿಸಲು ಖಚಿತವಾಗಿ ಬಯಸುವಿರಾ?",
    reportIssue: "ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ",
    diagnose: "ಸಮಸ್ಯೆಯನ್ನು ಪತ್ತೆಹಚ್ಚಿ",
    partsMode: "ಬದಲಿ ಭಾಗಗಳನ್ನು ಹುಡುಕಿ",
    describeProblem: "ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ",
    problemPlaceholder: "ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಏನಾಗುತ್ತಿದೆ ಎಂಬುದನ್ನು ವಿವರಿಸಿ...",
    uploadMedia: "ಫೋಟೋ ಅಥವಾ ವೀಡಿಯೊ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    chooseFile: "ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ",
    submit: "ಸಲ್ಲಿಸಿ",
    diagnosing: "ನಿಮ್ಮ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    diagnosisResult: "ಪರಿಶೀಲನೆಯ ಫಲಿತಾಂಶ",
    diagnosisFailed: "ಸಮಸ್ಯೆಯನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    selectDevice: "ಸಾಧನವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    selectCategory: "ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    selectBrand: "ಬ್ರ್ಯಾಂಡ್ ಆಯ್ಕೆಮಾಡಿ",
    selectModel: "ಮಾದರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    phone: "ಸ್ಮಾರ್ಟ್‌ಫೋನ್",
    laptop: "ಲ್ಯಾಪ್‌ಟಾಪ್",
    tablet: "ಟ್ಯಾಬ್ಲೆಟ್",
    watch: "ಸ್ಮಾರ್ಟ್‌ವಾಚ್",
    headphones: "ಹೆಡ್‌ಫೋನ್‌ಗಳು",
    gamingConsole: "ಗೇಮಿಂಗ್ ಕನ್ಸೋಲ್",
    other: "ಇತರೆ",
    checkpoint: "ಪರಿಶೀಲನಾ ಹಂತ",
    day: "ದಿನ",
    uploadReport: "ಸಾಧನದ ಆರೋಗ್ಯ ವರದಿಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    healthProgress: "ಸಾಧನದ ಆರೋಗ್ಯದ ಪ್ರಗತಿ",
    compareReports: "ವರದಿಗಳನ್ನು ಹೋಲಿಸಿ",
    selectCheckpoint: "ಪರಿಶೀಲನಾ ಹಂತ ಆಯ್ಕೆಮಾಡಿ",
    describeObservation: "ನಿಮ್ಮ ಗಮನಿಕೆಯನ್ನು ವಿವರಿಸಿ",
    observationPlaceholder: "ಸಾಧನದ ಕಾರ್ಯಕ್ಷಮತೆಯಲ್ಲಿನ ಬದಲಾವಣೆಗಳನ್ನು ವಿವರಿಸಿ...",
    uploading: "ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    comparing: "ವರದಿಗಳನ್ನು ಹೋಲಿಸಲಾಗುತ್ತಿದೆ...",
    noHealthRecords: "ಇನ್ನೂ ಯಾವುದೇ ಆರೋಗ್ಯ ವರದಿಗಳಿಲ್ಲ.",
    healthReportSaved: "ಆರೋಗ್ಯ ವರದಿ ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ!",
    comparisonResult: "ಆರೋಗ್ಯ ಹೋಲಿಕೆ",
    error: "ಏನೋ ತಪ್ಪಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    confirm: "ದೃಢೀಕರಿಸಿ",
    close: "ಮುಚ್ಚಿ",
    status: "ಸ್ಥಿತಿ",
    date: "ದಿನಾಂಕ",
    actions: "ಕ್ರಿಯೆಗಳು",
    all: "ಎಲ್ಲಾ",
    search: "ಹುಡುಕಿ",
    noResults: "ಯಾವುದೇ ಫಲಿತಾಂಶಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    footer: "ನಿಮ್ಮ ಸಾಧನಗಳಿಗೆ ಸ್ಮಾರ್ಟ್ ಸಮಸ್ಯೆ ಪರಿಹಾರ",
    deviceCareHub: "ನಿಮ್ಮ ಸಾಧನಗಳ ಆರೈಕೆ ಕೇಂದ್ರ",
dashboardSubtitle: "ಸಮಸ್ಯೆಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ, ಸಾಧನಗಳನ್ನು ನಿರ್ವಹಿಸಿ ಮತ್ತು ದುರಸ್ತಿಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.",
reportIssueButton: "ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ",
savedDiagnoses: "ಉಳಿಸಿದ ರೋಗನಿರ್ಣಯಗಳು",
aiPowered: "AI ಆಧಾರಿತ",
diagnosisRecords: "ರೋಗನಿರ್ಣಯ ದಾಖಲೆಗಳು",
activeRepairs: "ನಡೆಯುತ್ತಿರುವ ದುರಸ್ತಿಗಳು",
inProgress: "ಪ್ರಗತಿಯಲ್ಲಿದೆ",
repairsTracked: "ಟ್ರ್ಯಾಕ್ ಮಾಡುತ್ತಿರುವ ದುರಸ್ತಿಗಳು",
completedRepairs: "ಪೂರ್ಣಗೊಂಡ ದುರಸ್ತಿಗಳು",
completed: "ಪೂರ್ಣಗೊಂಡಿದೆ",
repairsFinished: "ಪೂರ್ಣಗೊಂಡ ದುರಸ್ತಿಗಳ ದಾಖಲೆಗಳು",
recentRepairsSubtitle: "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಸಾಧನದ ರೋಗನಿರ್ಣಯಗಳು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ.",
viewAll: "ಎಲ್ಲವನ್ನೂ ವೀಕ್ಷಿಸಿ",
loadingRepairs: "ದುರಸ್ತಿ ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
unableLoadRepairs: "ದುರಸ್ತಿ ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
tryAgain: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
workspaceReady: "ನಿಮ್ಮ ದುರಸ್ತಿ ಕಾರ್ಯಸ್ಥಳ ಸಿದ್ಧವಾಗಿದೆ",
workspaceDescription: "ಸಾಧನದ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ. RepairMate AI ಸಹಾಯದಿಂದ ರೋಗನಿರ್ಣಯವನ್ನು ರಚಿಸುತ್ತದೆ; ನೀವು ಅದನ್ನು ಉಳಿಸಿ ನಂತರ ವೀಕ್ಷಿಸಬಹುದು.",
diagnoseFirstIssue: "ಮೊದಲ ಸಮಸ್ಯೆಯನ್ನು ಪತ್ತೆಹಚ್ಚಿ",
quickAccess: "ತ್ವರಿತ ಪ್ರವೇಶ",
manageDevices: "ನಿಮ್ಮ ಸಾಧನಗಳನ್ನು ನಿರ್ವಹಿಸಿ",
manageDevicesDescription: "ನಿಮ್ಮ ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಾಧನಗಳನ್ನು ವ್ಯವಸ್ಥಿತವಾಗಿ ನಿರ್ವಹಿಸಲು ಬೇಕಾದ ಎಲ್ಲವೂ.",
addDevice: "ಸಾಧನವನ್ನು ಸೇರಿಸಿ",
registerNewDevice: "ಹೊಸ ಸಾಧನವನ್ನು ನೋಂದಾಯಿಸಿ",
deviceCategoryLabel: "ಸಾಧನದ ವರ್ಗ",
deviceModel: "ಸಾಧನದ ಮಾದರಿ",
nicknameOptional: "ಅಡ್ಡಹೆಸರು (ಐಚ್ಛಿಕ)",
modelPlaceholder: "ಉದಾ. iPhone 15, MacBook Air M4",
nicknamePlaceholder: "ಉದಾ. ನನ್ನ ವೈಯಕ್ತಿಕ ಲ್ಯಾಪ್‌ಟಾಪ್",
savingDevice: "ಸಾಧನವನ್ನು ಉಳಿಸಲಾಗುತ್ತಿದೆ...",
registeredDevice: "ನೋಂದಾಯಿತ ಸಾಧನ",
registeredDevices: "ನೋಂದಾಯಿತ ಸಾಧನಗಳು",
loadingDevices: "ನಿಮ್ಮ ಸಾಧನಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
noDevicesTitle: "ಇನ್ನೂ ಯಾವುದೇ ಸಾಧನವನ್ನು ನೋಂದಾಯಿಸಿಲ್ಲ",
noDevicesDescription: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಸಾಧನಗಳ ಸಂಗ್ರಹವನ್ನು ಪ್ರಾರಂಭಿಸಲು ಸ್ಮಾರ್ಟ್‌ಫೋನ್, ಲ್ಯಾಪ್‌ಟಾಪ್, ಟ್ಯಾಬ್ಲೆಟ್ ಅಥವಾ ಇತರ ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಾಧನವನ್ನು ಸೇರಿಸಿ.",
addFirstDevice: "ನಿಮ್ಮ ಮೊದಲ ಸಾಧನವನ್ನು ಸೇರಿಸಿ",
removeDevice: "ಸಾಧನವನ್ನು ತೆಗೆದುಹಾಕಿ",
registeredOn: "ನೋಂದಾಯಿಸಲಾಗಿದೆ",
signInPrompt: "ಮುಂದುವರಿಯಲು ಸೈನ್ ಇನ್ ಮಾಡಿ",
signOut: "ಸೈನ್ ಔಟ್",
signInFailed: "ಸೈನ್ ಇನ್ ವಿಫಲವಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    privacyPolicy: "ಗೌಪ್ಯತೆ ನೀತಿ",
    termsOfService: "ಸೇವಾ ನಿಯಮಗಳು",
    deleteAccount: "ಖಾತೆಯನ್ನು ಅಳಿಸಿ",
    reportAiResult: "ಈ AI ಫಲಿತಾಂಶವನ್ನು ವರದಿ ಮಾಡಿ",
    useApproximateLocation: "ನನ್ನ ಅಂದಾಜು ಸ್ಥಳವನ್ನು ಬಳಸಿ",
  },
};

export const translations = {
  en: { ...baseTranslations.en, ...extraTranslations.en, ...legalTranslations.en, ...feedbackTranslations.en },
  hi: { ...baseTranslations.hi, ...extraTranslations.hi, ...legalTranslations.hi, ...feedbackTranslations.hi },
  kn: { ...baseTranslations.kn, ...extraTranslations.kn, ...legalTranslations.kn, ...feedbackTranslations.kn },
};

export const SUPPORTED_LANGUAGES = ["en", "hi", "kn"];
export const LANGUAGE_KEY = "repairmate-language";
export const LANGUAGE_EVENT = "repairmate-language-changed";

export function normaliseLanguage(language) {
  return SUPPORTED_LANGUAGES.includes(language) ? language : "en";
}

export function getSavedLanguage() {
  try {
    return normaliseLanguage(localStorage.getItem(LANGUAGE_KEY));
  } catch {
    return "en";
  }
}

export function setSavedLanguage(language) {
  const next = normaliseLanguage(language);
  try {
    localStorage.setItem(LANGUAGE_KEY, next);
  } catch {
    // Storage may be unavailable; the event still updates mounted UI.
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(LANGUAGE_EVENT));
  }
  return next;
}

export function localeFor(language) {
  return language === "hi" ? "hi-IN" : language === "kn" ? "kn-IN" : "en-IN";
}

export function formatDate(language, value, options) {
  if (!value) return t(language, "dateUnavailable");
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return t(language, "dateUnavailable");
  return date.toLocaleString(
    localeFor(language),
    options || { dateStyle: "medium", timeStyle: "short" }
  );
}

export function formatNumber(language, value, options) {
  return Number(value).toLocaleString(localeFor(language), options);
}

export function t(language, key, vars) {
  const lang = normaliseLanguage(language);
  const template =
    translations[lang]?.[key] ??
    translations.en[key] ??
    // Missing key must never reach the user as a raw identifier
    // (e.g. "aiEmpty"); show the localised generic error instead.
    // scripts/check-i18n.mjs fails the build check on missing keys.
    translations[lang]?.errGeneric ??
    translations.en.errGeneric;
  if (!vars) return template;
  return String(template).replace(/\{(\w+)\}/g, (match, name) =>
    vars[name] === undefined ? match : String(vars[name])
  );
}

// Display labels for values stored/sent in English (categories, model types,
// statuses). Brand/model proper nouns stay as-is.
const CATEGORY_KEYS = {
  Smartphone: "phone",
  Laptop: "laptop",
  Tablet: "tablet",
  Smartwatch: "watch",
  "Headphones & Earbuds": "headphones",
  "Gaming Console": "gamingConsole",
  "Desktop PC": "catDesktop",
  "Washing Machine": "catWashingMachine",
  Refrigerator: "catRefrigerator",
  "Air Conditioner": "catAirConditioner",
  "Ceiling Fan": "catCeilingFan",
  "Water Pump": "catWaterPump",
  "Microwave Oven": "catMicrowave",
  "Air Cooler": "catAirCooler",
  Other: "other",
  Custom: "catCustom",
};

const MODEL_TYPE_KEYS = {
  "Front Load": "frontLoad",
  "Top Load": "topLoad",
  "Single Door": "singleDoor",
  "Double Door": "doubleDoor",
  "Side-by-Side": "sideBySide",
  "Split AC": "splitAc",
  "Window AC": "windowAc",
  "Standard Fan": "standardFan",
  "BLDC Fan": "bldcFan",
  "Domestic Pump": "domesticPump",
  Solo: "solo",
  Grill: "grill",
  Convection: "convection",
  "Custom-built PC": "customBuiltPc",
  Other: "other",
};

export function categoryLabel(language, category) {
  const key = CATEGORY_KEYS[category];
  return key ? t(language, key) : category;
}

export function modelLabel(language, model) {
  const key = MODEL_TYPE_KEYS[model];
  return key ? t(language, key) : model;
}

export function statusLabel(language, status) {
  switch (String(status || "").toLowerCase()) {
    case "completed":
      return t(language, "completed");
    case "in progress":
      return t(language, "inProgress");
    default:
      return t(language, "diagnosed");
  }
}