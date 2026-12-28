import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const listPublicCountries = (signal, all = false, limit) => httpClient.get("/public/study-countries", { signal, params: all ? { all: 1 } : limit ? { limit } : undefined }).then((response) => response.data.data);
export const getPublicStudyCountry = (code, signal) => httpClient.get(`/public/study-countries/${encodeURIComponent(code)}`, { signal }).then((response) => response.data.data);
export const getCountryDetails = (code, signal) => httpClient.get(`/public/study-countries/${encodeURIComponent(code)}/details`, { signal }).then((response) => response.data.data);
export const listStudyCountries = (params, signal) => httpClient.get("/study-countries", { params, signal }).then((response) => response.data);
export const getStudyCountry = (id, signal) => httpClient.get(`/study-countries/${id}`, { signal }).then((response) => response.data.data);
export async function saveStudyCountry(id, values) { await ensureCsrfCookie(); return (id ? httpClient.put(`/study-countries/${id}`, values) : httpClient.post("/study-countries", values)).then((response) => response.data.data); }
export async function deleteStudyCountry(id) { await ensureCsrfCookie(); await httpClient.delete(`/study-countries/${id}`); }
