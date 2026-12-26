import { useLanguage } from "./useLanguage";

export default function LanguageSwitcher({ id = "repairmate-language-switcher" }) {
  const { language, changeLanguage, t } = useLanguage();
  return (
    <div className="rm2-lang">
      <label htmlFor={id} className="rm2-lang-label">
        {t("language")}
      </label>
      <select
        id={id}
        value={language}
        onChange={(event) => changeLanguage(event.target.value)}
        className="rm2-select"
      >
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
        <option value="kn">ಕನ್ನಡ</option>
      </select>
    </div>
  );
}
