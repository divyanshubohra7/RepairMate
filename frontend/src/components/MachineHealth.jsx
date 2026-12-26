import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FileImage,
  RefreshCw,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";

import { API_BASE, authFetch } from "../api";
import { AiDisclosure, AiReportButton } from "./AiSafety";
import AiResult from "./AiResult";
import { useLanguage } from "../i18n/useLanguage";
import { categoryLabel, formatDate, formatNumber } from "../i18n/translations";
import { localiseApiError, localiseCaughtError } from "../i18n/errors";

const API_URL = `${API_BASE}/api`;

const CHECKPOINTS = [1, 7, 14, 28];

export default function MachineHealth({ devices, onBack }) {
  const { language, t } = useLanguage();
  const [deviceId, setDeviceId] = useState("");
  const [checkpointDay, setCheckpointDay] = useState("1");
  const [problem, setProblem] = useState("");
  const [media, setMedia] = useState(null);

  const [records, setRecords] = useState([]);
  const [comparison, setComparison] = useState("");
  const [comparisonMessage, setComparisonMessage] = useState("");

  const [loadingRecords, setLoadingRecords] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!deviceId && devices.length > 0) {
      setDeviceId(String(devices[0].id));
    }
  }, [devices, deviceId]);

  const selectedDevice = devices.find(
    (device) => String(device.id) === String(deviceId)
  );

  const formatRecordDate = (value) => formatDate(language, value);

  const fetchRecords = async () => {
    if (!deviceId) {
      setRecords([]);
      setComparison("");
      setComparisonMessage("");
      return;
    }

    setLoadingRecords(true);
    setError("");
    setComparison("");
    setComparisonMessage("");

    try {
      const response = await authFetch(
        `${API_URL}/health-records/${deviceId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errHealthLoad"));
      }

      setRecords(Array.isArray(data.records) ? data.records : []);
    } catch (err) {
      console.error("Fetch health records failed:", err);
      setError(localiseCaughtError(language, err, "errHealthLoad"));
    } finally {
      setLoadingRecords(false);
    }
  };

  useEffect(() => {
    fetchRecords();
    // Fetch when the selected device changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId]);

  const handleUpload = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setComparison("");
    setComparisonMessage("");

    if (!deviceId) {
      setError(t("healthRegisterFirst"));
      return;
    }

    if (!media) {
      setError(t("healthSelectMedia"));
      return;
    }

    if (media.size > 25 * 1024 * 1024) {
      setError(t("healthMaxSize"));
      return;
    }

    const formData = new FormData();

    formData.append("media", media);
    formData.append("device_id", deviceId);
    formData.append("checkpoint_day", checkpointDay);
    formData.append("problem", problem.trim());
    formData.append("language", language);

    setUploading(true);

    try {
      const response = await authFetch(`${API_URL}/health-records`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errHealthCreate"));
      }

setSuccess(t("healthSavedDay", { day: formatNumber(language, checkpointDay) }));

      setMedia(null);
      setProblem("");

      const fileInput = document.getElementById("health-media-input");

      if (fileInput) {
        fileInput.value = "";
      }

      await fetchRecords();
    } catch (err) {
      console.error("Upload health record failed:", err);
      setError(localiseCaughtError(language, err, "errHealthCreate"));
    } finally {
      setUploading(false);
    }
  };

  const handleCompare = async () => {
    if (!deviceId) return;

    setComparing(true);
    setError("");
    setComparison("");
    setComparisonMessage("");

    try {
      const response = await authFetch(
        `${API_URL}/health-records/${deviceId}/compare?language=${language}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errHealthCompare"));
      }

      if (data.comparison) {
        setComparison(data.comparison);
      } else {
setComparisonMessage(t("healthCompareNeedTwo"));
      }
    } catch (err) {
      console.error("Compare health records failed:", err);
      setError(localiseCaughtError(language, err, "errHealthCompare"));
    } finally {
      setComparing(false);
    }
  };

  const handleDelete = async (record) => {
const confirmed = window.confirm(t("healthDeleteConfirm", { day: formatNumber(language, record.checkpoint_day) }));

    if (!confirmed) return;

    setDeletingId(record.id);
    setError("");
    setSuccess("");

    try {
      const response = await authFetch(
        `${API_URL}/health-records/${record.id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errHealthDelete"));
      }

      setRecords((current) =>
        current.filter((item) => item.id !== record.id)
      );

      setSuccess(t("healthDeleted"));
      setComparison("");
      setComparisonMessage("");
    } catch (err) {
      console.error("Delete health record failed:", err);
      setError(localiseCaughtError(language, err, "errHealthDelete"));
    } finally {
      setDeletingId(null);
    }
  };

  const recordedDays = new Set(
    records.map((record) => Number(record.checkpoint_day))
  );

  return (
    <div className="rm2-stagger">
      <button type="button" onClick={onBack} className="rm2-back">
        <ArrowLeft size={18} />
        {t("backToDashboard")}
      </button>

      {/* Page heading */}
      <section className="rm2-health-hero">
        <span className="rm2-chip rm2-chip-blue blue">
          <Activity size={13} />
          {t("deviceHealthTracking")}
        </span>
        <h2>{t("machineHealthMonitoring")}</h2>
        <p className="rm2-sub">
{t("machineHealthSub")}
        </p>

        <div className="rm2-checkpoints">
          {CHECKPOINTS.map((day) => {
            const completed = recordedDays.has(day);
            return (
              <div
                key={day}
                className={`rm2-checkpoint${completed ? " is-done" : ""}`}
              >
                <span>
                  {t("dayLabel", { day: formatNumber(language, day) })}
                  {completed ? <CheckCircle2 size={18} /> : <Clock size={18} />}
                </span>
                <p>{completed ? t("recordAvailable") : t("awaitingRecord")}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feedback messages */}
      {error && (
        <div className="rm2-alert-error" role="alert">
          <AlertCircle size={18} />
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            className="rm2-icon-btn"
            aria-label={t("dismissError")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="rm2-alert-success" role="status">
          <CheckCircle2 size={18} />
          <p>{success}</p>
        </div>
      )}

      {/* Upload form */}
      <section className="rm2-panel">
        <div className="rm2-panel-head">
          <div>
            <p className="rm2-eyebrow">{t("newHealthRecord")}</p>
            <h3 className="rm2-panel-title">{t("inspectDevice")}</h3>
            <p className="rm2-panel-sub">
{t("inspectDeviceSub")}
            </p>
          </div>
          <div className="rm2-icon-tile rm2-icon-tile-indigo indigo">
            <Activity size={18} />
          </div>
        </div>

        {devices.length === 0 ? (
          <div className="rm2-alert-warning" role="status">
            <AlertCircle size={18} />
            <div>
              <strong>{t("noRegisteredDevices")}</strong>
              <p>
{t("addDeviceBeforeHealth")}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpload}>
            <div className="rm2-grid-2">
              <div className="rm2-field">
                <label htmlFor="health-device" className="rm2-label">
                  {t("selectDevice")}
                </label>
                <select
                  id="health-device"
                  value={deviceId}
                  onChange={(event) => {
                    setDeviceId(event.target.value);
                    setComparison("");
                    setComparisonMessage("");
                  }}
                  className="rm2-select"
                >
                  {devices.map((device) => (
                    <option key={device.id} value={device.id}>
                      {device.nickname || device.model} — {device.brand}
                    </option>
                  ))}
                </select>
                {selectedDevice && (
                  <p className="rm2-hint">
                    {categoryLabel(language, selectedDevice.category)} · {selectedDevice.model}
                  </p>
                )}
              </div>

              <div className="rm2-field">
                <label htmlFor="health-checkpoint" className="rm2-label">
                  {t("monitoringCheckpoint")}
                </label>
                <select
                  id="health-checkpoint"
                  value={checkpointDay}
                  onChange={(event) => setCheckpointDay(event.target.value)}
                  className="rm2-select"
                >
                  {CHECKPOINTS.map((day) => (
                    <option key={day} value={day}>
                      {t("dayLabel", { day: formatNumber(language, day) })}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rm2-field">
              <label htmlFor="health-media-input" className="rm2-label">
                {t("uploadImageVideo")}
              </label>
              <label
                htmlFor="health-media-input"
                className={`rm2-dropzone${media ? " has-media" : ""}`}
              >
                <span className="rm2-drop-icon">
                  {media?.type.startsWith("video/") ? (
                    <Video size={19} />
                  ) : (
                    <FileImage size={19} />
                  )}
                </span>
                <strong>{media ? media.name : t("choosePhotoVideo")}</strong>
                <span className="rm2-hint">
                  {t("fileFormatsHint")} · 25 MB
                </span>
                <span className="rm2-btn rm2-btn-primary">
                  <Upload size={16} />
                  {t("browseFiles")}
                </span>
              </label>

              <input
                id="health-media-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                hidden
                onChange={(event) =>
                  setMedia(event.target.files?.[0] || null)
                }
              />

              {media && (
                <button
                  type="button"
                  onClick={() => {
                    setMedia(null);
                    const input = document.getElementById(
                      "health-media-input"
                    );
                    if (input) input.value = "";
                  }}
                  className="rm2-btn rm2-btn-danger"
                >
                  <X size={15} />
                  {t("removeSelectedFile")}
                </button>
              )}
            </div>

            <div className="rm2-field">
              <label htmlFor="health-observations" className="rm2-label">
                {t("yourObservations")} <span>({t("optional")})</span>
              </label>
              <textarea
                id="health-observations"
                value={problem}
                onChange={(event) => setProblem(event.target.value)}
                rows={3}
                maxLength={1500}
                placeholder={t("observationExample")}
                className="rm2-textarea"
              />
              <p className="rm2-hint">{t("charactersCount", { count: formatNumber(language, problem.length), max: formatNumber(language, 1500) })}</p>
            </div>

            <AiDisclosure />

            <button
              type="submit"
              disabled={uploading || !deviceId || !media}
              className="rm2-btn rm2-btn-primary"
            >
              {uploading ? (
                <>
                  <RefreshCw size={18} className="rm2-spin" />
                  {t("analyzingDevice")}
                </>
              ) : (
                <>
                  <Activity size={18} />
                  {t("analyzeSaveRecord")}
                </>
              )}
            </button>
          </form>
        )}
      </section>

      {/* Timeline */}
      <section className="rm2-panel">
        <div className="rm2-panel-head">
          <div>
            <p className="rm2-eyebrow">{t("monitoringHistory")}</p>
            <h3 className="rm2-panel-title">{t("healthTimeline")}</h3>
            <p className="rm2-panel-sub">
              {t("healthTimelineSub")}
            </p>
          </div>
          <div className="rm2-head-actions">
            <button
              type="button"
              onClick={fetchRecords}
              disabled={loadingRecords || !deviceId}
              className="rm2-btn rm2-btn-secondary"
            >
              <RefreshCw
                size={16}
                className={loadingRecords ? "rm2-spin" : undefined}
              />
              {t("refresh")}
            </button>
            <button
              type="button"
              onClick={handleCompare}
              disabled={comparing || records.length < 2}
              className="rm2-btn rm2-btn-dark"
            >
              {comparing ? (
                <RefreshCw size={16} className="rm2-spin" />
              ) : (
                <Activity size={16} />
              )}
              {t("compareRecords")}
            </button>
          </div>
        </div>

        {loadingRecords ? (
          <div className="rm2-loading" role="status">
            <RefreshCw size={19} className="rm2-spin" />
            <p>{t("loadingHealthTimeline")}</p>
          </div>
        ) : records.length === 0 ? (
          <div className="rm2-empty">
            <span className="rm2-empty-icon">
              <Activity size={22} />
            </span>
            <h4>{t("noHealthRecordsTitle")}</h4>
            <p className="rm2-sub">
{t("noHealthRecordsDesc")}
            </p>
          </div>
        ) : (
          <div className="rm2-timeline">
            {records.map((record) => (
              <article key={record.id} className="rm2-timeline-item">
                <span className="rm2-timeline-dot" aria-hidden="true" />
                <div className="rm2-record-head">
                  <div className="rm2-icon-tile rm2-icon-tile-violet violet">
                    {record.media_type === "video" ? (
                      <Video size={20} />
                    ) : (
                      <FileImage size={20} />
                    )}
                  </div>
                  <div>
                    <h4>{t("healthReportDay", { day: formatNumber(language, record.checkpoint_day) })}</h4>
                    <p className="rm2-hint">
                      <Calendar size={13} /> {formatRecordDate(record.created_at)}
                    </p>
                  </div>
                  <span className="rm2-chip rm2-chip-blue blue">
                    {t("mediaAnalysis", { type: record.media_type === "video" ? t("videoWord") : t("imageWord") })}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(record)}
                    disabled={deletingId === record.id}
                    className="rm2-btn rm2-btn-danger"
                  >
                    {deletingId === record.id ? (
                      <RefreshCw size={16} className="rm2-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    {t("delete")}
                  </button>
                </div>
                <AiResult text={record.observations || t("noObservations")} />
                <AiReportButton
                  context={`machine-health:${record.id}`}
                  output={record.observations || ""}
                />
              </article>
            ))}
          </div>
        )}

        {(comparison || comparisonMessage) && (
          <div className="rm2-compare">
            <div className="rm2-panel-head">
              <div className="rm2-icon-tile rm2-icon-tile-violet violet">
                <Activity size={20} />
              </div>
              <div>
                <h4 className="rm2-panel-title">{t("healthComparisonTitle")}</h4>
                <p className="rm2-panel-sub">
                  {t("healthComparisonSub")}
                </p>
              </div>
            </div>

            {comparison ? (
              <AiResult text={comparison} />
            ) : (
              <p className="rm2-sub">{comparisonMessage}</p>
            )}

            <p className="rm2-hint">
{t("comparisonNote")}
            </p>
            {comparison && (
              <AiReportButton context="machine-health:comparison" output={comparison} />
            )}
          </div>
        )}
      </section>

      <p className="rm2-hint">
{t("healthSafetyNote")}
      </p>
    </div>
  );
}
