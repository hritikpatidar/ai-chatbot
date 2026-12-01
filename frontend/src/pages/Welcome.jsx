import { useEffect, useState } from "react";
import {
  Image,
  Globe,
  Mic,
  Paperclip,
  X,
  SendHorizonal,
  Square,
} from "lucide-react";

import useSpeechRecognition from "../hooks/useSpeechRecognition";

import { useDispatch, useSelector } from "react-redux";

import {
  getConversations,
  onConversationCreated,
  onConversationError,
  onConversationList,
  removeConversationCreated,
  removeConversationError,
  removeConversationList,
} from "../service/conversation.services";
import {
  addConversation,
  addErrorMessage,
  setActivePage,
  setConversationList,
  setIsSendDisable,
  setMessages,
  setNewMessageLoading,
} from "../redux/features/Chat/chatSlice";
import { useNavigate } from "react-router-dom";
import { getFileIcon, getGuestId } from "../utils/Auth";
import WelcomeUserModal from "../components/WelcomeUserModal";
import {
  getItemLocalStorage,
  removeItemLocalStorage,
  setItemLocalStorage,
} from "../utils/browserServices";
import { verifyWidgetSessionService } from "../service/Widget/WidgetServices";
import ClientNotFound from "../components/ClientNotFound";
import { useSocket } from "../context/SocketContext";
import { onAIError, removeAIError } from "../service/message.services";
import toast from "react-hot-toast";
import { useLanguage } from "../context/LanguageContext";

