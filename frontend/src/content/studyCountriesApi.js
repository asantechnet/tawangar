import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const listPublicCountries = (signal) => httpClient.get("/public/study-countries", { signal }).then((response) => response.data.data);
export const listStudyCountries = (params, signal) => httpClient.get("/study-countries", { params, signal }).then((response) => response.data);
export const getStudyCountry = (id, signal) => httpClient.get(`/study-countries/${id}`, { signal }).then((response) => response.data.data);
export async function saveStudyCountry(id, values) { await ensureCsrfCookie(); return (id ? httpClient.put(`/study-countries/${id}`, values) : httpClient.post("/study-countries", values)).then((response) => response.data.data); }
export async function deleteStudyCountry(id) { await ensureCsrfCookie(); await httpClient.delete(`/study-countries/${id}`); }
