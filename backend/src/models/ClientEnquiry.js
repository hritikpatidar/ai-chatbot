import mongoose from "mongoose";

const clientEnquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "converted", "closed"],
      default: "new",
      index: true,
    },
  },
  { timestamps: true },
);

clientEnquirySchema.index({ createdAt: -1 });
clientEnquirySchema.index({ email: 1, createdAt: -1 });

const ClientEnquiry = mongoose.model("ClientEnquiry", clientEnquirySchema);

export default ClientEnquiry;
