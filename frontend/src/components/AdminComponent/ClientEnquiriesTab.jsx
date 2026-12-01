import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import {
  useClientEnquiries,
  useDeleteClientEnquiry,
  useUpdateClientEnquiry,
} from "../../hooks/Admin/useClientEnquiries";
import AdminAddClientModal from "./AdminAddClientModal";
import ConfirmModal from "../ClientComponent/ConfirmModal";
import Pagination from "../common/Pagination";
import CustomSelect from "../../components/common/CustomSelect";

const PAGE_SIZE = 8;
const enquiryStatuses = ["new", "contacted", "converted", "closed"];

export default function ClientEnquiriesTab() {
  const { t, language } = useLanguage();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [enquiryToDelete, setEnquiryToDelete] = useState(null);
  const [actionError, setActionError] = useState("");

  const query = useClientEnquiries({
    page,
    limit: PAGE_SIZE,
    search: searchValue,
    status: statusFilter,
  });
  const { mutateAsync: updateStatus, isPending: isUpdatingStatus } =
    useUpdateClientEnquiry();
  const { mutateAsync: deleteEnquiry, isPending: isDeleting } =
    useDeleteClientEnquiry();

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchValue(search.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const enquiries = query.data?.enquiries || [];
  const pagination = query.data?.pagination;
  const summary = query.data?.summary || {};
  const totalPages = pagination?.totalPages || 0;
  const initialValues = useMemo(() => {
    if (!selectedEnquiry) return null;
    return {
      fullName: selectedEnquiry.name,
      email: selectedEnquiry.email,
      businessName: selectedEnquiry.businessName,
      businessDescription: selectedEnquiry.description,
      contact: {
        phone: `+91 ${selectedEnquiry.mobile}`,
        email: selectedEnquiry.email,
      },
    };
  }, [selectedEnquiry]);

  const formattedDate = (date) => {
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) return "";
    return new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(value);
  };

  const handleStatusChange = async (enquiryId, status) => {
    setActionError("");
    try {
      await updateStatus({ enquiryId, status });
    } catch {
      setActionError(t("Failed to update enquiry status."));
    }
  };

  const handleDelete = async () => {
    if (!enquiryToDelete?._id) return;
    setActionError("");
    try {
      await deleteEnquiry(enquiryToDelete._id);
      setEnquiryToDelete(null);
      if (enquiries.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      }
    } catch {
      setActionError(t("Failed to delete enquiry."));
      setEnquiryToDelete(null);
    }
  };

  const handleClientCreated = async () => {
    if (!selectedEnquiry?._id) return;
    try {
      await updateStatus({
        enquiryId: selectedEnquiry._id,
        status: "converted",
      });
    } catch {
      setActionError(
        t("Client created, but enquiry status could not be updated."),
      );
    }
    setSelectedEnquiry(null);
  };

  return (
    <section className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total enquiries" value={summary.total || 0} />
        <SummaryCard label="New enquiries" value={summary.new || 0} />
        <SummaryCard label="Contacted" value={summary.contacted || 0} />
        <SummaryCard label="Converted" value={summary.converted || 0} />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-3 dark:border-white/10 dark:bg-[#11151d] sm:flex-row sm:items-center sm:p-4">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 dark:border-white/10 dark:bg-white/3">
          <Search size={16} className="shrink-0 text-gray-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("Search name, email or request...")}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400 dark:text-white"
          />
        </label>

        <div className="flex gap-2">
          <CustomSelect
            name="enquiry-status-filter"
            label={t("Filter enquiries by status")}
            labelClassName="sr-only"
            size="md"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            className="min-w-0 flex-1 sm:w-44 sm:flex-none"
            options={[
              { value: "all", label: t("All enquiry statuses") },
              ...enquiryStatuses.map((status) => ({
                value: status,
                label: t(status[0].toUpperCase() + status.slice(1)),
              })),
            ]}
          />

          <button
            type="button"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
          >
            <RefreshCw
              size={15}
              className={query.isFetching ? "animate-spin" : ""}
            />
            <span className="hidden sm:inline">{t("Refresh")}</span>
          </button>
        </div>
      </div>

      {actionError && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
        >
          {actionError}
        </p>
      )}

      {query.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          {t(query.error?.message || "Failed to load client enquiries.")}
        </div>
      )}

      {query.isLoading ? (
        <div className="grid gap-3 xl:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-52 animate-pulse rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#11151d]"
            />
          ))}
        </div>
      ) : query.isError ? null : enquiries.length ? (
        <div className="grid gap-3 xl:grid-cols-2">
          {enquiries.map((enquiry) => (
            <article
              key={enquiry._id}
              className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md dark:border-white/10 dark:bg-[#11151d] dark:hover:border-blue-500/30 sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                    <UserRound size={20} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-gray-900 dark:text-white">
                      {enquiry.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
                      {enquiry.businessName}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-gray-500 dark:text-gray-400">
                      <CalendarDays size={13} />
                      {formattedDate(enquiry.createdAt)}
                    </p>
                  </div>
                </div>
                <CustomSelect
                  name={`enquiry-status-${enquiry._id}`}
                  label={t("Update enquiry status")}
                  labelClassName="sr-only"
                  size="sm"
                  value={enquiry.status}
                  disabled={isUpdatingStatus}
                  onChange={(event) =>
                    handleStatusChange(enquiry._id, event.target.value)
                  }
                  className="sm:w-36"
                  options={enquiryStatuses.map((status) => ({
                    value: status,
                    label: t(status[0].toUpperCase() + status.slice(1)),
                  }))}
                />
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <a
                  href={`mailto:${enquiry.email}`}
                  className="flex min-w-0 items-center gap-2 text-sm text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Mail size={15} className="shrink-0" />
                  <span className="truncate">{enquiry.email}</span>
                </a>
                <a
                  href={`tel:+91${enquiry.mobile}`}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:underline dark:text-gray-300"
                >
                  <Phone size={15} className="shrink-0" />
                  +91 {enquiry.mobile}
                </a>
              </div>

              <div className="mt-4 rounded-xl bg-gray-50 p-3 dark:bg-white/3">
                <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <Building2 size={14} className="text-blue-500" />
                  {t("Business / Requirements")}
                </div>
                <p className="max-h-28 overflow-y-auto whitespace-pre-wrap wrap-break-word text-sm leading-6 text-gray-600 dark:text-gray-400">
                  {enquiry.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                {enquiry.status !== "converted" && (
                  <button
                    type="button"
                    onClick={() => setSelectedEnquiry(enquiry)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Plus size={14} />
                    {t("Create client")}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEnquiryToDelete(enquiry)}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-white/10 dark:text-red-400 dark:hover:bg-red-500/10"
                >
                  <Trash2 size={14} />
                  {t("Delete")}
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center dark:border-white/10 dark:bg-[#11151d]">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
            <Building2 size={22} />
          </span>
          <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">
            {t("No client enquiries yet")}
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {t("New client requests from the landing page will appear here.")}
          </p>
        </div>
      )}

      <Pagination
        page={pagination?.page || page}
        totalPages={totalPages}
        total={pagination?.total || 0}
        currentCount={enquiries.length}
        isFetching={query.isFetching}
        onPrevious={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
        onNext={() =>
          setPage((currentPage) =>
            Math.max(1, Math.min(totalPages || 1, currentPage + 1)),
          )
        }
      />

      <AdminAddClientModal
        isOpen={Boolean(selectedEnquiry)}
        initialValues={initialValues}
        onClose={() => setSelectedEnquiry(null)}
        onSuccess={handleClientCreated}
      />

      <ConfirmModal
        isOpen={Boolean(enquiryToDelete)}
        title={t("Delete enquiry?")}
        message={t("This enquiry will be permanently removed.")}
        confirmText={t("Delete")}
        cancelText={t("Cancel")}
        loading={isDeleting}
        onCancel={() => {
          if (!isDeleting) setEnquiryToDelete(null);
        }}
        onConfirm={handleDelete}
      />
    </section>
  );
}

function SummaryCard({ label, value }) {
  const { t } = useLanguage();
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#11151d]">
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
        {t(label)}
      </p>
      <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}
