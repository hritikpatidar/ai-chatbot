import httpServices from "../httpServices";

export const submitClientEnquiryService = (payload) =>
  httpServices.post("/public/client-enquiries", payload);
