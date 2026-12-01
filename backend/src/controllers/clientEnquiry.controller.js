import Joi from "joi";
import {
  createClientEnquiryService,
  deleteClientEnquiryService,
  getClientEnquiriesService,
  updateClientEnquiryStatusService,
} from "../services/clientEnquiry.service.js";

const createEnquirySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  businessName: Joi.string().trim().min(2).max(150).required(),
  email: Joi.string().trim().email().max(254).required(),
  mobile: Joi.string()
    .trim()
    .pattern(/^[6-9]\d{9}$/)
    .required(),
  description: Joi.string().trim().min(10).max(2000).required(),
}).required();

const updateEnquirySchema = Joi.object({
  status: Joi.string().valid("new", "contacted", "converted", "closed").required(),
})
  .required()
  .unknown(false);

export const createClientEnquiryController = async (req, res, next) => {
  const { error, value } = createEnquirySchema.validate(req.body, {
    abortEarly: true,
    stripUnknown: true,
  });
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message,
    });
  }

  try {
    const result = await createClientEnquiryService(value);
    return res.status(201).json({
      success: true,
      message: "Your enquiry has been received.",
      data: result,
    });
  } catch (requestError) {
    next(requestError);
  }
};

export const getClientEnquiriesController = async (req, res, next) => {
  try {
    const data = await getClientEnquiriesService(req.query);
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    if (error.message === "INVALID_ENQUIRY_STATUS") {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status.",
      });
    }
    next(error);
  }
};

export const updateClientEnquiryStatusController = async (req, res, next) => {
  const { error, value } = updateEnquirySchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message,
    });
  }

  try {
    const enquiry = await updateClientEnquiryStatusService(
      req.params.enquiryId,
      value.status,
    );
    return res.status(200).json({
      success: true,
      message: "Enquiry status updated.",
      data: { enquiry },
    });
  } catch (requestError) {
    if (
      requestError.message === "INVALID_ENQUIRY_ID" ||
      requestError.message === "INVALID_ENQUIRY_STATUS"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry details.",
      });
    }
    if (requestError.message === "ENQUIRY_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }
    next(requestError);
  }
};

export const deleteClientEnquiryController = async (req, res, next) => {
  try {
    await deleteClientEnquiryService(req.params.enquiryId);
    return res.status(200).json({
      success: true,
      message: "Enquiry deleted.",
    });
  } catch (error) {
    if (error.message === "INVALID_ENQUIRY_ID") {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }
    if (error.message === "ENQUIRY_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }
    next(error);
  }
};
