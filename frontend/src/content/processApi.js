import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const listProcessSteps = (signal, publicView = false) => httpClient.get(publicView ? "/public/process-steps" : "/process-steps", { signal }).then((response) => response.data.data);
export const getProcessStep = (id, signal) => httpClient.get(`/process-steps/${id}`, { signal }).then((response) => response.data.data);
export async function saveProcessStep(id, values) {
  await ensureCsrfCookie();
  return (id ? httpClient.put(`/process-steps/${id}`, values) : httpClient.post("/process-steps", values)).then((response) => response.data.data);
}
export async function deleteProcessStep(id) {
  await ensureCsrfCookie();
  await httpClient.delete(`/process-steps/${id}`);
}
