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
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_URL = `${API_BASE}/api`;

const CHECKPOINTS = [1, 7, 14, 28];

export default function MachineHealth({ devices, onBack }) {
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

  const formatDate = (value) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Date unavailable"
      : date.toLocaleString();
  };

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
        throw new Error(data.error || "Unable to load health records.");
      }

      setRecords(Array.isArray(data.records) ? data.records : []);
    } catch (err) {
      console.error("Fetch health records failed:", err);
      setError(err.message || "Unable to load health records.");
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
      setError("Please register a device before monitoring its health.");
      return;
    }

    if (!media) {
      setError("Please select an image or video to upload.");
      return;
    }

    if (media.size > 25 * 1024 * 1024) {
      setError("The maximum upload size is 25 MB.");
      return;
    }

    const formData = new FormData();

    formData.append("media", media);
    formData.append("device_id", deviceId);
    formData.append("checkpoint_day", checkpointDay);
    formData.append("problem", problem.trim());

    setUploading(true);

    try {
      const response = await authFetch(`${API_URL}/health-records`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Health analysis failed.");
      }

      setSuccess(
        `Day ${checkpointDay} health record saved successfully!`
      );

      setMedia(null);
      setProblem("");

      const fileInput = document.getElementById("health-media-input");

      if (fileInput) {
        fileInput.value = "";
      }

      await fetchRecords();
    } catch (err) {
      console.error("Upload health record failed:", err);
      setError(err.message || "Could not upload health record.");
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
        `${API_URL}/health-records/${deviceId}/compare`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Comparison failed.");
      }

      if (data.comparison) {
        setComparison(data.comparison);
      } else {
        setComparisonMessage(
          data.message ||
            "Upload records from at least two checkpoints to compare observations."
        );
      }
    } catch (err) {
      console.error("Compare health records failed:", err);
      setError(err.message || "Unable to compare health records.");
    } finally {
      setComparing(false);
    }
  };

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Delete the Day ${record.checkpoint_day} health record? This cannot be undone.`
    );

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
        throw new Error(data.error || "Could not delete health record.");
      }

      setRecords((current) =>
        current.filter((item) => item.id !== record.id)
      );

      setSuccess("Health record deleted successfully.");
      setComparison("");
      setComparisonMessage("");
    } catch (err) {
      console.error("Delete health record failed:", err);
      setError(err.message || "Unable to delete health record.");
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
        Back to Dashboard
      </button>

      {/* Page heading */}
      <section className="rm2-health-hero">
        <span className="rm2-chip rm2-chip-blue blue">
          <Activity size={13} />
          Device health tracking
        </span>
        <h2>Machine Health Monitoring</h2>
        <p className="rm2-sub">
          Track visible changes in your devices over time with AI-assisted
          observations and a monitoring timeline.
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
                  Day {day}
                  {completed ? <CheckCircle2 size={18} /> : <Clock size={18} />}
                </span>
                <p>{completed ? "Record available" : "Awaiting record"}</p>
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
            aria-label="Dismiss error"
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
            <p className="rm2-eyebrow">New health record</p>
            <h3 className="rm2-panel-title">Inspect your device</h3>
            <p className="rm2-panel-sub">
              Upload a clear photo or short video. Use similar angles and
              lighting at each checkpoint for more meaningful observations.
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
              <strong>No registered devices found</strong>
              <p>
                Add a device under My Devices before creating a health
                record.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpload}>
            <div className="rm2-grid-2">
              <div className="rm2-field">
                <label htmlFor="health-device" className="rm2-label">
                  Select device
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
                    {selectedDevice.category} · {selectedDevice.model}
                  </p>
                )}
              </div>

              <div className="rm2-field">
                <label htmlFor="health-checkpoint" className="rm2-label">
                  Monitoring checkpoint
                </label>
                <select
                  id="health-checkpoint"
                  value={checkpointDay}
                  onChange={(event) => setCheckpointDay(event.target.value)}
                  className="rm2-select"
                >
                  {CHECKPOINTS.map((day) => (
                    <option key={day} value={day}>
                      Day {day}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rm2-field">
              <label htmlFor="health-media-input" className="rm2-label">
                Upload image or video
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
                <strong>{media ? media.name : "Choose a photo or video"}</strong>
                <span className="rm2-hint">
                  JPG, PNG, WEBP, GIF, MP4, WEBM or MOV · Maximum 25 MB
                </span>
                <span className="rm2-btn rm2-btn-primary">
                  <Upload size={16} />
                  Browse files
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
                  Remove selected file
                </button>
              )}
            </div>

            <div className="rm2-field">
              <label htmlFor="health-observations" className="rm2-label">
                Your observations <span>(optional)</span>
              </label>
              <textarea
                id="health-observations"
                value={problem}
                onChange={(event) => setProblem(event.target.value)}
                rows={3}
                maxLength={1500}
                placeholder="Example: The outer casing has a new scratch near the charging port."
                className="rm2-textarea"
              />
              <p className="rm2-hint">{problem.length}/1500</p>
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
                  Analyzing device...
                </>
              ) : (
                <>
                  <Activity size={18} />
                  Analyze &amp; Save Record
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
            <p className="rm2-eyebrow">Monitoring history</p>
            <h3 className="rm2-panel-title">Health Timeline</h3>
            <p className="rm2-panel-sub">
              Saved observations for the selected device.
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
              Refresh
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
              Compare records
            </button>
          </div>
        </div>

        {loadingRecords ? (
          <div className="rm2-loading" role="status">
            <RefreshCw size={19} className="rm2-spin" />
            <p>Loading health timeline...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="rm2-empty">
            <span className="rm2-empty-icon">
              <Activity size={22} />
            </span>
            <h4>No health records yet</h4>
            <p className="rm2-sub">
              Upload your first image or video to begin tracking visible
              changes in this device.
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
                    <h4>Day {record.checkpoint_day} · Health Report</h4>
                    <p className="rm2-hint">
                      <Calendar size={13} /> {formatDate(record.created_at)}
                    </p>
                  </div>
                  <span className="rm2-chip rm2-chip-blue blue">
                    {record.media_type} analysis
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
                    Delete
                  </button>
                </div>
                <div className="rm2-markdown">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      table: ({ children }) => (
                        <div className="rm2-table-wrap">
                          <table>{children}</table>
                        </div>
                      ),
                    }}
                  >
                    {record.observations || "No observations available."}
                  </ReactMarkdown>
                </div>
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
                <h4 className="rm2-panel-title">Health Comparison</h4>
                <p className="rm2-panel-sub">
                  AI-assisted comparison of saved observations
                </p>
              </div>
            </div>

            {comparison ? (
              <div className="rm2-markdown">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    table: ({ children }) => (
                      <div className="rm2-table-wrap">
                        <table>{children}</table>
                      </div>
                    ),
                  }}
                >
                  {comparison}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="rm2-sub">{comparisonMessage}</p>
            )}

            <p className="rm2-hint">
              These results summarize written AI observations. They do not
              establish a definitive mechanical diagnosis or prove physical
              deterioration. Visual analysis cannot assess audio or hidden
              internal components.
            </p>
            {comparison && (
              <AiReportButton context="machine-health:comparison" output={comparison} />
            )}
          </div>
        )}
      </section>

      <p className="rm2-hint">
        Safety note: AI observations are informational, not a substitute for
        qualified inspection. Stop using a device if you notice smoke,
        sparks, burning smells, or electrical shocks.
      </p>
    </div>
  );
}
