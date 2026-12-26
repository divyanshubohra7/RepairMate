import { ArrowLeft, Mail, ShieldCheck, Trash2, Wrench } from "lucide-react";
import { SUPPORT_EMAIL, getToken } from "../api";
import { useLanguage } from "../i18n/useLanguage";
import LanguageSwitcher from "../i18n/LanguageSwitcher";
import { formatDate } from "../i18n/translations";

const LAST_UPDATED = "2026-12-26";

function SupportContact() {
  const { t } = useLanguage();
  if (SUPPORT_EMAIL) {
    return <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
  }
  return <span>{t("supportEmailOnListing")}</span>;
}

function LegalShell({ eyebrow, title, intro, children }) {
  const { language, t } = useLanguage();
  return (
    <main className="rm2-legal">
      <header className="rm2-legal-head">
        <a href="/" className="rm2-brand rm2-legal-brand">
          <span className="rm2-brand-mark" aria-hidden="true">
            <Wrench size={18} />
          </span>
          <span>
            <span className="rm2-brand-name">RepairMate</span>
            <span className="rm2-brand-sub">{t("tagline")}</span>
          </span>
        </a>
        <LanguageSwitcher id="repairmate-language-legal" />
        <a href="/" className="rm2-back">
          <ArrowLeft size={17} aria-hidden="true" />
          {t("backToRepairMate")}
        </a>
      </header>

      <article className="rm2-legal-card">
        <p className="rm2-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="rm2-legal-updated">
          {t("lastUpdated", {
            date: formatDate(language, LAST_UPDATED, { dateStyle: "long" }),
          })}
        </p>
        {intro && <p className="rm2-legal-intro">{intro}</p>}
        <div className="rm2-legal-body">{children}</div>
      </article>

      <footer className="rm2-legal-foot">
        <a href="/privacy">{t("privacyPolicy")}</a>
        <span aria-hidden="true">·</span>
        <a href="/terms">{t("termsOfService")}</a>
        <span aria-hidden="true">·</span>
        <a href="/delete-account">{t("legalDeleteTitle")}</a>
      </footer>
    </main>
  );
}

export function PrivacyPolicyPage() {
  const { t } = useLanguage();
  return (
    <LegalShell
      eyebrow={t("legalPrivacyEyebrow")}
      title={t("privacyPolicy")}
      intro={t("legalPrivacyIntro")}
    >
      <h2>{t("legalWhatCollect")}</h2>
      <ul>
        <li>
          <strong>{t("legalCollectAccountTitle")}</strong>{" "}
          {t("legalCollectAccount")}
        </li>
        <li>
          <strong>{t("legalCollectDevicesTitle")}</strong>{" "}
          {t("legalCollectDevices")}
        </li>
        <li>
          <strong>{t("legalCollectMediaTitle")}</strong>{" "}
          {t("legalCollectMedia")}
        </li>
        <li>
          <strong>{t("legalCollectLocationTitle")}</strong>{" "}
          {t("legalCollectLocation")}
        </li>
        <li>
          <strong>{t("legalCollectFeedbackTitle")}</strong>{" "}
          {t("legalCollectFeedback")}
        </li>
        <li>
          <strong>{t("legalCollectTechnicalTitle")}</strong>{" "}
          {t("legalCollectTechnical")}
        </li>
      </ul>

      <h2>{t("legalHowUse")}</h2>
      <ul>
        <li>{t("legalUse1")}</li>
        <li>{t("legalUse2")}</li>
        <li>{t("legalUse3")}</li>
        <li>{t("legalUse4")}</li>
        <li>{t("legalUseFeedback")}</li>
        <li>{t("legalUse5")}</li>
      </ul>
      <p>{t("legalNoSell")}</p>

      <h2>{t("legalWhoProcesses")}</h2>
      <ul>
        <li>
          <strong>Groq</strong> — {t("legalProcGroq")}
        </li>
        <li>
          <strong>Google</strong> — {t("legalProcGoogle")}
        </li>
        <li>
          <strong>{t("legalProcHostingTitle")}</strong> —{" "}
          {t("legalProcHosting")}
        </li>
        <li>
          <strong>OpenStreetMap</strong> — {t("legalProcOsm")}
        </li>
      </ul>
      <p>{t("legalProcNote")}</p>

      <h2>{t("legalRetentionTitle")}</h2>
      <p>
        {t("legalRetention1")}{" "}
        <a href="/delete-account">{t("legalDeletionPageLink")}</a>{" "}
        {t("legalRetention2")}
      </p>

      <h2>{t("legalSecurityTitle")}</h2>
      <p>{t("legalSecurity")}</p>

      <h2>{t("legalChildrenTitle")}</h2>
      <p>{t("legalChildren")}</p>

      <h2>{t("legalRightsTitle")}</h2>
      <p>
        {t("legalRights1")} <SupportContact />. {t("legalRights2")}
      </p>
    </LegalShell>
  );
}

