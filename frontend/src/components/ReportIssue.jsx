import { useRef, useState } from "react";
import { API_BASE, authFetch } from "../api";
import { AiDisclosure, AiReportButton } from "./AiSafety";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Wrench,
  LoaderCircle,
  ArrowLeft,
  Camera,
  ImagePlus,
  Video,
  X,
  Sparkles,
  Search,
  Upload,
  Check,
  AlertCircle,
} from "lucide-react";


const DEVICE_OPTIONS = {
  "Washing Machine": {
    Samsung: ["Front Load", "Top Load", "Other"],
    LG: ["Front Load", "Top Load", "Other"],
    Whirlpool: ["Front Load", "Top Load", "Other"],
    Bosch: ["Front Load", "Other"],
    IFB: ["Front Load", "Top Load", "Other"],
    Other: ["Other"],
  },

  Refrigerator: {
    Samsung: ["Single Door", "Double Door", "Side-by-Side", "Other"],
    LG: ["Single Door", "Double Door", "Side-by-Side", "Other"],
    Whirlpool: ["Single Door", "Double Door", "Other"],
    Haier: ["Single Door", "Double Door", "Other"],
    Other: ["Other"],
  },

  "Air Conditioner": {
    Daikin: ["Split AC", "Window AC", "Other"],
    LG: ["Split AC", "Window AC", "Other"],
    Samsung: ["Split AC", "Other"],
    Voltas: ["Split AC", "Window AC", "Other"],
    Other: ["Other"],
  },

  "Ceiling Fan": {
    Crompton: ["Standard Fan", "BLDC Fan", "Other"],
    Havells: ["Standard Fan", "BLDC Fan", "Other"],
    Orient: ["Standard Fan", "BLDC Fan", "Other"],
    Usha: ["Standard Fan", "BLDC Fan", "Other"],
    Other: ["Other"],
  },

  "Water Pump": {
    Kirloskar: ["Domestic Pump", "Other"],
    Crompton: ["Domestic Pump", "Other"],
    CRI: ["Domestic Pump", "Other"],
    Other: ["Other"],
  },

  "Microwave Oven": {
    LG: ["Solo", "Grill", "Convection", "Other"],
    Samsung: ["Solo", "Grill", "Convection", "Other"],
    IFB: ["Solo", "Grill", "Convection", "Other"],
    Other: ["Other"],
  },

  "Air Cooler": {
    Symphony: ["Desert Cooler", "Personal Cooler", "Other"],
    Bajaj: ["Desert Cooler", "Personal Cooler", "Other"],
    Crompton: ["Desert Cooler", "Personal Cooler", "Other"],
    Other: ["Other"],
  },

  Smartphone: {
    Apple: ["iPhone 17", "iPhone 16", "iPhone 15", "iPhone 14", "Other"],
    Samsung: ["Galaxy S Series", "Galaxy A Series", "Galaxy Z Series", "Other"],
    Google: ["Pixel 10", "Pixel 9", "Pixel 8", "Other"],
    OnePlus: ["OnePlus 13", "OnePlus 12", "Nord Series", "Other"],
    Xiaomi: ["Xiaomi Series", "Redmi Series", "POCO Series", "Other"],
    Motorola: ["Edge Series", "Moto G Series", "Other"],
    Nothing: ["Phone (3)", "Phone (2)", "Phone (1)", "Other"],
    Other: ["Other"],
  },

  Laptop: {
    Apple: ["MacBook Air", "MacBook Pro", "Other"],
    Dell: ["Inspiron", "XPS", "Latitude", "G Series", "Other"],
    HP: ["Pavilion", "Envy", "Spectre", "Victus", "Other"],
    Lenovo: ["ThinkPad", "IdeaPad", "Yoga", "Legion", "Other"],
    ASUS: ["Zenbook", "Vivobook", "ROG", "TUF Gaming", "Other"],
    Acer: ["Aspire", "Swift", "Nitro", "Predator", "Other"],
    MSI: ["Modern", "Prestige", "Katana", "Other"],
    Other: ["Other"],
  },

  Tablet: {
    Apple: ["iPad Pro", "iPad Air", "iPad", "iPad mini", "Other"],
    Samsung: ["Galaxy Tab S Series", "Galaxy Tab A Series", "Other"],
    Lenovo: ["Tab Series", "Other"],
    Xiaomi: ["Pad Series", "Other"],
    Other: ["Other"],
  },

  "Desktop PC": {
    Dell: ["Inspiron Desktop", "OptiPlex", "XPS Desktop", "Other"],
    HP: ["Pavilion Desktop", "Envy Desktop", "Other"],
    Lenovo: ["ThinkCentre", "IdeaCentre", "Other"],
    ASUS: ["ROG Desktop", "Other"],
    Custom: ["Custom-built PC"],
    Other: ["Other"],
  },

  Smartwatch: {
    Apple: ["Apple Watch Series", "Apple Watch SE", "Apple Watch Ultra", "Other"],
    Samsung: ["Galaxy Watch", "Other"],
    Google: ["Pixel Watch", "Other"],
    Garmin: ["Forerunner", "Venu", "Other"],
    Other: ["Other"],
  },

  "Headphones & Earbuds": {
    Apple: ["AirPods", "AirPods Pro", "AirPods Max", "Other"],
    Sony: ["WH Series", "WF Series", "Other"],
    Samsung: ["Galaxy Buds", "Other"],
    Bose: ["QuietComfort", "Other"],
    JBL: ["Tune Series", "Live Series", "Other"],
    Other: ["Other"],
  },

  "Gaming Console": {
    Sony: ["PlayStation 5", "PlayStation 4", "Other"],
    Microsoft: ["Xbox Series X", "Xbox Series S", "Xbox One", "Other"],
    Nintendo: ["Switch", "Switch Lite", "Other"],
    Other: ["Other"],
  },

  Other: {
    Other: ["Other"],
    Samsung: ["Other"],
    LG: ["Other"],
    HP: ["Other"],
    Canon: ["Other"],
    Logitech: ["Other"],
  },
};

