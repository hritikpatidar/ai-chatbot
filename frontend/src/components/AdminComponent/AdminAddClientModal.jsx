import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  UserPlus,
  User,
  Building2,
  KeyRound,
  MapPin,
  Phone,
  Save,
  Loader2,
  Bot,
  MessageSquare,
  Plus,
  Trash2,
  GripVertical,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PhoneInputField from "../common/PhoneInputField";
import { clientSchema, editClientSchema } from "../../utils/validation";
import {
  createClientService,
  updateClientService,
} from "../../service/Client/clientServices";
import CustomSelect from "../common/CustomSelect";
import { useUpdateAdminClient } from "../../hooks/Admin/useAdminClients";
import { useLanguage } from "../../context/LanguageContext";
import { translateShared } from "../../context/translations/sharedComponents";

const defaultValues = {
  fullName: "",
  email: "",
  password: "",
  status: "inactive",
  accountStatus: "active",
  businessName: "",
  businessType: "",
  businessDescription: "",
  address: {
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    country: "India",
    postalCode: "",
    googleMapsUrl: "",
  },
  contact: {
    phone: "",
    alternatePhone: "",
    email: "",
    website: "",
    whatsapp: "",
  },
  clientKey: "",
  slug: "",
  chatbot: {
    name: "",
    welcomeMessage: "",
    language: "english",
    tone: "professional",
    aiInstructions: "",
    predefinedQuestions: [
      {
        question: "",
        enabled: true,
        sortOrder: 1,
      },
    ],
  },
};

