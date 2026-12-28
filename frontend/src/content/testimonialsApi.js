import { ensureCsrfCookie, httpClient } from "../api/httpClient";

export const listPublicTestimonials = (signal) => httpClient.get("/public/testimonials", { signal }).then((response) => response.data.data);
export const listTestimonials = (params, signal) => httpClient.get("/testimonials", { params, signal }).then((response) => response.data);
export const getTestimonial = (id, signal) => httpClient.get(`/testimonials/${id}`, { signal }).then((response) => response.data.data);
export async function saveTestimonial(id, values) { await ensureCsrfCookie(); return (id ? httpClient.put(`/testimonials/${id}`, values) : httpClient.post("/testimonials", values)).then((response) => response.data.data); }
export async function deleteTestimonial(id) { await ensureCsrfCookie(); await httpClient.delete(`/testimonials/${id}`); }
