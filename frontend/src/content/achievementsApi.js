import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const listPublicAchievements = (signal, all = false) => httpClient.get("/public/achievements", { signal, params: all ? { all: 1 } : undefined }).then((response) => response.data.data);
export const listPublicAchievementsPage = (page, signal) => httpClient.get("/public/achievements", { signal, params: { page } }).then((response) => response.data);
export const listAchievements = (params, signal) => httpClient.get("/achievements", { params, signal }).then((response) => response.data);
export const getAchievement = (id, signal) => httpClient.get(`/achievements/${id}`, { signal }).then((response) => response.data.data);
export async function saveAchievement(id, values) { await ensureCsrfCookie(); return (id ? httpClient.put(`/achievements/${id}`, values) : httpClient.post("/achievements", values)).then((response) => response.data.data); }
export async function deleteAchievement(id) { await ensureCsrfCookie(); await httpClient.delete(`/achievements/${id}`); }
