import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Inbox,
  LoaderCircle,
  Lock,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { API_BASE, authFetch } from "../api";
import { useLanguage } from "../i18n/useLanguage";
import { localiseApiError, localiseCaughtError } from "../i18n/errors";
import { formatDate, formatNumber } from "../i18n/translations";

const STATUS_FILTERS = [
  ["", "adminAll"],
  ["new", "adminStatusNew"],
  ["reviewed", "adminStatusReviewed"],
  ["resolved", "adminStatusResolved"],
];
const CATEGORY_KEYS = {
  bug: "feedbackCatBug",
  feature: "feedbackCatFeature",
  ai_quality: "feedbackCatAi",
  other: "feedbackCatOther",
};
const STATUS_KEYS = {
  new: "adminStatusNew",
  reviewed: "adminStatusReviewed",
  resolved: "adminStatusResolved",
};
const PLATFORM_KEYS = {
  web: "adminPlatformWeb",
  android: "adminPlatformAndroid",
  ios: "adminPlatformIos",
  other: "adminPlatformOther",
};
const LANGUAGE_NAMES = { en: "English", hi: "हिन्दी", kn: "ಕನ್ನಡ" };

export default function AdminFeedback() {
  const { language, t } = useLanguage();
  const [access, setAccess] = useState("loading"); // loading | denied | admin
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const meResponse = await authFetch(`${API_BASE}/api/admin/me`);
      const me = await meResponse.json().catch(() => ({}));
      if (!meResponse.ok) {
        throw new Error(localiseApiError(language, me, "errFeedbackLoad"));
      }
      if (!me.isAdmin) {
        setAccess("denied");
        return;
      }
      setAccess("admin");
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (statusFilter) params.set("status", statusFilter);
      if (categoryFilter) params.set("category", categoryFilter);
      if (debouncedSearch) params.set("search", debouncedSearch);
      const [listResponse, statsResponse] = await Promise.all([
        authFetch(`${API_BASE}/api/admin/feedback?${params}`),
        authFetch(`${API_BASE}/api/admin/feedback/stats`),
      ]);
      const list = await listResponse.json().catch(() => ({}));
      const statsData = await statsResponse.json().catch(() => ({}));
      // Apply whichever half succeeded so one failing request does
      // not blank the whole inbox; still surface the error.
      if (statsResponse.ok) {
        setStats(statsData);
      }
      if (listResponse.ok) {
        setItems(Array.isArray(list.feedback) ? list.feedback : []);
        setTotalPages(list.totalPages || 1);
      }
      if (!listResponse.ok) {
        throw new Error(localiseApiError(language, list, "errFeedbackLoad"));
      }
      if (!statsResponse.ok) {
        throw new Error(localiseApiError(language, statsData, "errFeedbackLoad"));
      }
    } catch (err) {
      setError(localiseCaughtError(language, err, "errFeedbackLoad"));
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, debouncedSearch, language, page, statusFilter]);

  useEffect(() => {
    // Data fetching on mount / filter change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function updateStatus(item, status) {
    setBusyId(item.id);
    setError("");
    setNotice("");
    try {
      const response = await authFetch(`${API_BASE}/api/admin/feedback/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errFeedbackUpdate"));
      }
      setNotice(t("adminUpdated"));
      await load();
    } catch (err) {
      setError(localiseCaughtError(language, err, "errFeedbackUpdate"));
    } finally {
      setBusyId(null);
    }
  }

  async function deleteItem(item) {
    if (!window.confirm(t("adminDeleteConfirm"))) return;
    setBusyId(item.id);
    setError("");
    setNotice("");
    try {
      const response = await authFetch(`${API_BASE}/api/admin/feedback/${item.id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errFeedbackDelete"));
      }
      setNotice(t("adminDeleted"));
      await load();
    } catch (err) {
      setError(localiseCaughtError(language, err, "errFeedbackDelete"));
    } finally {
      setBusyId(null);
    }
  }

  if (access === "loading") {
    return (
      <div className="rm2-admin">
        <p className="rm2-panel-sub">
          <LoaderCircle size={16} className="rm2-spin" aria-hidden="true" />{" "}
          {t("adminLoading")}
        </p>
      </div>
    );
  }

  if (access === "denied") {
    return (
      <div className="rm2-admin">
        <section className="rm2-panel">
          <h3 className="rm2-panel-title">
            <Lock size={18} aria-hidden="true" /> {t("adminAccessDenied")}
          </h3>
          <p className="rm2-panel-sub">{t("adminAccessDeniedSub")}</p>
        </section>
      </div>
    );
  }

  const statCards = [
    [t("adminTotal"), stats?.total ?? 0],
    [t("adminNew"), stats?.new ?? 0],
    [
      t("adminAvgRating"),
      stats?.averageRating == null
        ? "—"
        : formatNumber(language, stats.averageRating, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          }),
    ],
    [t("adminResolved"), stats?.resolved ?? 0],
  ];

  return (
    <div className="rm2-admin">
      <div className="rm2-page-head">
        <div>
          <p className="rm2-eyebrow">{t("admin")}</p>
          <h2>{t("adminTitle")}</h2>
          <p className="rm2-sub">{t("adminSub")}</p>
        </div>
        <button type="button" className="rm2-btn rm2-btn-secondary" onClick={load} disabled={loading}>
          <RefreshCw size={16} aria-hidden="true" />
          {t("refresh")}
        </button>
      </div>

      <div className="rm2-admin-stats">
        {statCards.map(([label, value]) => (
          <article key={label} className="rm2-admin-stat">
            <small>{label}</small>
            <strong>
              {typeof value === "number" ? formatNumber(language, value) : value}
            </strong>
          </article>
        ))}
      </div>

      <section className="rm2-panel rm2-admin-tools">
        <label className="rm2-admin-search">
          <Search size={17} aria-hidden="true" />
          <input
            className="rm2-input"
            type="search"
            value={search}
            placeholder={t("adminSearchPlaceholder")}
            aria-label={t("adminSearchPlaceholder")}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <div className="rm2-admin-filters" role="group" aria-label={t("status")}>
          {STATUS_FILTERS.map(([value, key]) => (
            <button
              key={value || "all"}
              type="button"
              className={`rm2-feedback-cat${statusFilter === value ? " is-active" : ""}`}
              aria-pressed={statusFilter === value}
              onClick={() => {
                setStatusFilter(value);
                setPage(1);
              }}
            >
              {t(key)}
            </button>
          ))}
        </div>
        <div className="rm2-admin-filters" role="group" aria-label={t("feedbackCategory")}>
          <button
            type="button"
            className={`rm2-feedback-cat${categoryFilter === "" ? " is-active" : ""}`}
            aria-pressed={categoryFilter === ""}
            onClick={() => {
              setCategoryFilter("");
              setPage(1);
            }}
          >
            {t("adminAll")}
          </button>
          {Object.entries(CATEGORY_KEYS).map(([value, key]) => (
            <button
              key={value}
              type="button"
              className={`rm2-feedback-cat${categoryFilter === value ? " is-active" : ""}`}
              aria-pressed={categoryFilter === value}
              onClick={() => {
                setCategoryFilter(value);
                setPage(1);
              }}
            >
              {t(key)}
            </button>
          ))}
        </div>
      </section>

      {notice && (
        <p className="rm2-alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          {notice}
        </p>
      )}
      {error && (
        <p className="rm2-alert-error" role="alert">
          {error}{" "}
          <button type="button" className="rm2-btn rm2-btn-ghost" onClick={load}>
            {t("adminRetry")}
          </button>
        </p>
      )}

      {loading && items.length === 0 ? (
        <p className="rm2-panel-sub">
          <LoaderCircle size={16} className="rm2-spin" aria-hidden="true" />{" "}
          {t("adminLoading")}
        </p>
      ) : items.length === 0 ? (
        <section className="rm2-panel rm2-empty">
          <Inbox size={30} aria-hidden="true" />
          <h3>{t("adminNoFeedback")}</h3>
          <p>{t("adminNoFeedbackSub")}</p>
        </section>
      ) : (
        <div className="rm2-admin-list">
          {items.map((item) => (
            <article key={item.id} className="rm2-feedback-card">
              <div className="rm2-feedback-card-head">
                <div className="rm2-feedback-user">
                  <strong>{item.user_name || item.user_email}</strong>
                  <small>{item.user_email}</small>
                  <small>{formatDate(language, item.created_at)}</small>
                </div>
                <div className="rm2-feedback-badges">
                  <span className="rm2-chip">{t(CATEGORY_KEYS[item.category] || "feedbackCatOther")}</span>
                  <span className="rm2-chip amber">{t(STATUS_KEYS[item.status] || "adminStatusNew")}</span>
                  <span
                    className="rm2-feedback-stars"
                    aria-label={t("feedbackRatingValue", {
                      rating: formatNumber(language, item.rating),
                    })}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        size={15}
                        className={value <= item.rating ? "" : "is-off"}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </div>
              </div>
              <p className="rm2-feedback-message">{item.message}</p>
              <div className="rm2-feedback-foot">
                <div className="rm2-feedback-context">
                  <span>{LANGUAGE_NAMES[item.language] || item.language}</span>
                  <span>·</span>
                  <span>{t(PLATFORM_KEYS[item.platform] || "adminPlatformOther")}</span>
                  {item.app_version && (
                    <>
                      <span>·</span>
                      <span>v{item.app_version}</span>
                    </>
                  )}
                  <span>·</span>
                  <span>{item.contact_ok ? t("adminContactOk") : t("adminNoContact")}</span>
                </div>
                <div className="rm2-feedback-actions">
                  {item.status === "new" && (
                    <button
                      type="button"
                      className="rm2-btn rm2-btn-secondary"
                      disabled={busyId === item.id}
                      onClick={() => updateStatus(item, "reviewed")}
                    >
                      {t("adminMarkReviewed")}
                    </button>
                  )}
                  {item.status !== "resolved" ? (
                    <button
                      type="button"
                      className="rm2-btn rm2-btn-primary"
                      disabled={busyId === item.id}
                      onClick={() => updateStatus(item, "resolved")}
                    >
                      <CheckCircle2 size={15} aria-hidden="true" />
                      {t("adminMarkResolved")}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="rm2-btn rm2-btn-secondary"
                      disabled={busyId === item.id}
                      onClick={() => updateStatus(item, "new")}
                    >
                      {t("adminReopen")}
                    </button>
                  )}
                  <button
                    type="button"
                    className="rm2-btn rm2-btn-danger"
                    disabled={busyId === item.id}
                    onClick={() => deleteItem(item)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    {t("adminDeleteFeedback")}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="rm2-admin-pager">
          <button
            type="button"
            className="rm2-btn rm2-btn-secondary"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            {t("adminPrevious")}
          </button>
          <span>
            {t("adminPageOf", {
              page: formatNumber(language, page),
              pages: formatNumber(language, totalPages),
            })}
          </span>
          <button
            type="button"
            className="rm2-btn rm2-btn-secondary"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            {t("adminNext")}
          </button>
        </div>
      )}
    </div>
  );
}
