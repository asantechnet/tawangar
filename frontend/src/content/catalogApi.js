import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const catalogList = (type, params, signal, publicSite = false) => httpClient.get(`${publicSite ? "/public" : ""}/${type}`, { params, signal }).then((response) => response.data);
export const catalogGet = (type, id, signal, publicSite = false) => httpClient.get(`${publicSite ? "/public" : ""}/${type}/${encodeURIComponent(id)}`, { signal }).then((response) => response.data.data);
export async function catalogSave(type, id, values) {
  await ensureCsrfCookie();
  return (id ? httpClient.put(`/${type}/${id}`, values) : httpClient.post(`/${type}`, values)).then((response) => response.data.data);
}
export async function catalogDelete(type, id) { await ensureCsrfCookie(); await httpClient.delete(`/${type}/${id}`); }