export function TermsPage() {
  const { t } = useLanguage();
  return (
    <LegalShell
      eyebrow={t("legalTermsEyebrow")}
      title={t("termsOfService")}
      intro={t("legalTermsIntro")}
    >
      <h2>{t("legalServiceTitle")}</h2>
      <p>{t("legalService")}</p>

      <h2>{t("legalAiSafetyTitle")}</h2>
      <ul>
        <li>{t("legalAi1")}</li>
        <li>{t("legalAi2")}</li>
        <li>{t("legalAi3")}</li>
        <li>{t("legalAi4")}</li>
        <li>{t("legalAi5")}</li>
      </ul>

      <h2>{t("legalAccountContentTitle")}</h2>
      <ul>
        <li>{t("legalAcc1")}</li>
        <li>{t("legalAcc2")}</li>
        <li>{t("legalAcc3")}</li>
        <li>{t("legalAcc4")}</li>
      </ul>

      <h2>{t("legalStoresTitle")}</h2>
      <p>{t("legalStores")}</p>

      <h2>{t("legalAvailabilityTitle")}</h2>
      <p>{t("legalAvailability")}</p>

      <h2>{t("legalEndingTitle")}</h2>
      <p>
        {t("legalEnding1")}{" "}
        <a href="/delete-account">{t("legalDeletionPageLink")}</a>{" "}
        {t("legalEnding2")}
      </p>

      <h2>{t("legalContactTitle")}</h2>
      <p>
        {t("legalContact")} <SupportContact />.
      </p>
    </LegalShell>
  );
}

export function DeleteAccountPage() {
  const { t } = useLanguage();
  const signedIn = Boolean(getToken());
  return (
    <LegalShell
      eyebrow={t("account")}
      title={t("legalDeleteTitle")}
      intro={t("legalDeleteIntro")}
    >
      <div className="rm2-alert-warning" role="note">
        <Trash2 size={18} aria-hidden="true" />
        <p>{t("legalDeleteWarning")}</p>
      </div>

      <h2>{t("legalDeleteInsideTitle")}</h2>
      <ol>
        <li>{t("legalDeleteStep1")}</li>
        <li>
          {t("legalDeleteStep2a")} <strong>{t("settings")}</strong>.
        </li>
        <li>
          {t("legalDeleteStep3a")} <strong>{t("deleteAccount")}</strong>{" "}
          {t("legalDeleteStep3b")}
        </li>
        <li>{t("legalDeleteStep4")}</li>
      </ol>
      <p>
        <a href="/" className="rm2-btn rm2-btn-primary">
          {signedIn ? t("legalOpenSettings") : t("legalSignIn")}
        </a>
      </p>

      <h2>{t("legalDeleteWithoutTitle")}</h2>
      <p>
        {t("legalDeleteWithout1")} <SupportContact />{" "}
        {t("legalDeleteWithout2")}{" "}
        {SUPPORT_EMAIL ? (
          <a
            className="rm2-btn rm2-btn-secondary"
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
              "Delete my RepairMate account"
            )}`}
          >
            <Mail size={16} aria-hidden="true" />
            {t("legalEmailDeletionRequest")}
          </a>
        ) : null}
      </p>

      <p className="rm2-hint">
        <ShieldCheck size={15} aria-hidden="true" /> {t("legalDeleteNote")}
      </p>
    </LegalShell>
  );
}
