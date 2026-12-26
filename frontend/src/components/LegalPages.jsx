import { ArrowLeft, Mail, ShieldCheck, Trash2, Wrench } from "lucide-react";
import { SUPPORT_EMAIL, getToken } from "../api";

const LAST_UPDATED = "26 December 2026";

function SupportContact() {
  if (SUPPORT_EMAIL) {
    return (
      <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
    );
  }
  return (
    <span>
      the support email address shown on our Google Play store listing
    </span>
  );
}

function LegalShell({ eyebrow, title, intro, children }) {
  return (
    <main className="rm2-legal">
      <header className="rm2-legal-head">
        <a href="/" className="rm2-brand rm2-legal-brand">
          <span className="rm2-brand-mark" aria-hidden="true">
            <Wrench size={18} />
          </span>
          <span>
            <span className="rm2-brand-name">RepairMate</span>
            <span className="rm2-brand-sub">Smart device repair assistant</span>
          </span>
        </a>
        <a href="/" className="rm2-back">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to RepairMate
        </a>
      </header>

      <article className="rm2-legal-card">
        <p className="rm2-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="rm2-legal-updated">Last updated: {LAST_UPDATED}</p>
        {intro && <p className="rm2-legal-intro">{intro}</p>}
        <div className="rm2-legal-body">{children}</div>
      </article>

      <footer className="rm2-legal-foot">
        <a href="/privacy">Privacy Policy</a>
        <span aria-hidden="true">·</span>
        <a href="/terms">Terms of Service</a>
        <span aria-hidden="true">·</span>
        <a href="/delete-account">Delete your account</a>
      </footer>
    </main>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalShell
      eyebrow="Privacy"
      title="Privacy Policy"
      intro="This policy explains what RepairMate collects, why, who processes it for us, and how you can delete it. RepairMate is an AI-assisted device repair companion operated by its developers in India."
    >
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account information:</strong> your name or username, email
          address, and profile picture if you sign in with Google. Passwords
          are stored only as bcrypt hashes, never in plain text.
        </li>
        <li>
          <strong>Your devices and repair history:</strong> device category,
          brand, model and nickname, the problems you describe, AI diagnoses
          you save, and Machine Health observations and checkpoint records.
        </li>
        <li>
          <strong>Photos, videos and problem text you submit for AI
          analysis:</strong> these are sent to our AI provider (Groq) to
          generate a diagnosis, spare-part identification or health
          observation. Uploaded media is processed for that request and is
          not retained as a stored file after analysis; the written AI
          result is saved to your history or health record until you delete
          it.
        </li>
        <li>
          <strong>Approximate location (optional):</strong> only when you tap
          “Use my approximate location” in Stores Near Me. Coordinates are
          rounded before being sent to our server, used to sort nearby
          repair stores, and are not stored in your account. We never
          collect background location.
        </li>
        <li>
          <strong>Technical data:</strong> our hosting providers process
          standard server logs (such as IP address and request time) for
          security and reliability.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To create and secure your account and keep you signed in.</li>
        <li>To generate AI repair guidance and save your history and health records.</li>
        <li>To show repair stores near an approximate location you choose to share.</li>
        <li>To review AI content reports you submit and improve safety.</li>
        <li>To prevent abuse, rate-limit sign-in attempts, and keep the service running.</li>
      </ul>
      <p>We do not sell your personal data and we do not show ads.</p>

      <h2>Who processes data for us</h2>
      <ul>
        <li><strong>Groq</strong> — AI model provider that receives the problem text and uploaded photos/video frames you submit for analysis.</li>
        <li><strong>Google</strong> — Sign in with Google authentication on the website.</li>
        <li><strong>Hosting and database providers</strong> — run our frontend, backend and MySQL database.</li>
        <li><strong>OpenStreetMap</strong> — map tiles in Stores Near Me; tile requests include your IP address and the map area viewed.</li>
      </ul>
      <p>
        These providers process data on our behalf to provide the service.
        Only submit photos, videos and text you are comfortable sharing for
        AI analysis, and avoid including faces, documents, addresses or
        other sensitive details in uploads.
      </p>

      <h2>Retention and deletion</h2>
      <p>
        Account data, devices, repair history and health records are kept
        until you delete them or delete your account. You can delete
        individual diagnoses, devices and health records inside the app,
        and delete your whole account from Settings or via our{" "}
        <a href="/delete-account">account deletion page</a>. Account
        deletion removes your account, devices, repair history, health
        records and AI reports from our database. Backups and server logs
        held by our providers may persist for a limited period before
        automatic expiry.
      </p>

      <h2>Security</h2>
      <p>
        Data is encrypted in transit using HTTPS. Passwords are hashed with
        bcrypt, sign-in attempts are rate-limited, and access to your
        records requires your authenticated session.
      </p>

      <h2>Children</h2>
      <p>
        RepairMate is not directed at children and is intended for users
        aged 18 or older, or younger users only with a parent or guardian's
        involvement. Do not create an account if you are under 13.
      </p>

      <h2>Your rights and contact</h2>
      <p>
        You can access and delete your data inside the app at any time. For
        privacy questions or requests, contact us at <SupportContact />.
        We may update this policy as the service changes; the date above
        shows the latest version.
      </p>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell
      eyebrow="Terms"
      title="Terms of Service"
      intro="By creating a RepairMate account or using the app or website, you agree to these terms."
    >
      <h2>The service</h2>
      <p>
        RepairMate provides AI-generated repair guidance, spare-part
        identification help, machine-health observations and nearby store
        listings. It is an informational assistant, not a repair service
        and not a substitute for a qualified technician.
      </p>

      <h2>AI guidance and safety</h2>
      <ul>
        <li>AI results can be wrong or incomplete. Always verify before acting, buying parts, or paying for a repair.</li>
        <li>Cost figures are rough estimates for India, not quotations or guarantees.</li>
        <li>Never open a device connected to electricity, and do not handle exposed wiring, capacitors, refrigerants, gas lines or other hazardous components based on AI guidance.</li>
        <li>For smoke, sparks, burning smells, gas leaks, electric shocks or water near electricity: stop, disconnect power only if it is safe to do so, and contact a qualified professional or emergency services.</li>
        <li>You are responsible for deciding whether a repair is safe for you to attempt.</li>
      </ul>

      <h2>Your account and content</h2>
      <ul>
        <li>Keep your password confidential and use accurate account information.</li>
        <li>Only upload photos, videos and text you have the right to share. Do not upload illegal, abusive or infringing content, or other people's personal data.</li>
        <li>You give us permission to process your uploads and text, including through our AI provider, to provide the service.</li>
        <li>We may suspend accounts that abuse the service, attempt to break security, or violate these terms.</li>
      </ul>

      <h2>Stores and third parties</h2>
      <p>
        Store listings, map data and external links are provided for
        convenience and may be incomplete or out of date. We do not
        guarantee any store's quality, pricing or availability, and your
        dealings with a store are between you and that store.
      </p>

      <h2>Availability and liability</h2>
      <p>
        RepairMate is provided “as is” without warranties. Features may
        change or be unavailable during maintenance or provider outages. To
        the maximum extent permitted by law, we are not liable for damage
        or loss arising from repairs attempted based on AI guidance, spare
        parts purchased, or third-party services. Nothing in these terms
        limits liability that cannot be limited by law.
      </p>

      <h2>Ending use</h2>
      <p>
        You may stop using RepairMate and delete your account at any time
        from Settings or our <a href="/delete-account">account deletion
        page</a>. We may update these terms; continued use after an update
        means you accept the updated terms.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms: <SupportContact />.
      </p>
    </LegalShell>
  );
}