export default function Welcome() {
  const { t } = useLanguage();
  const {
    isSendDisable,
    message,
    selectedFiles,
    isListening,
    toggleListening,
    handlePaste,
    handleSend,
    handleStopGenerating,
    handleFileSelect,
    removeFile,
    fileInputRef,
    textareaRef,
    handleMessageChange,
    clientConfig,
    clientConfigLoading,
    isClientChatbot,
    clientKey,
  } = useSpeechRecognition({
    enableSocketListeners: false,
  });
  const { socket } = useSocket();
  const [tags, setTags] = useState([]);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { profileDetails } = useSelector(
    (store) => store.authReducer.AuthSlice,
  );
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [guestId, setGuestId] = useState("");
  const [isSessionChecking, setIsSessionChecking] = useState(true);

  useEffect(() => {
    const handleError = ({ message }) => {
      toast.error(message);
      dispatch(setNewMessageLoading(false));
      dispatch(setIsSendDisable(false));
      dispatch(addErrorMessage(message));
      dispatch(setMessages([]));
    };
    onAIError(handleError);
    return () => {
      removeAIError(handleError);
    };
  }, [socket]);

  useEffect(() => {
    const handleConversationCreate = async ({ conversation }) => {
      await dispatch(addConversation(conversation));
      dispatch(setActivePage("recentChat"));
      if (clientKey) {
        navigate(`/user/c/${conversation?._id}?clientKey=${clientKey}`, {
          state: {
            isNewConversation: true,
          },
        });
      } else {
        navigate(`/user/c/${conversation?._id}`, {
          state: {
            isNewConversation: true,
          },
        });
      }
    };

    const handleConversation = async (data) => {
      await dispatch(setConversationList(data.conversations));
    };

    const handleConversationError = async (data) => {
      dispatch(setActivePage("newChat"));
      navigate("/", {
        replace: true,
      });
      toast.error(data?.message || t("Something went wrong"), {
        id: "conversation-error",
      });
    };

    onConversationCreated(handleConversationCreate);
    onConversationList(handleConversation);
    onConversationError(handleConversationError);
    return () => {
      removeConversationCreated(handleConversationCreate);
      removeConversationList(handleConversation);
      removeConversationError(handleConversationError);
    };
  }, []);

  // useEffect(() => {
  //   if (clientConfig) setShowWelcomeModal(true);
  //   else if (clientConfig === null) setShowWelcomeModal(false);
  // }, [clientConfig]);

  useEffect(() => {
    if (!clientKey) getConversations();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      return "Good Morning";
    }

    if (hour >= 12 && hour < 17) {
      return "Good Afternoon";
    }

    if (hour >= 17 && hour < 21) {
      return "Good Evening";
    }

    return "Good Night";
  };

  const chatbot = clientConfig?.chatbot;
  const chatbotName =
    chatbot?.name || `${clientConfig?.businessName || "Business"} Assistant`;
  const welcomeMessage =
    chatbot?.welcomeMessage ||
    t("Hi 👋 Welcome to {business}! How can I help you today?", {
      business: clientConfig?.businessName || "our business",
    });

  const predefinedQuestions =
    chatbot?.predefinedQuestions
      ?.filter((item) => item.enabled)
      ?.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)) || [];

  const handlePredefinedQuestion = (question) => {
    if (!question) return;
    if (isSendDisable) return;
    handleSend(question);
  };

  useEffect(() => {
    let cancelled = false;

    const initializeWidget = async () => {
      // Wait until client configuration has loaded
      if (clientConfigLoading) {
        setIsSessionChecking(true);
        return;
      }

      // Client configuration unavailable
      if (!clientConfig) {
        setShowWelcomeModal(false);
        setIsSessionChecking(false);
        return;
      }

      // Normal chatbot without widget session
      if (!clientKey) {
        setShowWelcomeModal(true);
        setIsSessionChecking(false);
        return;
      }

      setIsSessionChecking(true);

      const storageKey = `widgetSession:${clientKey}`;
      const id = getGuestId(clientKey);

      setGuestId(id);

      try {
        const sessionToken = getItemLocalStorage(storageKey);

        // First-time visitor: open modal
        if (!sessionToken) {
          if (!cancelled) {
            setShowWelcomeModal(true);
          }
          return;
        }

        // Verify existing session
        const response = await verifyWidgetSessionService(sessionToken);

        if (cancelled) return;

        const isValid = response?.data?.success && response?.data?.data?.valid;

        if (isValid) {
          setShowWelcomeModal(false);
        } else {
          removeItemLocalStorage(storageKey);
          setShowWelcomeModal(true);
        }
      } catch (error) {
        if (cancelled) return;

        // Invalid or expired session
        removeItemLocalStorage(storageKey);
        setShowWelcomeModal(true);
      } finally {
        if (!cancelled) {
          setIsSessionChecking(false);
        }
      }
    };

    initializeWidget();

    return () => {
      cancelled = true;
    };
  }, [clientKey, clientConfig, clientConfigLoading]);

  const handleUserSuccess = (data) => {
    if (data?.sessionToken && clientKey) {
      setItemLocalStorage(`widgetSession:${clientKey}`, data.sessionToken);
    }

    setShowWelcomeModal(false);
  };

  return (
    <div
      className={`
        relative
        z-0
        flex
        w-full
        min-h-full
        flex-col
        items-center
        px-3
        pt-6
        pb-8
        sm:px-4
        sm:pt-10
        sm:pb-10
        ${isClientChatbot ? "justify-start" : "justify-center"}
      `}
    >
      {profileDetails?.role === "user" ? (
        // Logged-in user: Normal welcome page
        <>
          {/* Heading */}

          <div className="mt-8 px-4 text-center sm:mt-10 lg:mt-12">
            <h1
              className="
                text-3xl
                font-bold
                tracking-tight
                text-gray-900
                sm:text-4xl
                md:text-5xl
                lg:text-6xl
                dark:text-white
              "
            >
              {t(getGreeting())},
              <span
                className="
                  bg-linear-to-r
                  from-cyan-400
                  to-blue-500
                  bg-clip-text
                  text-transparent
                "
              >
                {" "}
                {profileDetails?.fullName?.split(" ")[0] || "Ritik"}
              </span>
            </h1>

            <p
              className="
                mx-auto
                mt-3
                max-w-2xl
                text-sm
                leading-relaxed
                text-gray-600
                sm:text-base
                md:text-lg
                lg:text-xl
                dark:text-gray-400
              "
            >
              {t("Can I help you with anything today?")}
            </p>
          </div>

          {/* Normal Input */}

          <div className="mt-10 w-full max-w-4xl px-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();

                if (isSendDisable) return;

                handleSend();
              }}
              className="
                rounded-3xl
                border
                border-gray-200
                bg-white/90
                p-4
                shadow-xl
                backdrop-blur-xl
                transition-colors
                dark:border-white/10
                dark:bg-[#171b23]/80
              "
            >
              {/* Selected files */}

              {selectedFiles.length > 0 && (
                <div className="mb-4 flex gap-3 overflow-x-auto pb-2">
                  {selectedFiles.map((file, index) => {
                    const isImage = file.type.startsWith("image/");

                    return (
                      <div key={index} className="relative ms-2 mt-2 shrink-0">
                        {isImage ? (
                          <img
                            src={URL.createObjectURL(file)}
                            alt=""
                            className="
                                h-15
                                w-15
                                rounded-xl
                                border
                                border-gray-200
                                object-cover
                                dark:border-white/10
                              "
                          />
                        ) : (
                          <div
                            className="
                                flex
                                h-20
                                w-32
                                flex-col
                                justify-center
                                rounded-xl
                                border
                                border-gray-200
                                bg-gray-100
                                px-3
                                dark:border-white/10
                                dark:bg-[#232936]
                              "
                          >
                            <span className="truncate text-sm text-gray-900 dark:text-white">
                              {file.name}
                            </span>

                            <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="
                              absolute
                              -right-2
                              -top-1
                              z-1
                              flex
                              h-4
                              w-4
                              items-center
                              justify-center
                              rounded-full
                              bg-gray-500
                              text-xs
                              text-white
                              hover:bg-red-600
                            "
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tags */}

              <div className="flex flex-wrap gap-2">
                {tags?.map((tag, index) => (
                  <div
                    key={index}
                    className="
                        flex
                        items-center
                        gap-2
                        rounded-full
                        border
                        border-cyan-500/30
                        bg-cyan-500/10
                        px-3
                        py-1
                      "
                  >
                    <span className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                      {tag}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setTags((prev) => prev.filter((_, i) => i !== index))
                      }
                      className="
                          rounded-full
                          p-0.5
                          text-cyan-500
                          transition
                          hover:bg-red-500
                          hover:text-white
                          dark:text-cyan-300
                        "
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <textarea
                ref={textareaRef}
                rows={1}
                value={message}
                onChange={handleMessageChange}
                onPaste={handlePaste}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();

                    e.currentTarget.form.requestSubmit();
                  }
                }}
                placeholder={t("Message AI Chat...")}
                className="
                  min-h-10
                  max-h-40
                  w-full
                  resize-none
                  overflow-y-auto
                  bg-transparent
                  py-1
                  text-sm
                  leading-5
                  text-gray-900
                  outline-none
                  placeholder:text-gray-400
                  dark:text-white
                  dark:placeholder:text-gray-500
                "
              />

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt,.zip"
                className="hidden"
                onChange={handleFileSelect}
              />

              <div className="mt-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-gray-100
                      text-gray-600
                      transition
                      hover:bg-gray-200
                      dark:bg-[#232936]
                      dark:text-gray-300
                      dark:hover:bg-[#2d3545]
                    "
                  >
                    <Paperclip size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setTags(["🖼️ Create Image"])}
                    className="
                      flex
                      h-11
                      shrink-0
                      items-center
                      gap-2
                      rounded-xl
                      bg-gray-100
                      px-3
                      text-gray-600
                      transition
                      hover:bg-gray-200
                      dark:bg-[#232936]
                      dark:text-gray-300
                      dark:hover:bg-[#2d3545]
                    "
                  >
                    <Image size={16} />

                    <span className="hidden text-xs lg:inline">
                      {t("Create image")}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTags(["🔍 Web Search"])}
                    className="
                      flex
                      h-11
                      shrink-0
                      items-center
                      gap-2
                      rounded-xl
                      bg-gray-100
                      px-3
                      text-gray-600
                      transition
                      hover:bg-gray-200
                      dark:bg-[#232936]
                      dark:text-gray-300
                      dark:hover:bg-[#2d3545]
                    "
                  >
                    <Globe size={16} />

                    <span className="hidden text-xs lg:inline">
                      {t("Search web")}
                    </span>
                  </button>
                </div>

                <div className="flex items-center">
                  {isSendDisable ? (
                    <button
                      type="button"
                      onClick={handleStopGenerating}
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-lg
                        bg-red-500/10
                        text-red-500
                        transition
                        hover:scale-110
                      "
                    >
                      <Square size={15} fill="currentColor" />
                    </button>
                  ) : message.trim() ? (
                    <button
                      type="submit"
                      disabled={isSendDisable}
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-lg
                        bg-blue-500
                        text-white
                        transition
                        hover:scale-110
                        hover:bg-blue-600
                      "
                    >
                      <SendHorizonal size={17} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={toggleListening}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                        isListening
                          ? "animate-pulse bg-red-500"
                          : "bg-blue-500 hover:bg-blue-600"
                      }`}
                    >
                      <Mic size={18} className="text-white" />
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* Normal Cards */}

          <div className="mt-8 grid w-full max-w-4xl grid-cols-1 gap-5 px-4 sm:grid-cols-2 xl:grid-cols-3">
            {["Smart Budget", "Analytics", "Spending"].map((item) => (
              <div
                key={item}
                className="
                  rounded-2xl
                  border
                  border-gray-200
                  bg-white
                  p-5
                  shadow-sm
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:border-blue-500
                  dark:border-white/10
                  dark:bg-[#171b23]/80
                "
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {t(item)}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                  {t("AI powered assistant for {industry}.", {
                    industry: t(item).toLowerCase(),
                  })}
                </p>
              </div>
            ))}
          </div>
        </>
      ) : clientConfig === null ? (
        // Guest user only: Chatbot unavailable modal
        <ClientNotFound />
      ) : isClientChatbot ? (
        // Client chatbot: Client Welcome Page
        <>
          {/* Client Heading */}

          <div className="mt-8 px-4 text-center sm:mt-10 lg:mt-12">
            <h1
              className="
                px-2
                text-2xl
                font-bold
                leading-tight
                tracking-tight
                text-gray-900
                sm:text-4xl
                md:text-5xl
                lg:text-6xl
                dark:text-white
              "
            >
              <span
                className="
                  bg-linear-to-r
                  from-cyan-400
                  to-blue-500
                  bg-clip-text
                  text-transparent
                "
              >
                {chatbotName}
              </span>
            </h1>

            <p
              className="
                mx-auto
                mt-3
                max-w-2xl
                px-2
                text-sm
                leading-6
                text-gray-600
                sm:text-base
                md:text-lg
                dark:text-gray-400
              "
            >
              {clientConfig?.businessName
                ? t("Ask anything about {business}", {
                    business: clientConfig.businessName,
                  })
                : t("How can I help you today?")}
            </p>
          </div>

          {/* Client Input */}

          <div className="mt-8 w-full max-w-4xl px-3 sm:mt-10 sm:px-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isSendDisable) return;
                handleSend();
              }}
              className="
                w-full
                rounded-3xl
                border
                border-gray-200
                bg-white/90
                p-3
                shadow-xl
                backdrop-blur-xl
                sm:p-4
                dark:border-white/10
                dark:bg-[#171b23]/80
              "
            >
              {/* Selected Files */}

              {selectedFiles.length > 0 && (
                <div className="mb-4 flex gap-3 overflow-x-auto pb-2 scroll-auto">
                  {selectedFiles.map((file, index) => {
                    const isImage = file.type.startsWith("image/");

                    return (
                      <div key={index} className="relative ms-2 mt-2 shrink-0">
                        {isImage ? (
                          <img
                            src={URL.createObjectURL(file)}
                            alt=""
                            className="
                              h-15
                              w-15
                              rounded-xl
                              border
                              border-gray-200
                              object-cover
                              dark:border-white/10
                            "
                          />
                        ) : (
                          (() => {
                            const FileIcon = getFileIcon(file);

                            return (
                              <div
                                className="
                                  flex
                                  h-14
                                  w-32
                                  items-center
                                  gap-3
                                  rounded-xl
                                  border
                                  border-gray-200
                                  bg-gray-100
                                  px-3
                                  dark:border-white/10
                                  dark:bg-[#232936]
                                "
                              >
                                {/* File Icon */}
                                <div
                                  className="
                                    flex
                                    h-10
                                    w-10
                                    shrink-0
                                    items-center
                                    justify-center
                                    rounded-lg
                                    bg-white
                                    text-gray-500
                                    dark:bg-[#171b23]
                                    dark:text-gray-300
                                  "
                                >
                                  <FileIcon size={22} />
                                </div>

                                {/* File Info */}
                                <div className="min-w-0">
                                  <span
                                    className="
                                      block
                                      truncate
                                      text-sm
                                      font-medium
                                      text-gray-900
                                      dark:text-white
                                    "
                                  >
                                    {file.name}
                                  </span>

                                  <span
                                    className="
                                      mt-1
                                      block
                                      text-xs
                                      text-gray-500
                                      dark:text-gray-400
                                    "
                                  >
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                  </span>
                                </div>
                              </div>
                            );
                          })()
                        )}

                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="
                              absolute
                              -right-2
                              -top-1
                              z-1
                              flex
                              h-4
                              w-4
                              items-center
                              justify-center
                              rounded-full
                              bg-gray-500
                              text-xs
                              text-white
                              hover:bg-red-600
                            "
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tags */}

              <div className="flex flex-wrap gap-2">
                {tags?.map((tag, index) => (
                  <div
                    key={index}
                    className="
                        flex
                        items-center
                        gap-2
                        rounded-full
                        border
                        border-cyan-500/30
                        bg-cyan-500/10
                        px-3
                        py-1
                      "
                  >
                    <span
                      className="
                          text-sm
                          font-semibold
                          text-cyan-600
                          dark:text-cyan-400
                        "
                    >
                      {tag}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setTags((prev) => prev.filter((_, i) => i !== index))
                      }
                      className="
                          rounded-full
                          p-0.5
                          text-cyan-500
                          transition
                          hover:bg-red-500
                          hover:text-white
                          dark:text-cyan-300
                        "
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Textarea */}

              <textarea
                ref={textareaRef}
                rows={1}
                value={message}
                onChange={handleMessageChange}
                onPaste={handlePaste}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();

                    e.currentTarget.form.requestSubmit();
                  }
                }}
                placeholder={
                  clientConfig?.businessName
                    ? t("Ask {business} anything...", {
                        business: clientConfig.businessName,
                      })
                    : t("Ask anything...")
                }
                className="
                  min-h-10
                  max-h-40
                  w-full
                  resize-none
                  overflow-y-auto
                  bg-transparent
                  py-1
                  text-sm
                  leading-5
                  text-gray-900
                  outline-none
                  placeholder:text-gray-400
                  dark:text-white
                  dark:placeholder:text-gray-500
                "
              />

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt,.zip"
                className="hidden"
                onChange={handleFileSelect}
              />
              {/* <div className="mt-2 flex items-center justify-between border-t border-gray-200/80 pt-2 dark:border-white/10">
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  Maximum 200 characters
                </span>

                <span
                  className={`text-xs font-medium tabular-nums transition-colors ${
                    message.length >= 200
                      ? "text-red-500 dark:text-red-400"
                      : message.length >= 180
                        ? "text-amber-500 dark:text-amber-400"
                        : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {message.length}/200
                </span>
              </div> */}
              {/* Bottom */}

              <div className="mt-4 flex items-center justify-between gap-2 sm:mt-5 sm:gap-3">
                <div
                  className="flex
                    min-w-0
                    flex-1
                    items-center
                    gap-2
                    overflow-x-auto
                    whitespace-nowrap
                    pb-1
                  "
                >
                  {/* Attachment */}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-gray-100
                      text-gray-600
                      transition
                      hover:bg-gray-200
                      dark:bg-[#232936]
                      dark:text-gray-300
                      dark:hover:bg-[#2d3545]
                    "
                  >
                    <Paperclip size={16} />
                  </button>

                  {/* Create Image */}

                  <button
                    type="button"
                    onClick={() => setTags(["🖼️ Create Image"])}
                    className="
                      flex
                      h-11
                      shrink-0
                      items-center
                      gap-2
                      rounded-xl
                      bg-gray-100
                      px-3
                      text-gray-600
                      transition
                      hover:bg-gray-200
                      dark:bg-[#232936]
                      dark:text-gray-300
                      dark:hover:bg-[#2d3545]
                    "
                  >
                    <Image size={16} />

                    <span className="hidden text-xs lg:inline">
                      {t("Create image")}
                    </span>
                  </button>

                  {/* Search */}

                  <button
                    type="button"
                    onClick={() => setTags(["🔍 Web Search"])}
                    className="
                      flex
                      h-11
                      shrink-0
                      items-center
                      gap-2
                      rounded-xl
                      bg-gray-100
                      px-3
                      text-gray-600
                      transition
                      hover:bg-gray-200
                      dark:bg-[#232936]
                      dark:text-gray-300
                      dark:hover:bg-[#2d3545]
                    "
                  >
                    <Globe size={16} />

                    <span className="hidden text-xs lg:inline">
                      {t("Search web")}
                    </span>
                  </button>
                </div>

                <div className="flex items-center">
                  {isSendDisable ? (
                    <button
                      type="button"
                      onClick={handleStopGenerating}
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-lg
                        bg-red-500/10
                        text-red-500
                        shadow-[0_0_15px_rgba(239,68,68,0.25)]
                        transition
                        hover:scale-110
                        hover:bg-red-500/20
                        dark:text-red-400
                      "
                    >
                      <Square size={15} fill="currentColor" />
                    </button>
                  ) : message.trim() ? (
                    <button
                      type="submit"
                      disabled={isSendDisable}
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-lg
                        bg-blue-500
                        text-white
                        shadow-[0_0_15px_rgba(99,102,241,0.4)]
                        transition
                        hover:scale-110
                        hover:bg-blue-600
                      "
                    >
                      <SendHorizonal size={17} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={toggleListening}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-300 ${
                        isListening
                          ? "animate-pulse bg-red-500 shadow-[0_0_35px_red]"
                          : "bg-blue-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:scale-110 hover:bg-blue-600"
                      }`}
                    >
                      <Mic size={18} className="text-white" />
                    </button>
                  )}
                </div>
              </div>
            </form>
            <div className="mt-2 flex items-center justify-between dark:border-white/10">
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {t("Maximum 500 characters")}
              </span>

              <span
                className={`text-xs font-medium tabular-nums transition-colors ${
                  message.length > 500
                    ? "text-red-500 dark:text-red-400"
                    : message.length >= 450
                      ? "text-amber-500 dark:text-amber-400"
                      : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {message.length}/500
              </span>
            </div>
          </div>

          <div className="mt-6 w-full max-w-4xl px-4">
            {clientConfigLoading ? (
              <div className="flex items-center justify-center gap-2 py-5 text-sm text-gray-500 dark:text-gray-400">
                <div
                  className="
                    h-4
                    w-4
                    animate-spin
                    rounded-full
                    border-2
                    border-gray-300
                    border-t-cyan-500
                    dark:border-gray-600
                    dark:border-t-cyan-400
                  "
                />

                <span>{t("Loading questions...")}</span>
              </div>
            ) : predefinedQuestions.length > 0 ? (
              <div>
                <p className="mb-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t("You can ask")}
                </p>

                <div className="flex flex-wrap justify-center gap-2">
                  {predefinedQuestions.map((item) => (
                    <button
                      key={item._id}
                      type="button"
                      disabled={isSendDisable}
                      onClick={() => handlePredefinedQuestion(item.question)}
                      className="
                          rounded-xl
                          border
                          border-gray-200
                          bg-white
                          px-4
                          py-2.5
                          text-left
                          text-xs
                          font-medium
                          text-gray-700
                          shadow-sm
                          transition-all
                          hover:-translate-y-0.5
                          hover:border-cyan-400
                          hover:bg-cyan-50
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                          dark:border-white/10
                          dark:bg-[#161f2d]
                          dark:text-gray-300
                          dark:hover:border-cyan-400
                          dark:hover:bg-cyan-400/10
                        "
                    >
                      {item.question}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {!clientConfigLoading && welcomeMessage && (
            <div className="mt-6 w-full max-w-3xl px-4 text-center">
              <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                {welcomeMessage}
              </p>
            </div>
          )}
        </>
      ) : (
        // Guest user with valid clientConfig
        <></>
      )}
      {!profileDetails?.role && (
        <WelcomeUserModal
          isOpen={showWelcomeModal}
          onClose={() => setShowWelcomeModal(false)}
          clientKey={clientKey}
          guestId={guestId}
          onSuccess={handleUserSuccess}
        />
      )}
    </div>
  );
}
