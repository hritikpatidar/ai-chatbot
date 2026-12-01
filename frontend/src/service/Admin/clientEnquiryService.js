import httpServices from "../httpServices";

export const getClientEnquiriesService = (params) =>
  httpServices.get("/admin/client-enquiries", { params });

export const updateClientEnquiryService = (enquiryId, payload) =>
  httpServices.patch(`/admin/client-enquiries/${enquiryId}`, payload);

export const deleteClientEnquiryService = (enquiryId) =>
  httpServices.delete(`/admin/client-enquiries/${enquiryId}`);
