// ISO country codes, grouped geographically for the study destinations filter.
const codes = {
  africa: "DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU YT MA MZ NA NE NG RE RW SH ST SN SC SL SO ZA SS SD TZ TG TN UG EH ZM ZW",
  asia: "AF AM AZ BH BD BT BN KH CN GE HK IN ID IR IQ IL JP JO KZ KW KG LA LB MO MY MV MN MM NP KP OM PK PS PH QA SA SG KR LK SY TW TJ TH TL TM AE UZ VN YE IO",
  europe: "AL AD AT BY BE BA BG HR CY CZ DK EE FI FR DE GR VA HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH TR UA GB GI GG IM JE AX FO SJ",
  northAmerica: "AI AG AW BS BB BZ BM BQ VG CA KY CR CU CW DM DO SV GL GD GP GT HT HN JM MQ MX MS NI PA PR BL KN LC MF PM VC SX TT TC US VI",
  southAmerica: "AR BO BR CL CO EC FK GF GY PY PE SR UY VE GS",
  oceania: "AS AU CX CC CK FJ PF GU KI MH FM NR NC NZ NU NF MP PW PG PN WS SB TK TO TV VU WF UM",
  antarctica: "AQ BV TF HM",
};

export const continentCountries = Object.fromEntries(Object.entries(codes).map(([key, value]) => [key, new Set(value.split(" "))]));
export const continentLabels = {
  en: { africa: "Africa", asia: "Asia", europe: "Europe", northAmerica: "North America", southAmerica: "South America", oceania: "Oceania", antarctica: "Antarctica" },
  fa: { africa: "آفریقا", asia: "آسیا", europe: "اروپا", northAmerica: "امریکای شمالی", southAmerica: "امریکای جنوبی", oceania: "اقیانوسیه", antarctica: "جنوبگان" },
  ps: { africa: "افریقا", asia: "اسیا", europe: "اروپا", northAmerica: "شمالي امریکا", southAmerica: "سویلي امریکا", oceania: "اوقیانوسیه", antarctica: "انټارکټیکا" },
  tr: { africa: "Afrika", asia: "Asya", europe: "Avrupa", northAmerica: "Kuzey Amerika", southAmerica: "Güney Amerika", oceania: "Okyanusya", antarctica: "Antarktika" },
  de: { africa: "Afrika", asia: "Asien", europe: "Europa", northAmerica: "Nordamerika", southAmerica: "Südamerika", oceania: "Ozeanien", antarctica: "Antarktika" },
};