export function DeleteAccountPage() {
  const signedIn = Boolean(getToken());
  return (
    <LegalShell
      eyebrow="Account"
      title="Delete your RepairMate account"
      intro="Deleting your account permanently removes your RepairMate account and associated data. This cannot be undone."
    >
      <div className="rm2-alert-warning" role="note">
        <Trash2 size={18} aria-hidden="true" />
        <p>
          Deletion removes your account, registered devices, repair
          history, Machine Health records and AI reports from our database.
          Provider backups and server logs may persist for a limited period
          before automatic expiry.
        </p>
      </div>

      <h2>Delete inside the app or website</h2>
      <ol>
        <li>Sign in to RepairMate.</li>
        <li>Open <strong>Settings</strong>.</li>
        <li>Choose <strong>Delete account</strong> in the danger zone.</li>
        <li>Confirm with your password (password accounts) and type DELETE.</li>
      </ol>
      <p>
        <a href="/" className="rm2-btn rm2-btn-primary">
          {signedIn ? "Open RepairMate Settings" : "Sign in to RepairMate"}
        </a>
      </p>

      <h2>Request deletion without signing in</h2>
      <p>
        If you cannot sign in, email <SupportContact /> from the email
        address on your account with the subject “Delete my RepairMate
        account”. We will verify account ownership before deleting, to
        protect your data from impersonation.{" "}
        {SUPPORT_EMAIL ? (
          <a
            className="rm2-btn rm2-btn-secondary"
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
              "Delete my RepairMate account"
            )}`}
          >
            <Mail size={16} aria-hidden="true" />
            Email a deletion request
          </a>
        ) : null}
      </p>

      <p className="rm2-hint">
        <ShieldCheck size={15} aria-hidden="true" /> Deleting individual
        diagnoses, devices or health records inside the app does not delete
        your account; use the account deletion flow above for full removal.
      </p>
    </LegalShell>
  );
}

