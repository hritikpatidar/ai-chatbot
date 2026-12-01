import express from "express";

import authMiddleware from "../middlewares/auth.js";
import {
  createClientUser,
  deleteClient,
  getAllClients,
  getClientById,
  updateAdminClient,
} from "../controllers/admin.controller.js";
import { getAdminDashboard } from "../controllers/adminDashboard.controller.js";
import { createSubscriptionPlanController, deleteSubscriptionPlanController, getAdminSubscriptionPlanController, getAllSubscriptionPlansController, updateSubscriptionPlanController } from "../controllers/adminSubscriptionPlan.controller.js";
import { getAdminAnalytics } from "../controllers/analytics.controller.js";
import { getAdminSubscriptionsController } from "../controllers/subscription.controller.js";
import {
  getAdminTransactionStatsController,
  getAdminTransactionsController,
} from "../controllers/adminTransaction.controller.js";
import {
  getAdminSettingsController,
  getGeminiModelsController,
  updateAdminSettingsController,
} from "../controllers/adminSetting.controller.js";
import { searchAdminRecordsController } from "../controllers/adminSearch.controller.js";
import {
  deleteClientEnquiryController,
  getClientEnquiriesController,
  updateClientEnquiryStatusController,
} from "../controllers/clientEnquiry.controller.js";

const router = express.Router();
const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required",
    });
  }
  next();
};

router.post("/create-client", authMiddleware, adminOnly, createClientUser);
router.get("/clients", authMiddleware, getAllClients);
router.get("/clients/:clientId", authMiddleware, getClientById);
router.delete("/delete-client/:clientId", authMiddleware, deleteClient);
router.put("/clients/:clientId", authMiddleware, updateAdminClient);
router.get("/dashboard", authMiddleware, getAdminDashboard);
router.get("/analytics", authMiddleware, getAdminAnalytics);
router.get("/subscriptions", authMiddleware, adminOnly, getAdminSubscriptionsController);
router.get("/transactions/stats", authMiddleware, adminOnly, getAdminTransactionStatsController);
router.get("/transactions", authMiddleware, adminOnly, getAdminTransactionsController);
router.get("/settings", authMiddleware, adminOnly, getAdminSettingsController);
router.patch("/settings", authMiddleware, adminOnly, updateAdminSettingsController);
router.get("/ai-models", authMiddleware, adminOnly, getGeminiModelsController);
router.get("/search", authMiddleware, adminOnly, searchAdminRecordsController);
router.get(
  "/client-enquiries",
  authMiddleware,
  adminOnly,
  getClientEnquiriesController,
);
router.patch(
  "/client-enquiries/:enquiryId",
  authMiddleware,
  adminOnly,
  updateClientEnquiryStatusController,
);
router.delete(
  "/client-enquiries/:enquiryId",
  authMiddleware,
  adminOnly,
  deleteClientEnquiryController,
);

router.post(
  "/subscription-plans",
  authMiddleware,
  createSubscriptionPlanController,
);

router.get(
  "/subscription-plans",
  authMiddleware,
  getAllSubscriptionPlansController,
);

router.get(
  "/subscription-plans/:planId",
  authMiddleware,
  getAdminSubscriptionPlanController,
);

router.patch(
  "/subscription-plans/:planId",
  authMiddleware,
  updateSubscriptionPlanController,
);

router.delete(
  "/subscription-plans/:planId",
  authMiddleware,
  deleteSubscriptionPlanController,
);

router.get("/settings", authMiddleware,);
router.patch("/settings", authMiddleware,);

export default router;
