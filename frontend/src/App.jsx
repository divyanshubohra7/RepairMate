import { t } from "./i18n/translations";
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Sparkles,
  Wrench,
  Home,
  Smartphone,
  History,
  Plus,
  ArrowLeft,
  RefreshCw,
  Calendar,
  AlertCircle,
  Eye,
  Trash2,
  Laptop,
  Tablet,
  Watch,
  Headphones,
  Gamepad2,
  Monitor,
  X,
  Store,
  LogOut,
  ArrowRight,
  MoreHorizontal,
  Settings as SettingsIcon,
  WifiOff,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import ReportIssue from "./components/ReportIssue";
import Settings from "./components/Settings";
import { AiDisclosure, AiReportButton } from "./components/AiSafety";
import {
  DeleteAccountPage,
  PrivacyPolicyPage,
  TermsPage,
} from "./components/LegalPages";
import MachineHealth from "./components/MachineHealth";
import StoresNearMe from "./components/StoresNearMe";
import Login from "./components/login.jsx";
import { googleLogout } from "@react-oauth/google";
import {
  API_BASE,
  AUTH_EXPIRED_EVENT,
  authFetch,
  clearSession,
  getStoredUser,
  getToken,
  isNativeApp,
} from "./api";
const API_URL = `${API_BASE}/api`;

