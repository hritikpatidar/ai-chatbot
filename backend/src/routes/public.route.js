import express from "express";
import { createClientEnquiryController } from "../controllers/clientEnquiry.controller.js";

const router = express.Router();

router.post("/client-enquiries", createClientEnquiryController);

export default router;
