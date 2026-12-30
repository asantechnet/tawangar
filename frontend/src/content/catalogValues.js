const degrees = { bachelor: ["Bachelor's", "لیسانس", "لېسانس", "Lisans", "Bachelor"], master: ["Master's", "ماستری", "ماسټري", "Yüksek lisans", "Master"], doctorate: ["Doctorate", "دوکتورا", "دوکتورا", "Doktora", "Promotion"] };
const funding = { full: ["Fully funded", "تمویل کامل", "بشپړ تمویل", "Tam burs", "Voll finanziert"], partial: ["Partially funded", "تمویل قسمی", "جزوي تمویل", "Kısmi burs", "Teilfinanziert"], tuition: ["Tuition support", "کمک فیس تحصیلی", "د تحصیلي فیس مرسته", "Öğrenim desteği", "Studiengebühren"] };
const langs = ["en", "fa", "ps", "tr", "de"];
export function catalogValue(field, value, locale) {
  if (!value) return "—";
  if (field === "deadline") {
    const parts = valueToCalendarParts(value, locale, "date");
    return parts ? formatCalendarValue(parts, locale, "date") : value;
  }
  if (field === "country" && value.length === 2) return new Intl.DisplayNames([locale], { type: "region" }).of(value.toUpperCase()) || value;
  return ({ degree: degrees, funding })[field]?.[value]?.[Math.max(0, langs.indexOf(locale))] || value;
}
import { formatCalendarValue, valueToCalendarParts } from "../components/ui/dateUtils";