function App() {
  // My Devices state
const [page, setPage] = useState("dashboard");
const [showMobileMore, setShowMobileMore] = useState(false);
const [isOnline, setIsOnline] = useState(
  () => typeof navigator === "undefined" || navigator.onLine !== false
);
const [user, setUser] = useState(() =>
  getToken() ? getStoredUser() : null
);
// Repair History state
const [repairs, setRepairs] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [selectedRepair, setSelectedRepair] = useState(null);
const [devices, setDevices] = useState([]);
const [devicesLoading, setDevicesLoading] = useState(false);
const [devicesError, setDevicesError] = useState("");
const [deviceMessage, setDeviceMessage] = useState("");
const [showAddDevice, setShowAddDevice] = useState(false);
const [savingDevice, setSavingDevice] = useState(false);

const [deviceForm, setDeviceForm] = useState({
  category: "Smartphone",
  brand: "Apple",
  model: "",
  nickname: "",
});
const [language, setLanguage] = useState(
  () => localStorage.getItem("repairmate-language") || "en"
);

const changeLanguage = (newLanguage) => {
  setLanguage(newLanguage);
  localStorage.setItem("repairmate-language", newLanguage);
};

const translate = (key) => t(language, key);

const deviceCategories = {
  Smartphone: [
    "Apple", "Samsung", "Google", "OnePlus",
    "Xiaomi", "Motorola", "Nothing", "Other",
  ],
  Laptop: [
    "Apple", "Dell", "HP", "Lenovo",
    "ASUS", "Acer", "MSI", "Other",
  ],
  Tablet: [
    "Apple", "Samsung", "Lenovo", "Xiaomi", "Other",
  ],
  "Desktop PC": [
    "Dell", "HP", "Lenovo", "ASUS", "Custom", "Other",
  ],
  Smartwatch: [
    "Apple", "Samsung", "Google", "Garmin", "Other",
  ],
  "Headphones & Earbuds": [
    "Apple", "Sony", "Samsung", "Bose", "JBL", "Other",
  ],
  "Gaming Console": [
    "Sony", "Microsoft", "Nintendo", "Other",
  ],
  Other: [
    "Other", "Samsung", "LG", "HP", "Canon", "Logitech",
  ],
};

const fetchDevices = async () => {
  setDevicesLoading(true);
  setDevicesError("");

  try {
    const response = await authFetch(`${API_URL}/devices`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to load devices.");
    }

    setDevices(
  Array.isArray(data)
    ? data
    : Array.isArray(data.devices)
      ? data.devices
      : []
);
  } catch (err) {
    console.error("Fetch devices error:", err);
    setDevicesError(
      err.message || "Unable to load devices. Please try again."
    );
  } finally {
    setDevicesLoading(false);
  }
};

const openDevices = () => {
  setPage("devices");
  setDeviceMessage("");
  fetchDevices();
};

const handleDeviceCategoryChange = (category) => {
  const brands = deviceCategories[category] || [];

  setDeviceForm({
    category,
    brand: brands[0] || "Other",
    model: "",
    nickname: "",
  });
};

const handleAddDevice = async (event) => {
  event.preventDefault();
  setDeviceMessage("");
  setDevicesError("");

  const { category, brand, model, nickname } = deviceForm;

  if (!category || !brand || !model.trim()) {
    setDevicesError("Please select a category and brand and enter a model.");
    return;
  }

  setSavingDevice(true);

  try {
    const response = await authFetch(`${API_URL}/devices`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        category,
        brand,
        model: model.trim(),
        nickname: nickname.trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to register device.");
    }

    setDevices((current) => [data.device, ...current]);

    setDeviceForm({
      category: "Smartphone",
      brand: "Apple",
      model: "",
      nickname: "",
    });

    setShowAddDevice(false);
    setDeviceMessage("Device registered successfully!");
  } catch (err) {
    console.error("Add device error:", err);
    setDevicesError(err.message || "Unable to register device.");
  } finally {
    setSavingDevice(false);
  }
};

const handleDeleteDevice = async (deviceId) => {
  const confirmed = window.confirm(
    "Are you sure you want to remove this device?"
  );

  if (!confirmed) return;

  setDevicesError("");
  setDeviceMessage("");

  try {
    const response = await authFetch(`${API_URL}/devices/${deviceId}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to delete device.");
    }

    setDevices((current) =>
      current.filter((device) => device.id !== deviceId)
    );

    setDeviceMessage("Device removed successfully.");
  } catch (err) {
    console.error("Delete device error:", err);
    setDevicesError(err.message || "Unable to delete device.");
  }
};

const getDeviceIcon = (category) => {
  switch (category) {
    case "Laptop":
      return Laptop;
    case "Tablet":
      return Tablet;
    case "Smartwatch":
      return Watch;
    case "Headphones & Earbuds":
      return Headphones;
    case "Gaming Console":
      return Gamepad2;
    case "Desktop PC":
      return Monitor;
    default:
      return Smartphone;
  }
};

  const fetchHistory = useCallback(async () => {
  setLoading(true);
  setError("");

  try {
    const response = await authFetch(`${API_URL}/history`);

    if (!response.ok) {
      throw new Error("Could not load repair history.");
    }

    const data = await response.json();

    // Support both a direct array and an object containing history.
    const historyRecords = Array.isArray(data)
      ? data
      : Array.isArray(data.history)
        ? data.history
        : [];

    setRepairs(historyRecords);
  } catch (err) {
    console.error("Repair history error:", err);
    setError(
      err.message || "Unable to load repair history. Please try again."
    );
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    if (user) fetchHistory();
  }, [user, fetchHistory]);

  // Forget the previous user's data when signing out or switching accounts.
  const resetUserData = useCallback(() => {
    setRepairs([]);
    setDevices([]);
    setSelectedRepair(null);
    setPage("dashboard");
    setShowMobileMore(false);
    setError("");
    setDevicesError("");
    setDeviceMessage("");
  }, []);

  const handleLogout = () => {
    googleLogout();
    clearSession();
    resetUserData();
    setUser(null);
  };

  // authFetch fires this event when the server rejects our session token.
  useEffect(() => {
    const handleExpired = () => {
      resetUserData();
      setUser(null);
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);

    return () =>
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, [resetUserData]);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // Android hardware back button: step back inside the app first,
  // only exit from the dashboard/login root.
  useEffect(() => {
    if (!isNativeApp()) return undefined;
    let listener;
    let cancelled = false;
    import("@capacitor/app")
      .then(({ App: CapacitorApp }) =>
        CapacitorApp.addListener("backButton", ({ canGoBack }) => {
          if (selectedRepair) {
            setSelectedRepair(null);
          } else if (showMobileMore) {
            setShowMobileMore(false);
          } else if (page !== "dashboard") {
            setPage("dashboard");
          } else if (!canGoBack) {
            CapacitorApp.exitApp();
          }
        })
      )
      .then((handle) => {
        if (cancelled) handle.remove();
        else listener = handle;
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      listener?.remove();
    };
  }, [page, selectedRepair, showMobileMore]);

  const openHistory = () => {
    setSelectedRepair(null);
    setPage("history");
    fetchHistory();
  };

  const openDashboard = () => {
    setSelectedRepair(null);
    setPage("dashboard");
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusClass = (status) => {
    switch ((status || "").toLowerCase()) {
      case "completed":
        return "rm2-status completed";

      case "in progress":
        return "rm2-status progress";

      default:
        return "rm2-status diagnosed";
    }
  };

  const renderRepairCard = (repair) => (
    <article key={repair.id} className="rm2-repair-card">
      <div className="rm2-repair-main">
        <div>
          <h3 className="rm2-repair-title">
            <Smartphone size={17} aria-hidden="true" />
            {repair.device}
          </h3>

          <p className="rm2-repair-problem">{repair.problem}</p>

          <p className="rm2-repair-meta">
            <Calendar size={15} aria-hidden="true" />
            {formatDate(repair.created_at)}
          </p>
        </div>

        <span className={getStatusClass(repair.status)}>
          {repair.status || "Diagnosed"}
        </span>
      </div>

      <div className="rm2-repair-foot">
        <p className="rm2-repair-meta">Repair ID: #{repair.id}</p>

        <div className="rm2-repair-actions">
          <button
            onClick={() => setSelectedRepair(repair)}
            className="rm2-btn rm2-btn-secondary"
          >
            <Eye size={17} aria-hidden="true" />
            View Diagnosis
          </button>

          <button
            onClick={async () => {
  const confirmed = window.confirm(
    "Are you sure you want to permanently delete this diagnosis?"
  );

  if (!confirmed) return;

  try {
    const response = await authFetch(
      `${API_URL}/history/${repair.id}`,
      {
        method: "DELETE",
      }
    );

    const responseText = await response.text();

    let data = {};
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      throw new Error(
        `Server returned an unexpected response: ${responseText.slice(0, 200)}`
      );
    }

    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }

    setRepairs((current) =>
      current.filter(
        (item) => String(item.id) !== String(repair.id)
      )
    );

    setSelectedRepair((current) =>
      current && String(current.id) === String(repair.id)
        ? null
        : current
    );

    window.alert("Diagnosis deleted successfully! ✅");
  } catch (err) {
    console.error("Delete diagnosis error:", err);
    window.alert(`Delete failed: ${err.message}`);
  }
}}
            className="rm2-btn rm2-btn-danger"
            title="Delete diagnosis"
            aria-label={`Delete diagnosis for ${repair.device}`}
          >
            <Trash2 size={17} aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>
    </article>
  );

  const legalPath =
    typeof window !== "undefined"
      ? window.location.pathname.replace(/\/+$/, "") || "/"
      : "/";
  const legalPage =
    legalPath === "/privacy" ? (
      <PrivacyPolicyPage />
    ) : legalPath === "/terms" ? (
      <TermsPage />
    ) : legalPath === "/delete-account" ? (
      <DeleteAccountPage />
    ) : null;
  if (legalPage) return legalPage;

  if (!user) {
    return <Login language={language} onLogin={setUser} />;
  }

  const openHealth = () => {
    setPage("health");
    fetchDevices();
  };

  const navItems = [
    {
      id: "dashboard",
      label: translate("dashboard"),
      Icon: Home,
      onClick: openDashboard,
    },
    {
      id: "devices",
      label: translate("myDevices"),
      Icon: Smartphone,
      onClick: openDevices,
    },
    {
      id: "history",
      label: translate("repairHistory"),
      Icon: History,
      onClick: openHistory,
    },
    {
      id: "health",
      label: translate("machineHealth"),
      Icon: Activity,
      onClick: openHealth,
    },
    {
      id: "stores",
      label: "Stores Near Me",
      Icon: Store,
      onClick: () => setPage("stores"),
    },
    {
      id: "settings",
      label: "Settings",
      Icon: SettingsIcon,
      onClick: () => setPage("settings"),
    },
  ];

  const bottomNavItems = [
    { id: "dashboard", label: "Home", Icon: Home, onClick: openDashboard },
    { id: "devices", label: "Devices", Icon: Smartphone, onClick: openDevices },
    { id: "history", label: "History", Icon: History, onClick: openHistory },
    { id: "health", label: "Health", Icon: Activity, onClick: openHealth },
  ];

  const statCards = [
    {
      variant: "indigo",
      label: translate("savedDiagnoses"),
      value: repairs.length,
      Icon: Wrench,
      chipVariant: "blue",
      chipLabel: translate("aiPowered"),
      foot: translate("diagnosisRecords"),
    },
    {
      variant: "amber",
      label: translate("activeRepairs"),
      value: repairs.filter(
        (repair) => repair.status?.toLowerCase() === "in progress"
      ).length,
      Icon: Activity,
      chipVariant: "amber",
      chipLabel: translate("inProgress"),
      foot: translate("repairsTracked"),
    },
    {
      variant: "emerald",
      label: translate("completedRepairs"),
      value: repairs.filter(
        (repair) => repair.status?.toLowerCase() === "completed"
      ).length,
      Icon: CheckCircle2,
      chipVariant: "green",
      chipLabel: translate("completed"),
      foot: translate("repairsFinished"),
    },
  ];

  const renderAvatar = () =>
    user.picture ? (
      <img
        src={user.picture}
        alt=""
        referrerPolicy="no-referrer"
        className="rm2-avatar"
      />
    ) : (
      <div className="rm2-avatar" aria-hidden="true">
        {(user.name || user.email || "?").charAt(0).toUpperCase()}
      </div>
    );

  return (
    <div className="rm2-shell">
      {!isOnline && (
        <div className="rm2-offline-banner" role="alert">
          <WifiOff size={16} aria-hidden="true" />
          You are offline. Some features need a connection.
        </div>
      )}
      {/* Desktop Sidebar */}
      <aside className="rm2-sidebar">
        <div className="rm2-brand">
          <span className="rm2-brand-mark" aria-hidden="true">
            <Wrench size={18} />
          </span>
          <div>
            <h1 className="rm2-brand-name">{translate("appName")}</h1>
            <p className="rm2-brand-sub">{translate("deviceCareHub")}</p>
          </div>
        </div>

        <nav className="rm2-nav" aria-label={translate("appName")}>
          {navItems.map(({ id, label, Icon, onClick }) => (
            <button
              key={id}
              onClick={onClick}
              className={`rm2-nav-btn${page === id ? " is-active" : ""}`}
              aria-current={page === id ? "page" : undefined}
            >
              <span className="rm2-nav-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="rm2-side-foot">
          <div className="rm2-user-card">
            {renderAvatar()}
            <div className="rm2-user-meta">
              <p className="rm2-user-name">{user.name || user.email}</p>
              <p className="rm2-user-email">{user.email}</p>
            </div>
          </div>

          <button onClick={handleLogout} className="rm2-signout">
            <LogOut size={16} aria-hidden="true" />
            {translate("signOut")}
          </button>

          <div className="rm2-login-legal">
            <a href="/privacy">Privacy</a>
            <span aria-hidden="true">·</span>
            <a href="/terms">Terms</a>
            <span aria-hidden="true">·</span>
            <a href="/delete-account">Delete account</a>
          </div>

          <div className="rm2-lang">
            <label htmlFor="repairmate-language" className="rm2-lang-label">
              {translate("language")}
            </label>
            <select
              id="repairmate-language"
              value={language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="rm2-select"
            >
              <option value="en">🇬🇧 English</option>
              <option value="hi">🇮🇳 हिन्दी</option>
              <option value="kn">🟡 ಕನ್ನಡ</option>
            </select>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="rm2-main-wrap">
        {/* Mobile top bar */}
        <header className="rm2-topbar">
          <div className="rm2-topbar-brand">
            <span className="rm2-brand-mark" aria-hidden="true">
              <Wrench size={18} />
            </span>
            <span className="rm2-brand-name">{translate("appName")}</span>
          </div>

          <div className="rm2-topbar-actions">
            <button
              onClick={() => setPage("report")}
              className="rm2-icon-btn"
              aria-label={translate("reportIssueButton")}
              title={translate("reportIssueButton")}
            >
              <Plus size={17} aria-hidden="true" />
            </button>
            {renderAvatar()}
          </div>
        </header>

        <main className="rm2-main">

        {/* Premium Dashboard */}
        {page === "dashboard" && (
          <div className="rm2-page rm2-stagger" key={page}>
            <section className="rm2-hero">
              <span className="rm2-hero-orb" aria-hidden="true" />
              <span className="rm2-hero-orb" aria-hidden="true" />

              <div className="rm2-hero-copy">
                <span className="rm2-chip violet">
                  <Sparkles size={14} aria-hidden="true" />
                  {translate("deviceCareHub")}
                </span>

                <h2 className="rm2-hero-title">
                  {translate("welcome")}
                  <span aria-hidden="true"> 👋</span>
                </h2>

                <p className="rm2-hero-sub">
                  {translate("dashboardSubtitle")}
                </p>

                <div className="rm2-hero-actions">
                  <button
                    onClick={() => setPage("report")}
                    className="rm2-btn rm2-btn-primary"
                  >
                    <Plus size={17} aria-hidden="true" />
                    {translate("reportIssueButton")}
                  </button>

                  <button
                    onClick={openHistory}
                    className="rm2-btn rm2-btn-secondary"
                  >
                    <History size={18} aria-hidden="true" />
                    {translate("repairHistory")}
                  </button>
                </div>
              </div>
            </section>

            {/* Dashboard Statistics */}
            <div className="rm2-stat-grid">
              {statCards.map(
                ({ variant, label, value, Icon, chipVariant, chipLabel, foot }) => (
                  <article key={label} className={`rm2-stat ${variant}`}>
                    <div className="rm2-stat-top">
                      <div>
                        <p className="rm2-stat-label">{label}</p>
                        <h3 className="rm2-stat-num">{value}</h3>
                      </div>

                      <span className="rm2-stat-icon" aria-hidden="true">
                        <Icon size={19} />
                      </span>
                    </div>

                    <div className="rm2-stat-foot">
                      <span className={`rm2-chip ${chipVariant}`}>
                        {chipLabel}
                      </span>
                      <span>{foot}</span>
                    </div>
                  </article>
                )
              )}
            </div>

            {/* Recent Repairs */}
            <section className="rm2-panel">
              <div className="rm2-panel-head">
                <div>
                  <h3 className="rm2-panel-title">
                    {translate("recentRepairs")}
                  </h3>
                  <p className="rm2-panel-sub">
                    {translate("recentRepairsSubtitle")}
                  </p>
                </div>

                <button
                  onClick={openHistory}
                  className="rm2-btn rm2-btn-ghost"
                >
                  {translate("viewAll")}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>

              {loading && (
                <div className="rm2-empty">
                  <span className="rm2-empty-icon" aria-hidden="true">
                    <RefreshCw size={19} />
                  </span>
                  <p>{translate("loadingRepairs")}</p>
                </div>
              )}

              {!loading && error && (
                <div className="rm2-alert-error" role="alert">
                  <AlertCircle size={20} aria-hidden="true" />
                  <div>
                    <p>
                      <strong>{translate("unableLoadRepairs")}</strong>
                    </p>
                    <p>{error}</p>
                    <button
                      onClick={fetchHistory}
                      className="rm2-btn rm2-btn-ghost"
                    >
                      {translate("tryAgain")}
                    </button>
                  </div>
                </div>
              )}

              {!loading && !error && repairs.length === 0 && (
                <div className="rm2-empty">
                  <span className="rm2-empty-icon" aria-hidden="true">
                    <Wrench size={20} />
                  </span>

                  <h4>{translate("workspaceReady")}</h4>

                  <p>
                    Start by reporting a device problem. RepairMate will
                    generate an AI-assisted diagnosis that you can save
                    and revisit later.
                  </p>

                  <button
                    onClick={() => setPage("report")}
                    className="rm2-btn rm2-btn-primary"
                  >
                    <Plus size={17} aria-hidden="true" />
                    Diagnose your first issue
                  </button>
                </div>
              )}

              {!loading && !error && repairs.length > 0 && (
                <div className="rm2-repair-list">
                  {repairs.slice(0, 3).map(renderRepairCard)}
                </div>
              )}
            </section>

            {/* Quick Actions */}
            <section>
              <p className="rm2-eyebrow">{translate("quickAccess")}</p>
              <h3 className="rm2-panel-title">{translate("manageDevices")}</h3>
              <p className="rm2-sub">
                {translate("manageDevicesDescription")}
              </p>

              <div className="rm2-quick-grid">
                <button onClick={openDevices} className="rm2-quick-tile">
                  <span className="rm2-quick-icon" aria-hidden="true">
                    <Smartphone size={20} />
                  </span>
                  <span>{translate("myDevices")}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>

                <button onClick={openHistory} className="rm2-quick-tile">
                  <span className="rm2-quick-icon" aria-hidden="true">
                    <History size={20} />
                  </span>
                  <span>Repair History</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Repair History */}
        {page === "history" && (
          <div className="rm2-page rm2-stagger" key={page}>
            <button onClick={openDashboard} className="rm2-back">
              <ArrowLeft size={18} aria-hidden="true" />
              Back to Dashboard
            </button>

            {selectedRepair ? (
              <section className="rm2-panel">
                <button
                  onClick={() => setSelectedRepair(null)}
                  className="rm2-back"
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                  Back to Repair History
                </button>

                <p className="rm2-eyebrow">Repair #{selectedRepair.id}</p>

                <h2 className="rm2-hero-title">{selectedRepair.device}</h2>

                <p className="rm2-sub">{selectedRepair.problem}</p>

                <div className="rm2-repair-meta">
                  <span className={getStatusClass(selectedRepair.status)}>
                    {selectedRepair.status || "Diagnosed"}
                  </span>

                  <span className="rm2-chip blue">
                    <Calendar size={14} aria-hidden="true" />
                    {formatDate(selectedRepair.created_at)}
                  </span>
                </div>

                <h3 className="rm2-panel-title">AI Diagnosis</h3>

                <div className="rm2-markdown">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {selectedRepair.diagnosis || "No diagnosis available."}
                  </ReactMarkdown>
                </div>

                <AiDisclosure compact />
                <AiReportButton
                  context={`history:${selectedRepair.id}`}
                  output={selectedRepair.diagnosis || ""}
                />
              </section>
            ) : (
              <>
                <div className="rm2-page-head">
                  <div>
                    <p className="rm2-eyebrow">
                      {translate("repairHistory")}
                    </p>
                    <h2>Repair History</h2>
                    <p className="rm2-sub">
                      View your previously generated AI diagnoses.
                    </p>
                  </div>

                  <div className="rm2-head-actions">
                    <button
                      onClick={fetchHistory}
                      disabled={loading}
                      className="rm2-btn rm2-btn-secondary"
                    >
                      <RefreshCw size={18} aria-hidden="true" />
                      Refresh
                    </button>
                  </div>
                </div>

                {loading && (
                  <div className="rm2-empty">
                    <span className="rm2-empty-icon" aria-hidden="true">
                      <RefreshCw size={19} />
                    </span>
                    <p>Loading repair history...</p>
                  </div>
                )}

                {!loading && error && (
                  <div className="rm2-alert-error" role="alert">
                    <AlertCircle size={18} aria-hidden="true" />
                    <div>
                      <p>{error}</p>
                      <button
                        onClick={fetchHistory}
                        className="rm2-btn rm2-btn-secondary"
                      >
                        Try again
                      </button>
                    </div>
                  </div>
                )}

                {!loading && !error && repairs.length === 0 && (
                  <div className="rm2-empty">
                    <span className="rm2-empty-icon" aria-hidden="true">
                      <History size={20} />
                    </span>

                    <h3>No repair history yet</h3>

                    <p>
                      Your AI diagnoses will appear here after you report a
                      device problem.
                    </p>

                    <button
                      onClick={() => setPage("report")}
                      className="rm2-btn rm2-btn-primary"
                    >
                      <Plus size={17} aria-hidden="true" />
                      Report an Issue
                    </button>
                  </div>
                )}

                {!loading && !error && repairs.length > 0 && (
                  <>
                    <p className="rm2-count-line">
                      {repairs.length} saved{" "}
                      {repairs.length === 1 ? "diagnosis" : "diagnoses"}
                    </p>

                    <div className="rm2-repair-list">
                      {repairs.map(renderRepairCard)}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* Report Issue */}
        {page === "report" && (
          <div className="rm2-page rm2-stagger" key={page}>
            <ReportIssue language={language} onBack={openDashboard} />
          </div>
        )}

        {/* My Devices */}
        {page === "devices" && (
          <div className="rm2-page rm2-stagger" key={page}>
            <button onClick={openDashboard} className="rm2-back">
              <ArrowLeft size={18} aria-hidden="true" />
              Back to Dashboard
            </button>

            <div className="rm2-page-head">
              <div>
                <p className="rm2-eyebrow">{translate("deviceCareHub")}</p>
                <h2>{translate("myDevices")}</h2>
                <p className="rm2-sub">
                  Register and manage all your electronic devices.
                </p>
              </div>

              <div className="rm2-head-actions">
                <button
                  onClick={() => {
                    setShowAddDevice((current) => !current);
                    setDevicesError("");
                    setDeviceMessage("");
                  }}
                  className="rm2-btn rm2-btn-primary"
                >
                  {showAddDevice ? (
                    <X size={18} aria-hidden="true" />
                  ) : (
                    <Plus size={18} aria-hidden="true" />
                  )}
                  {showAddDevice ? "Cancel" : "Add Device"}
                </button>
              </div>
            </div>

            {deviceMessage && (
              <div className="rm2-alert-success" role="status">
                <CheckCircle2 size={18} aria-hidden="true" />
                <p>{deviceMessage}</p>
              </div>
            )}

            {devicesError && (
              <div className="rm2-alert-error" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <p>{devicesError}</p>
              </div>
            )}

            {/* Add Device Form */}
            {showAddDevice && (
              <form onSubmit={handleAddDevice} className="rm2-form-card">
                <h3 className="rm2-panel-title">
                  {translate("registerNewDevice")}
                </h3>

                <div className="rm2-grid-2">
                  <div className="rm2-field">
                    <label
                      htmlFor="device-category"
                      className="rm2-label"
                    >
                      {translate("deviceCategoryLabel")}
                    </label>

                    <select
                      id="device-category"
                      value={deviceForm.category}
                      onChange={(event) =>
                        handleDeviceCategoryChange(event.target.value)
                      }
                      className="rm2-select"
                    >
                      {Object.keys(deviceCategories).map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rm2-field">
                    <label htmlFor="device-brand" className="rm2-label">
                      Brand
                    </label>

                    <select
                      id="device-brand"
                      value={deviceForm.brand}
                      onChange={(event) =>
                        setDeviceForm((current) => ({
                          ...current,
                          brand: event.target.value,
                        }))
                      }
                      className="rm2-select"
                    >
                      {(deviceCategories[deviceForm.category] || []).map(
                        (brand) => (
                          <option key={brand} value={brand}>
                            {brand}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="rm2-field">
                    <label htmlFor="device-model" className="rm2-label">
                      {translate("deviceModel")}
                    </label>

                    <input
                      id="device-model"
                      type="text"
                      value={deviceForm.model}
                      onChange={(event) =>
                        setDeviceForm((current) => ({
                          ...current,
                          model: event.target.value,
                        }))
                      }
                      placeholder="e.g. iPhone 15, MacBook Air M4"
                      maxLength={150}
                      required
                      className="rm2-input"
                    />
                  </div>

                  <div className="rm2-field">
                    <label htmlFor="device-nickname" className="rm2-label">
                      {translate("nicknameOptional")}
                    </label>

                    <input
                      id="device-nickname"
                      type="text"
                      value={deviceForm.nickname}
                      onChange={(event) =>
                        setDeviceForm((current) => ({
                          ...current,
                          nickname: event.target.value,
                        }))
                      }
                      placeholder="e.g. My personal laptop"
                      maxLength={100}
                      className="rm2-input"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingDevice}
                  className="rm2-btn rm2-btn-primary"
                >
                  <Plus size={18} aria-hidden="true" />
                  {savingDevice ? "Saving Device..." : "Register Device"}
                </button>
              </form>
            )}

            {/* Device List */}
            {devicesLoading ? (
              <div className="rm2-empty">
                <span className="rm2-empty-icon" aria-hidden="true">
                  <RefreshCw size={19} />
                </span>
                <p>{translate("loadingDevices")}</p>
              </div>
            ) : devices.length === 0 ? (
              <div className="rm2-empty">
                <span className="rm2-empty-icon" aria-hidden="true">
                  <Smartphone size={20} />
                </span>

                <h3>{translate("noDevicesTitle")}</h3>

                <p>
                  Add your smartphone, laptop, tablet, or another electronic
                  device to start building your personal device collection.
                </p>

                <button
                  onClick={() => setShowAddDevice(true)}
                  className="rm2-btn rm2-btn-primary"
                >
                  <Plus size={17} aria-hidden="true" />
                  {translate("addFirstDevice")}
                </button>
              </div>
            ) : (
              <>
                <div className="rm2-count-line">
                  <span>
                    {devices.length} registered{" "}
                    {devices.length === 1 ? "device" : "devices"}
                  </span>

                  <button
                    onClick={fetchDevices}
                    className="rm2-btn rm2-btn-ghost"
                  >
                    <RefreshCw size={16} aria-hidden="true" />
                    Refresh
                  </button>
                </div>

                <div className="rm2-device-grid">
                  {devices.map((device) => {
                    const DeviceIcon = getDeviceIcon(device.category);

                    return (
                      <article key={device.id} className="rm2-device-card">
                        <div className="rm2-device-top">
                          <span
                            className="rm2-device-icon"
                            aria-hidden="true"
                          >
                            <DeviceIcon size={19} />
                          </span>

                          <button
                            onClick={() => handleDeleteDevice(device.id)}
                            title="Remove device"
                            aria-label={`Remove ${device.model}`}
                            className="rm2-icon-btn"
                          >
                            <Trash2 size={17} aria-hidden="true" />
                          </button>
                        </div>

                        <span className="rm2-device-cat">
                          {device.category}
                        </span>

                        <h3 className="rm2-device-name">
                          {device.nickname || device.model}
                        </h3>

                        <p className="rm2-device-meta">
                          {device.brand} · {device.model}
                        </p>

                        <p className="rm2-device-meta">
                          Registered {formatDate(device.created_at)}
                        </p>

                        <button
                          onClick={() => setPage("report")}
                          className="rm2-btn rm2-btn-secondary rm2-btn-block"
                        >
                          <Wrench size={17} aria-hidden="true" />
                          Report an Issue
                        </button>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Machine Health Monitoring */}
        {page === "health" && (
          <div className="rm2-page rm2-stagger" key={page}>
            <MachineHealth
              devices={devices}
              onBack={openDashboard}
              language={language}
            />
          </div>
        )}

        {/* Stores Near Me */}
        {page === "stores" && (
          <div className="rm2-page rm2-stagger" key={page}>
            <button onClick={openDashboard} className="rm2-back">
              <ArrowLeft size={18} aria-hidden="true" />
              Back to Dashboard
            </button>

            <StoresNearMe apiUrl={API_URL} />
          </div>
        )}

        {page === "settings" && (
          <div className="rm2-page" key={page}>
            <button onClick={openDashboard} className="rm2-back">
              <ArrowLeft size={18} aria-hidden="true" />
              Back to Dashboard
            </button>
            <Settings
              user={user}
              language={language}
              onChangeLanguage={changeLanguage}
              onAccountDeleted={() => {
                resetUserData();
                setUser(null);
              }}
            />
          </div>
        )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="rm2-bottomnav" aria-label={translate("appName")}>
        {bottomNavItems.map(({ id, label, Icon, onClick }) => (
          <button
            key={id}
            onClick={onClick}
            className={`rm2-bottom-btn${page === id ? " is-active" : ""}`}
            aria-current={page === id ? "page" : undefined}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}

        <button
          onClick={() => setShowMobileMore(!showMobileMore)}
          className={`rm2-bottom-btn${
            showMobileMore || page === "stores" || page === "settings" ? " is-active" : ""
          }`}
          aria-expanded={showMobileMore}
        >
          <MoreHorizontal size={20} aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      {showMobileMore && (
        <div className="rm2-more-sheet">
          <button
            onClick={() => {
              setPage("stores");
              setShowMobileMore(false);
            }}
            className="rm2-more-btn"
          >
            <Store size={18} aria-hidden="true" />
            Stores Near Me
          </button>

          <div className="rm2-lang">
            <label
              htmlFor="repairmate-language-mobile"
              className="rm2-lang-label"
            >
              {translate("language")}
            </label>
            <select
              id="repairmate-language-mobile"
              value={language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="rm2-select"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="kn">ಕನ್ನಡ</option>
            </select>
          </div>

          <button
            onClick={() => {
              setPage("settings");
              setShowMobileMore(false);
            }}
            className="rm2-more-btn"
          >
            <SettingsIcon size={18} aria-hidden="true" />
            Settings
          </button>

          <div className="rm2-login-legal">
            <a href="/privacy">Privacy</a>
            <span aria-hidden="true">·</span>
            <a href="/terms">Terms</a>
            <span aria-hidden="true">·</span>
            <a href="/delete-account">Delete account</a>
          </div>

          <button
            onClick={() => {
              setShowMobileMore(false);
              handleLogout();
            }}
            className="rm2-more-btn danger"
          >
            <LogOut size={18} aria-hidden="true" />
            {translate("signOut")}
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