export default function AdminAddClientModal({
  isOpen,
  client = null,
  initialValues = null,
  isEdit,
  onClose,
  onSuccess,
}) {
  const { t, language } = useLanguage();
  const translate = (text) => translateShared(text, t, language);
  const schema = isEdit ? editClientSchema : clientSchema;
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onChange",
  });
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const isLoading = loading || isSubmitting;
  const [showPassword, setShowPassword] = useState(false);
  const {
    fields: questionFields,
    append,
    remove,
    move,
  } = useFieldArray({
    control,
    name: "chatbot.predefinedQuestions",
  });

  const { mutateAsync: updateClient, isPending: updateLoading } =
    useUpdateAdminClient();

  const businessName = watch("businessName");
  const [draggedIndex, setDraggedIndex] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    setApiError("");
    setSuccessMessage("");

    if (client) {
      reset({
        fullName: client?.user?.fullName || "",
        email: client?.user?.email || "",
        password: "",

        status: client?.status || "inactive",
        accountStatus: client?.user?.accountStatus || "active",

        businessName: client?.businessName || "",
        businessType: client?.businessType || "",
        businessDescription: client?.businessDescription || "",

        address: {
          addressLine1: client?.address?.addressLine1 || "",
          addressLine2: client?.address?.addressLine2 || "",
          city: client?.address?.city || "",
          state: client?.address?.state || "",
          country: client?.address?.country || "India",
          postalCode: client?.address?.postalCode || "",
          googleMapsUrl: client?.address?.googleMapsUrl || "",
        },

        contact: {
          phone: client?.contact?.phone || "",
          alternatePhone: client?.contact?.alternatePhone || "",
          whatsapp: client?.contact?.whatsapp || "",
          email: client?.contact?.email || "",
          website: client?.contact?.website || "",
        },

        clientKey: client?.clientKey || "",
        slug: client?.slug || "",

        chatbot: {
          name: client?.chatbot?.name || "",
          welcomeMessage: client?.chatbot?.welcomeMessage || "",
          language: client?.chatbot?.language || "english",
          tone: client?.chatbot?.tone || "professional",
          aiInstructions: client?.chatbot?.aiInstructions || "",

          predefinedQuestions:
            client?.chatbot?.predefinedQuestions?.length > 0
              ? client.chatbot.predefinedQuestions.map((item, index) => ({
                  question: item?.question || "",
                  enabled: item?.enabled ?? true,
                  sortOrder: item?.sortOrder || index + 1,
                }))
              : [
                  {
                    question: "",
                    enabled: true,
                    sortOrder: 1,
                  },
                ],
        },
      });
    } else {
      reset({
        ...defaultValues,
        ...initialValues,
        address: {
          ...defaultValues.address,
          ...initialValues?.address,
        },
        contact: {
          ...defaultValues.contact,
          ...initialValues?.contact,
        },
        chatbot: {
          ...defaultValues.chatbot,
          ...initialValues?.chatbot,
        },
      });
    }
  }, [isOpen, client, initialValues, reset]);

  useEffect(() => {
    setShowPassword(false);
  }, [client]);

  useEffect(() => {
    if (!isOpen) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!successMessage && !apiError) return;
    const timer = setTimeout(() => {
      setSuccessMessage("");
      setApiError("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [successMessage, apiError]);

  const handleClose = () => {
    if (isLoading) return;
    reset(defaultValues);
    setDraggedIndex(null);
    onClose?.();
  };

  const submitHandler = async (data) => {
    try {
      setLoading(true);
      setApiError("");
      setSuccessMessage("");

      const formattedQuestions = data.chatbot.predefinedQuestions.map(
        (item, index) => ({
          question: item.question.trim(),
          enabled: Boolean(item.enabled),
          sortOrder: index + 1,
        }),
      );
      const payload = {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),

        ...(client && {
          status: data.status,
          accountStatus: data.accountStatus,
        }),

        businessName: data.businessName.trim(),
        businessType: data.businessType.trim(),
        businessDescription: data.businessDescription?.trim() || "",

        address: {
          addressLine1: data.address.addressLine1?.trim() || "",
          addressLine2: data.address.addressLine2?.trim() || "",
          city: data.address.city?.trim() || "",
          state: data.address.state?.trim() || "",
          country: data.address.country?.trim() || "",
          postalCode: data.address.postalCode?.trim() || "",
          googleMapsUrl: data.address.googleMapsUrl?.trim() || "",
        },

        contact: {
          phone: data.contact.phone?.trim() || "",
          alternatePhone: data.contact.alternatePhone?.trim() || "",
          whatsapp: data.contact.whatsapp?.trim() || "",
          email: data.contact.email?.trim().toLowerCase() || "",
          website: data.contact.website?.trim() || "",
        },

        clientKey: data.clientKey.trim(),
        slug: data.slug.trim(),

        chatbot: {
          name: data.chatbot.name.trim(),
          welcomeMessage: data.chatbot.welcomeMessage.trim(),
          language: data.chatbot.language,
          tone: data.chatbot.tone,
          aiInstructions: data.chatbot.aiInstructions?.trim() || "",
          predefinedQuestions: formattedQuestions,
        },
      };

      // Password only send while creating
      if (!isEdit) {
        payload.password = data.password;
      }

      let response;
      if (isEdit && client?._id) {
        response = await updateClient({
          clientId: client._id,
          payload,
        });
      } else {
        response = await createClientService(payload);
      }
      if (response?.data?.success === true) {
        setSuccessMessage(
          response?.data?.message ||
              translate(
                isEdit
                  ? "Client updated successfully"
                  : "Client created successfully",
              ),
        );
        await onSuccess?.(response?.data);
      } else {
        throw new Error(
          response?.data?.message ||
            translate(
              isEdit ? "Failed to update client" : "Failed to create client",
            ),
        );
      }
    } catch (error) {
      console.error("Client submit error:", error);

      setApiError(
        error?.response?.data?.message ||
          error?.message ||
          translate(
            client ? "Failed to update client." : "Failed to create client.",
          ),
      );
    } finally {
      setLoading(false);
    }
  };

  const generateClientKey = () => {
    const value = businessName
      ?.toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!value) return;

    setValue("clientKey", value, {
      shouldDirty: true,
      shouldValidate: true,
    });

    setValue("slug", value, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleAddQuestion = () => {
    append({
      question: "",
      enabled: true,
      sortOrder: questionFields.length + 1,
    });
  };

  const handleDragStart = (index) => {
    if (isLoading) return;
    setDraggedIndex(index);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const handleDrop = (targetIndex) => {
    if (isLoading || draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      return;
    }

    move(draggedIndex, targetIndex);
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            handleClose();
          }
        }}
      />

      <div
        className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#171b23]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
              {client ? <Save size={18} /> : <UserPlus size={18} />}
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-gray-900 dark:text-white">
                {translate(client ? "Edit Client" : "Add New Client")}
              </h2>

              <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
                {translate(
                  "Create a new client, business and chatbot configuration",
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(submitHandler)}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          {successMessage && (
            <div
              className="
                flex
                items-center
                gap-3
                rounded-lg
                border
                border-green-200
                bg-green-50
                px-4
                py-3
                text-sm
                text-green-700
                dark:border-green-500/20
                dark:bg-green-500/10
                dark:text-green-400
              "
            >
              <CheckCircle2 size={18} />

              <span>{successMessage}</span>
            </div>
          )}
          {apiError && (
            <div
              className="
                flex
                items-start
                gap-3
                rounded-lg
                border
                border-red-200
                bg-red-50
                px-4
                py-3
                text-sm
                text-red-700
                dark:border-red-500/20
                dark:bg-red-500/10
                dark:text-red-400
              "
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />

              <div>
                <p className="font-medium">{translate("Error")}</p>

                <p className="mt-0.5 text-xs">{apiError}</p>
              </div>
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-5 [scrollbar-color:#9ca3af_transparent] scrollbar-thin dark:[scrollbar-color:#4b5563_transparent]">
            <div className="space-y-5">
              <FormSection
                icon={User}
                title={translate("Account Information")}
                description={translate("Login credentials for the client.")}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label={translate("Full Name")}
                    required
                    error={errors.fullName?.message}
                  >
                    <Input
                      type="text"
                      placeholder="Saviesa Infotech"
                      disabled={isLoading}
                      {...register("fullName")}
                    />
                  </FormField>

                  <FormField
                    label={translate("Email")}
                    required
                    error={errors.email?.message}
                  >
                    <Input
                      type="email"
                      placeholder="info@example.com"
                      disabled={isLoading}
                      {...register("email")}
                    />
                  </FormField>
                  {!client && (
                    <FormField
                      label={translate("Password")}
                      required={client ? false : true}
                      error={errors.password?.message}
                    >
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder={
                            client
                              ? translate("Leave blank to keep current password")
                              : translate("Enter password")
                          }
                          disabled={isLoading}
                          className="pr-10"
                          {...register("password")}
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          disabled={isLoading}
                          aria-label={
                            showPassword
                              ? translate("Hide password")
                              : translate("Show password")
                          }
                          className="
                            absolute
                            right-2
                            top-1/2
                            flex
                            h-8
                            w-8
                            -translate-y-1/2
                            items-center
                            justify-center
                            rounded-md
                            text-gray-400
                            transition
                            hover:bg-gray-100
                            hover:text-gray-600
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            dark:hover:bg-white/10
                            dark:hover:text-gray-200
                          "
                        >
                          {showPassword ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>
                      </div>
                    </FormField>
                  )}
                  {isEdit && (
                    <FormField
                      label={translate("Account Status")}
                      error={errors.accountStatus?.message}
                    >
                      <Controller
                        name="accountStatus"
                        control={control}
                        render={({ field }) => (
                          <CustomSelect
                            size="sm"
                            // label="Business Status"
                            name={field.name}
                            value={field.value}
                            onChange={field.onChange}
                            options={[
                              {
                                value: "active",
                                label: translate("Active"),
                              },
                              {
                                value: "blocked",
                                label: translate("Blocked"),
                              },
                            ]}
                            placeholder={translate("Select status")}
                            error={errors.accountStatus?.message}
                            required
                          />
                        )}
                      />
                    </FormField>
                  )}
                </div>
              </FormSection>

              <FormSection
                icon={Building2}
                title={translate("Business Information")}
                description={translate(
                  "Basic information about the client's business.",
                )}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label={translate("Business Name")}
                    required
                    error={errors.businessName?.message}
                  >
                    <Input
                      type="text"
                      placeholder="Saviesa Infotech"
                      disabled={isLoading}
                      {...register("businessName")}
                    />
                  </FormField>

                  <FormField
                    label={translate("Business Type")}
                    required
                    error={errors.businessType?.message}
                  >
                    <Input
                      type="text"
                      placeholder={translate(
                        "IT Software and Technology Company",
                      )}
                      disabled={isLoading}
                      {...register("businessType")}
                    />
                  </FormField>

                  <div className="sm:col-span-2">
                    <FormField
                      label={translate("Business Description")}
                      error={errors.businessDescription?.message}
                    >
                      <Textarea
                        rows={4}
                        placeholder={translate(
                          "Describe the client's business...",
                        )}
                        disabled={isLoading}
                        {...register("businessDescription")}
                      />
                    </FormField>
                  </div>
                </div>
              </FormSection>

              <FormSection
                icon={KeyRound}
                title={translate("Client Configuration")}
                description={translate(
                  "Unique identifiers used by the chatbot widget.",
                )}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label={translate("Client Key")}
                    required
                    error={errors.clientKey?.message}
                  >
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        placeholder="saviesa-infotech"
                        disabled={isLoading}
                        {...register("clientKey")}
                      />

                      <button
                        type="button"
                        onClick={generateClientKey}
                        disabled={isLoading}
                        className="shrink-0 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-[#171b23] dark:text-gray-300 dark:hover:bg-white/5"
                      >
                        {translate("Generate")}
                      </button>
                    </div>

                    <p className="mt-1.5 text-[11px] text-gray-400">
                      {translate("Example:")} saviesa-infotech
                    </p>
                  </FormField>

                  <FormField
                    label={translate("Slug")}
                    required
                    error={errors.slug?.message}
                  >
                    <Input
                      type="text"
                      placeholder="saviesa-infotech"
                      disabled={isLoading}
                      {...register("slug")}
                    />
                  </FormField>
                </div>
              </FormSection>

              <FormSection
                icon={MapPin}
                title={translate("Business Address")}
                description={translate(
                  "Physical location of the client business.",
                )}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label={translate("Address Line 1")}
                    error={errors.address?.addressLine1?.message}
                  >
                    <Input
                      placeholder="717, Shekhar Central, Palasia Square"
                      disabled={isLoading}
                      {...register("address.addressLine1")}
                    />
                  </FormField>

                  <FormField
                    label={translate("Address Line 2")}
                    error={errors.address?.addressLine2?.message}
                  >
                    <Input
                      placeholder={translate("Near...")}
                      disabled={isLoading}
                      {...register("address.addressLine2")}
                    />
                  </FormField>

                  <FormField
                    label={translate("City")}
                    error={errors.address?.city?.message}
                  >
                    <Input
                      placeholder={translate("Indore")}
                      disabled={isLoading}
                      {...register("address.city")}
                    />
                  </FormField>

                  <FormField
                    label={translate("State")}
                    error={errors.address?.state?.message}
                  >
                    <Input
                      placeholder={translate("Madhya Pradesh")}
                      disabled={isLoading}
                      {...register("address.state")}
                    />
                  </FormField>

                  <FormField
                    label={translate("Country")}
                    error={errors.address?.country?.message}
                  >
                    <Input
                      placeholder={translate("India")}
                      disabled={isLoading}
                      {...register("address.country")}
                    />
                  </FormField>

                  <FormField
                    label={translate("Postal Code")}
                    error={errors.address?.postalCode?.message}
                  >
                    <Input
                      placeholder="452001"
                      disabled={isLoading}
                      {...register("address.postalCode")}
                    />
                  </FormField>

                  <div className="sm:col-span-2">
                    <FormField
                      label={translate("Google Maps URL")}
                      error={errors.address?.googleMapsUrl?.message}
                    >
                      <Input
                        type="url"
                        placeholder="https://maps.google.com/..."
                        disabled={isLoading}
                        {...register("address.googleMapsUrl")}
                      />
                    </FormField>
                  </div>
                </div>
              </FormSection>

              <FormSection
                icon={Phone}
                title={translate("Contact Information")}
                description={translate(
                  "Contact details that your chatbot can provide to customers.",
                )}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Controller
                    name="contact.phone"
                    control={control}
                    render={({ field }) => (
                      <PhoneInputField
                        label={translate("Phone")}
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.contact?.phone?.message}
                        required
                        disabled={isLoading}
                      />
                    )}
                  />

                  <Controller
                    name="contact.alternatePhone"
                    control={control}
                    render={({ field }) => (
                      <PhoneInputField
                        label={translate("Alternate Phone")}
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.contact?.alternatePhone?.message}
                        disabled={isLoading}
                      />
                    )}
                  />

                  <FormField
                    label={translate("Email")}
                    error={errors.contact?.email?.message}
                  >
                    <Input
                      type="email"
                      placeholder="contact@example.com"
                      disabled={isLoading}
                      {...register("contact.email")}
                    />
                  </FormField>

                  <Controller
                    name="contact.whatsapp"
                    control={control}
                    render={({ field }) => (
                      <PhoneInputField
                        label={translate("WhatsApp")}
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.contact?.whatsapp?.message}
                        disabled={isLoading}
                      />
                    )}
                  />

                  <div className="sm:col-span-2">
                    <FormField
                      label={translate("Website")}
                      error={errors.contact?.website?.message}
                    >
                      <Input
                        type="url"
                        placeholder="https://example.com"
                        disabled={isLoading}
                        {...register("contact.website")}
                      />
                    </FormField>
                  </div>
                </div>
              </FormSection>

              <FormSection
                icon={Bot}
                title={translate("Chatbot Configuration")}
                description={translate(
                  "Configure the chatbot identity, behavior and predefined questions.",
                )}
              >
                <div className="space-y-5">
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <MessageSquare size={16} className="text-blue-500" />
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                        {translate("Basic Chatbot Information")}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField
                        label={translate("Chatbot Name")}
                        required
                        error={errors.chatbot?.name?.message}
                      >
                        <Input
                          type="text"
                          placeholder="Saviesa AI Assistant"
                          disabled={isLoading}
                          {...register("chatbot.name")}
                        />
                      </FormField>

                      <FormField
                        label={translate("Language")}
                        required
                        error={errors.chatbot?.language?.message}
                      >
                        <Controller
                          name="chatbot.language"
                          control={control}
                          render={({ field }) => (
                            <CustomSelect
                              size="sm"
                              // label="Language"
                              name={field.name}
                              value={field.value}
                              onChange={field.onChange}
                              options={[
                                {
                                  value: "english",
                                  label: translate("English"),
                                },
                                {
                                  value: "hindi",
                                  label: translate("Hindi"),
                                },
                                {
                                  value: "hinglish",
                                  label: translate("Hinglish"),
                                },
                              ]}
                              placeholder={translate("Select language")}
                              error={errors.chatbot?.language?.message}
                              required
                            />
                          )}
                        />
                      </FormField>

                      <FormField
                        label={translate("Tone")}
                        required
                        error={errors.chatbot?.tone?.message}
                      >
                        <Controller
                          name="chatbot.tone"
                          control={control}
                          render={({ field }) => (
                            <CustomSelect
                              size="sm"
                              // label="Tone"
                              name={field.name}
                              value={field.value}
                              onChange={field.onChange}
                              options={[
                                {
                                  value: "friendly",
                                  label: translate("Friendly"),
                                },
                                {
                                  value: "professional",
                                  label: translate("Professional"),
                                },
                                {
                                  value: "casual",
                                  label: translate("Casual"),
                                },
                                {
                                  value: "formal",
                                  label: translate("Formal"),
                                },
                              ]}
                              placeholder={translate("Select tone")}
                              error={errors.chatbot?.tone?.message}
                              required
                            />
                          )}
                        />
                      </FormField>
                      <FormField
                        label={translate("Business Status")}
                        error={errors.status?.message}
                      >
                        <Controller
                          name="status"
                          control={control}
                          render={({ field }) => (
                            <CustomSelect
                              size="sm"
                              // label="Business Status"
                              name={field.name}
                              value={field.value}
                              onChange={field.onChange}
                              options={[
                                {
                                  value: "active",
                                  label: translate("Active"),
                                },
                                {
                                  value: "inactive",
                                  label: translate("Inactive"),
                                },
                              ]}
                              placeholder={translate("Select status")}
                              error={errors.status?.message}
                              required
                              disabled={true}
                            />
                          )}
                        />
                      </FormField>

                      <FormField
                        label={translate("Welcome Message")}
                        required
                        error={errors.chatbot?.welcomeMessage?.message}
                      >
                        <Textarea
                          rows={3}
                          placeholder={translate(
                            "Hi 👋 Welcome to our company...",
                          )}
                          disabled={isLoading}
                          {...register("chatbot.welcomeMessage")}
                        />
                      </FormField>
                    </div>
                  </div>

                  <div>
                    <FormField
                      label={translate("AI Instructions")}
                      error={errors.chatbot?.aiInstructions?.message}
                    >
                      <Textarea
                        rows={14}
                        placeholder={translate(
                          "Enter instructions for the AI chatbot...",
                        )}
                        disabled={isLoading}
                        className="font-mono text-xs leading-5"
                        {...register("chatbot.aiInstructions")}
                      />

                      <p className="mt-1.5 text-[11px] leading-4 text-gray-400">
                        {translate(
                          "These instructions control what the chatbot knows, how it answers and what information it should not reveal.",
                        )}
                      </p>
                    </FormField>
                  </div>

                  <div>
                    <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <MessageSquare size={16} className="text-blue-500" />

                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                            {translate("Predefined Questions")}
                          </h4>
                        </div>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {translate(
                            "Questions customers can quickly ask your chatbot.",
                          )}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddQuestion}
                        disabled={isLoading}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Plus size={15} />
                        {translate("Add Question")}
                      </button>
                    </div>

                    <div className="space-y-3">
                      {questionFields.map((field, index) => (
                        <div
                          key={field.id}
                          draggable={!isLoading}
                          onDragStart={() => handleDragStart(index)}
                          onDragOver={handleDragOver}
                          onDrop={() => handleDrop(index)}
                          onDragEnd={handleDragEnd}
                          className={`rounded-xl border border-gray-200 bg-gray-50 p-3 transition dark:border-white/10 dark:bg-[#171b23] ${
                            draggedIndex === index ? "opacity-50" : ""
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-9 w-6 shrink-0 cursor-grab items-center justify-center text-gray-400 active:cursor-grabbing dark:text-gray-500"
                              title={translate("Drag to reorder")}
                            >
                              <GripVertical size={18} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <FormField
                                label=""
                                error={
                                  errors.chatbot?.predefinedQuestions?.[index]
                                    ?.question?.message
                                }
                              >
                                <Input
                                  type="text"
                                  placeholder={translate(
                                    "Tell me about Saviesa Infotech",
                                  )}
                                  disabled={isLoading}
                                  {...register(
                                    `chatbot.predefinedQuestions.${index}.question`,
                                  )}
                                />
                              </FormField>
                            </div>

                            <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                              <input
                                type="checkbox"
                                disabled={isLoading}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-600"
                                {...register(
                                  `chatbot.predefinedQuestions.${index}.enabled`,
                                )}
                              />
                              <span>{translate("Enabled")}</span>
                            </label>

                            <button
                              type="button"
                              onClick={() => remove(index)}
                              disabled={
                                isLoading || questionFields.length === 1
                              }
                              title={translate("Remove question")}
                              className="shrink-0 rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-red-500/10"
                            >
                              <Trash2 size={17} />
                            </button>

                            <input
                              type="hidden"
                              {...register(
                                `chatbot.predefinedQuestions.${index}.sortOrder`,
                                {
                                  valueAsNumber: true,
                                },
                              )}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </FormSection>

              <div className="h-1" />
            </div>
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-200 p-5 sm:flex-row sm:justify-end dark:border-white/10">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
            >
              {translate("Cancel")}
            </button>

            <button
              type="submit"
              disabled={loading}
              className="
    flex
    items-center
    justify-center
    gap-2
    rounded-lg
    bg-blue-600
    px-5
    py-2.5
    text-sm
    font-semibold
    text-white
    transition
    hover:bg-blue-700
    disabled:cursor-not-allowed
    disabled:opacity-50
  "
            >
              {loading && <Loader2 size={16} className="animate-spin" />}

              {loading
                ? client
                  ? translate("Updating...")
                  : translate("Creating...")
                : client
                  ? translate("Update Client")
                  : translate("Create Client")}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

function FormSection({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#11151d]">
      <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3.5 dark:border-white/10">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
          <Icon size={18} />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {title}
          </h3>

          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {description}
          </p>
        </div>
      </div>

      <div className="p-4">{children}</div>
    </section>
  );
}

function FormField({ label, required = false, error, children }) {
  return (
    <div className="min-w-0">
      {label && (
        <label className="mb-1.5 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {label}

          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      {children}

      {error && (
        <p className="mt-1.5 text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

const Input = React.forwardRef(({ className = "", ...props }, ref) => (
  <input
    ref={ref}
    {...props}
    className={`h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-[#171b23] dark:text-white dark:placeholder:text-gray-500 ${className}`}
  />
));

Input.displayName = "Input";

const Textarea = React.forwardRef(({ className = "", ...props }, ref) => (
  <textarea
    ref={ref}
    {...props}
    className={`w-full resize-none rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-[#171b23] dark:text-white dark:placeholder:text-gray-500 ${className}`}
  />
));

Textarea.displayName = "Textarea";

const SelectInput = React.forwardRef(({ className = "", ...props }, ref) => (
  <select
    ref={ref}
    {...props}
    className={`h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-[#171b23] dark:text-white ${className}`}
  />
));

SelectInput.displayName = "SelectInput";