function ReportIssue({ onBack }) {
  const [category, setCategory] = useState("Smartphone");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [customModel, setCustomModel] = useState("");
  const [problem, setProblem] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("diagnosis");
  const [media, setMedia] = useState(null);
  const [mediaPreview, setMediaPreview] = useState("");
  const [mediaType, setMediaType] = useState("");
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const brands = Object.keys(DEVICE_OPTIONS[category] || {});
  const models = brand ? DEVICE_OPTIONS[category]?.[brand] || [] : [];

  const selectedModel =
    model === "Other" ? customModel.trim() : model;

  const isVideo = mediaType === "video";

  function clearMedia() {
    if (mediaPreview) {
      URL.revokeObjectURL(mediaPreview);
    }

    setMedia(null);
    setMediaPreview("");
    setMediaType("");

    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  }

  function handleCategoryChange(value) {
    setCategory(value);
    setBrand("");
    setModel("");
    setCustomModel("");
  }

  function handleBrandChange(value) {
    setBrand(value);
    setModel("");
    setCustomModel("");
  }

  function handleMediaChange(file) {
    setError("");
    setDiagnosis("");

    if (!file) return;

    const supportedImageTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    const supportedVideoTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    if (
      !supportedImageTypes.includes(file.type) &&
      !supportedVideoTypes.includes(file.type)
    ) {
      setError("Please choose a JPG, PNG, WEBP, GIF, MP4, WEBM, or MOV file.");
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setError("The file is too large. Please choose a file under 25 MB.");
      return;
    }

    clearMedia();

    const type = file.type.startsWith("video/") ? "video" : "image";

    setMedia(file);
    setMediaType(type);
    setMediaPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setDiagnosis("");

    if (!brand || !selectedModel || !problem.trim()) {
      setError(
        "Please select your device brand and model, and describe the problem."
      );
      return;
    }

    setLoading(true);

    try {
      let response;

      if (media) {
        const formData = new FormData();

        formData.append("media", media);
        formData.append("category", category);
        formData.append("brand", brand);
        formData.append("model", selectedModel);
        formData.append("problem", problem.trim());
        formData.append("mode", mode);

        response = await authFetch(`${API_BASE}/api/diagnose-media`, {
          method: "POST",
          body: formData,
        });
      } else {
        if (mode === "parts") {
          throw new Error(
            "Please upload a photo or video to identify spare parts."
          );
        }

        response = await authFetch(`${API_BASE}/api/diagnose`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            device: `${category} - ${brand} ${selectedModel}`,
            problem: problem.trim(),
          }),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate a response.");
      }

      setDiagnosis(data.diagnosis || "No diagnosis was returned.");
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to RepairMate. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    clearMedia();
    setBrand("");
    setModel("");
    setCustomModel("");
    setProblem("");
    setDiagnosis("");
    setError("");
    setMode("diagnosis");
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (file) {
      handleMediaChange(file);
    }
  }

  const deviceReady = Boolean(brand && selectedModel);
  const activeStep = !deviceReady ? 1 : media || problem.trim() ? 4 : 3;
  const steps = ["Device", "AI Mode", "Media", "Describe"];

  return (
    <div className="rm2-stagger">
      <button type="button" onClick={onBack} className="rm2-back">
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <header className="rm2-panel rm2-report-head">
        <div className="rm2-icon-tile rm2-icon-tile-indigo indigo">
          <Wrench size={18} />
        </div>
        <div>
          <span className="rm2-chip rm2-chip-violet violet">
            <Sparkles size={13} />
            AI-powered diagnosis
          </span>
          <h1 className="rm2-panel-title">RepairMate AI Assistant</h1>
          <p className="rm2-sub">
            Describe the problem or upload a photo/video of your device and
            get safe, step-by-step guidance.
          </p>
        </div>
        <ol className="rm2-stepper" aria-label="Diagnosis progress">
          {steps.map((label, index) => {
            const step = index + 1;
            return (
              <li
                key={label}
                className={`rm2-step${step <= activeStep ? " is-active" : ""}`}
                aria-current={step === activeStep ? "step" : undefined}
              >
                <span className="rm2-step-num">
                  {step < activeStep ? <Check size={15} /> : step}
                </span>
                <span className="rm2-step-label">{label}</span>
              </li>
            );
          })}
        </ol>
      </header>

      <form onSubmit={handleSubmit} className="rm2-form-card">
        {/* DEVICE DETAILS */}
        <section className="rm2-form-section">
          <div className="rm2-section-head">
            <span className="rm2-step-num">1</span>
            <div>
              <h2 className="rm2-panel-title">Device Details</h2>
              <p className="rm2-panel-sub">
                Tell us exactly which device needs attention.
              </p>
            </div>
          </div>

          <div className="rm2-field">
            <label className="rm2-label" htmlFor="report-category">
              Device Category
            </label>
            <select
              id="report-category"
              value={category}
              onChange={(event) => handleCategoryChange(event.target.value)}
              className="rm2-select"
            >
              {Object.keys(DEVICE_OPTIONS).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="rm2-grid-2">
            <div className="rm2-field">
              <label className="rm2-label" htmlFor="report-brand">
                Brand
              </label>
              <select
                id="report-brand"
                value={brand}
                onChange={(event) => handleBrandChange(event.target.value)}
                required
                className="rm2-select"
              >
                <option value="">Select brand</option>
                {brands.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="rm2-field">
              <label className="rm2-label" htmlFor="report-model">
                Model
              </label>
              <select
                id="report-model"
                value={model}
                onChange={(event) => {
                  setModel(event.target.value);
                  setCustomModel("");
                }}
                required
                disabled={!brand}
                className="rm2-select"
              >
                <option value="">
                  {brand ? "Select model" : "Select brand first"}
                </option>
                {models.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {model === "Other" && (
            <div className="rm2-field">
              <label className="rm2-label" htmlFor="report-custom-model">
                Enter Your Model
              </label>
              <input
                id="report-custom-model"
                type="text"
                value={customModel}
                onChange={(event) => setCustomModel(event.target.value)}
                placeholder="Enter device model"
                maxLength={150}
                required
                className="rm2-input"
              />
            </div>
          )}
        </section>

        {/* AI MODE */}
        <section className="rm2-form-section">
          <div className="rm2-section-head">
            <span className="rm2-step-num">2</span>
            <div>
              <h2 className="rm2-panel-title">Choose AI Mode</h2>
              <p className="rm2-panel-sub">
                Diagnose a fault, or identify a spare part from a photo.
              </p>
            </div>
          </div>

          <div className="rm2-mode-grid">
            <button
              type="button"
              onClick={() => {
                setMode("diagnosis");
                setError("");
                setDiagnosis("");
              }}
              aria-pressed={mode === "diagnosis"}
              className={`rm2-mode-card${mode === "diagnosis" ? " is-selected" : ""}`}
            >
              <span className="rm2-mode-icon">
                <Sparkles size={18} />
              </span>
              <span>
                <span className="rm2-mode-title">Diagnose Issue</span>
                <span className="rm2-mode-sub">
                  Understand the fault and explore safe troubleshooting steps.
                </span>
              </span>
              {mode === "diagnosis" && (
                <span className="rm2-mode-check" aria-hidden="true">
                  <Check size={14} />
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("parts");
                setError("");
                setDiagnosis("");
              }}
              aria-pressed={mode === "parts"}
              className={`rm2-mode-card${mode === "parts" ? " is-selected" : ""}`}
            >
              <span className="rm2-mode-icon">
                <Search size={18} />
              </span>
              <span>
                <span className="rm2-mode-title">Identify Spare Parts</span>
                <span className="rm2-mode-sub">
                  Upload a photo to identify a visible component.
                </span>
              </span>
              {mode === "parts" && (
                <span className="rm2-mode-check" aria-hidden="true">
                  <Check size={14} />
                </span>
              )}
            </button>
          </div>
        </section>

        {/* PHOTO AND VIDEO UPLOAD */}
        <section className="rm2-form-section">
          <div className="rm2-section-head">
            <span className="rm2-step-num">3</span>
            <div>
              <h2 className="rm2-panel-title">Add a Photo or Video</h2>
              <p className="rm2-panel-sub">
                Optional for diagnosis, but required for spare-parts
                identification. Maximum file size: 25 MB.
              </p>
            </div>
          </div>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rm2-dropzone${dragging ? " is-dragging" : ""}${mediaPreview ? " has-media" : ""}`}
          >
            {mediaPreview ? (
              <div className="rm2-media-preview">
                {isVideo ? (
                  <video src={mediaPreview} controls playsInline />
                ) : (
                  <img src={mediaPreview} alt="Selected device" />
                )}
                <p className="rm2-hint">{media?.name}</p>
                <button
                  type="button"
                  onClick={clearMedia}
                  className="rm2-btn rm2-btn-danger"
                >
                  <X size={16} />
                  Remove File
                </button>
              </div>
            ) : (
              <>
                <div className="rm2-drop-icon">
                  <ImagePlus size={19} />
                </div>
                <strong>Upload a photo or video</strong>
                <p className="rm2-sub">
                  Drag and drop a file here, or choose an option below.
                </p>
                <div className="rm2-head-actions">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rm2-btn rm2-btn-secondary"
                  >
                    <Upload size={17} />
                    Choose File
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="rm2-btn rm2-btn-primary"
                  >
                    <Camera size={17} />
                    Take Photo
                  </button>
                </div>
                <p className="rm2-hint">
                  <Video size={15} /> Photos: JPG, PNG, WEBP, GIF · Videos:
                  MP4, WEBM, MOV
                </p>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
            hidden
            onChange={(event) => {
              handleMediaChange(event.target.files?.[0]);
              event.target.value = "";
            }}
          />

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(event) => {
              handleMediaChange(event.target.files?.[0]);
              event.target.value = "";
            }}
          />

          <p className="rm2-hint">
            For accurate identification, photograph the damaged area clearly.
            Avoid touching exposed wiring or opening electrical appliances.
            On desktop computers, the camera option depends on your browser
            and connected camera.
          </p>
        </section>

        {/* PROBLEM DESCRIPTION */}
        <section className="rm2-form-section">
          <div className="rm2-section-head">
            <span className="rm2-step-num">4</span>
            <div>
              <h2 className="rm2-panel-title">Describe the Problem</h2>
              <p className="rm2-panel-sub">
                Symptoms, sounds, error codes — detail improves accuracy.
              </p>
            </div>
          </div>

          <div className="rm2-field">
            <label className="rm2-label" htmlFor="report-problem">
              {mode === "parts"
                ? "What part do you want to identify?"
                : "What's happening with your device?"}
            </label>
            <textarea
              id="report-problem"
              value={problem}
              onChange={(event) => setProblem(event.target.value)}
              placeholder={
                mode === "parts"
                  ? "Example: Identify this broken component and explain what replacement information I need."
                  : "Example: My washing machine makes a loud rattling noise during the spin cycle..."
              }
              rows={5}
              maxLength={5000}
              required
              className="rm2-textarea"
            />
            <p className="rm2-hint">{problem.length}/5000 characters</p>
          </div>
        </section>

        <AiDisclosure />

        {error && (
          <div role="alert" className="rm2-alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div className="rm2-submit-bar">
          <button
            type="submit"
            disabled={loading}
            className="rm2-btn rm2-btn-primary"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="rm2-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                {mode === "parts" ? "Identify Spare Part" : "Diagnose Issue"}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={resetForm}
            disabled={loading}
            className="rm2-btn rm2-btn-ghost"
          >
            Clear Form
          </button>
        </div>
      </form>

      {/* AI RESULT */}
      {diagnosis && (
        <section className="rm2-result">
          <div className="rm2-result-head">
            <div className="rm2-icon-tile rm2-icon-tile-emerald emerald">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="rm2-panel-title">
                {mode === "parts" ? "Spare Part Analysis" : "AI Diagnosis"}
              </h2>
              <p className="rm2-panel-sub">
                {category} · {brand} · {selectedModel}
                {media &&
                  ` · ${isVideo ? "Video analysis" : "Image analysis"}`}
              </p>
            </div>
            <span className="rm2-chip rm2-chip-green green">
              <Check size={13} />
              Report ready
            </span>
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
              {diagnosis}
            </ReactMarkdown>
          </div>

          <p className="rm2-hint">
            RepairMate provides AI-generated guidance, not a confirmed
            physical inspection. Visual analysis may not identify hidden
            faults or guarantee spare-part compatibility. Seek qualified
            professional help for electrical or hazardous repairs.
          </p>

          <AiReportButton
            context={mode === "parts" ? "report-issue:parts" : "report-issue:diagnosis"}
            output={diagnosis}
          />
        </section>
      )}
    </div>
  );
}

export default ReportIssue;
