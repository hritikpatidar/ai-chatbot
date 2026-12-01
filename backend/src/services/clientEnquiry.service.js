import mongoose from "mongoose";
import ClientEnquiry from "../models/ClientEnquiry.js";
import { notifyAdminOfClientEvent } from "./notification.service.js";

const enquiryStatuses = ["new", "contacted", "converted", "closed"];
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createClientEnquiryService = async (data) => {
  const enquiry = await ClientEnquiry.create({
    name: data.name.trim(),
    businessName: data.businessName.trim(),
    email: data.email.trim().toLowerCase(),
    mobile: data.mobile.trim(),
    description: data.description.trim(),
  });

  const notification = await notifyAdminOfClientEvent({
    preference: "newClientNotification",
    type: "clientEnquiry",
    title: "New client enquiry",
    message: "A new client request has been submitted.",
    webRoute: "/admin/clients?tab=enquiries",
    screen: "client-enquiries",
    metadata: { enquiryId: enquiry._id.toString() },
  });

  if (!notification.success) {
    console.error("Client enquiry was saved, but admin notification failed", {
      enquiryId: enquiry._id,
    });
  }

  return { enquiry, notificationSent: notification.success };
};

export const getClientEnquiriesService = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "all",
} = {}) => {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 10));
  const query = {};

  if (status !== "all" && status) {
    if (!enquiryStatuses.includes(status)) {
      throw new Error("INVALID_ENQUIRY_STATUS");
    }
    query.status = status;
  }

  const trimmedSearch = String(search).trim();
  if (trimmedSearch) {
    const matcher = new RegExp(escapeRegex(trimmedSearch), "i");
    query.$or = [
      { name: matcher },
      { email: matcher },
      { mobile: matcher },
      { description: matcher },
    ];
  }

  const [enquiries, total, statusCounts] = await Promise.all([
    ClientEnquiry.find(query)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    ClientEnquiry.countDocuments(query),
    ClientEnquiry.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const summary = statusCounts.reduce(
    (counts, item) => {
      counts[item._id] = item.count;
      return counts;
    },
    { total: statusCounts.reduce((sum, item) => sum + item.count, 0) },
  );

  return {
    enquiries,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
    summary,
  };
};

export const updateClientEnquiryStatusService = async (enquiryId, status) => {
  if (!mongoose.Types.ObjectId.isValid(enquiryId)) {
    throw new Error("INVALID_ENQUIRY_ID");
  }
  if (!enquiryStatuses.includes(status)) {
    throw new Error("INVALID_ENQUIRY_STATUS");
  }

  const enquiry = await ClientEnquiry.findByIdAndUpdate(
    enquiryId,
    { status },
    { new: true, runValidators: true },
  );
  if (!enquiry) {
    throw new Error("ENQUIRY_NOT_FOUND");
  }
  return enquiry;
};

export const deleteClientEnquiryService = async (enquiryId) => {
  if (!mongoose.Types.ObjectId.isValid(enquiryId)) {
    throw new Error("INVALID_ENQUIRY_ID");
  }

  const enquiry = await ClientEnquiry.findByIdAndDelete(enquiryId);
  if (!enquiry) {
    throw new Error("ENQUIRY_NOT_FOUND");
  }
  return enquiry;
};
