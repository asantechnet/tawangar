import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const listPublicTeamMembers = (signal, all = false) => httpClient.get("/public/team-members", { signal, params: all ? { all: 1 } : undefined }).then((response) => response.data.data);
export const listPublicTeamMembersPage = (page, signal) => httpClient.get("/public/team-members", { signal, params: { page } }).then((response) => response.data);
export const listTeamMembers = (params, signal) => httpClient.get("/team-members", { params, signal }).then((response) => response.data);
export const getTeamMember = (id, signal) => httpClient.get(`/team-members/${id}`, { signal }).then((response) => response.data.data);
export async function saveTeamMember(id, values) { await ensureCsrfCookie(); return (id ? httpClient.put(`/team-members/${id}`, values) : httpClient.post("/team-members", values)).then((response) => response.data.data); }
export async function deleteTeamMember(id) { await ensureCsrfCookie(); await httpClient.delete(`/team-members/${id}`); }
