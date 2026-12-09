import { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  MessageSquare,
  Users,
  Clock3,
  CircleCheck,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Globe,
  Smartphone,
  Monitor,
  Star,
  Bot,
  RefreshCw,
  Activity,
  Zap,
  LoaderCircle,
} from "lucide-react";
import CustomSelect from "../../components/common/CustomSelect";
import {
  useAnalyticsOverview,
  useConversationsChart,
  useConversationSources,
  usePopularTopics,
  useUsageAnalytics,
  useUserActivity,
  useUserSatisfaction,
} from "../../hooks/Client/useUsageAnalytics";
import { useSelector } from "react-redux";
import { useLanguage } from "../../context/LanguageContext";
import clientScreens from "../../context/translations/clientScreens";

// Demo data: replace with your analytics API response.
const topics = [
  { name: "Product Information", count: 320, color: "bg-blue-500" },
  { name: "Pricing & Plans", count: 280, color: "bg-violet-500" },
  { name: "Order Status", count: 190, color: "bg-blue-500" },
  { name: "Returns & Refunds", count: 150, color: "bg-emerald-500" },
  { name: "Other Queries", count: 120, color: "bg-amber-500" },
];

function Card({ children, className = "" }) {
  return (
    <section
      className={`rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-colors dark:border-white/10 dark:bg-[#171b23] sm:p-5 ${className}`}
    >
      {children}
    </section>
  );
}

const UsageCard = ({
  title,
  description,
  icon: Icon,
  used,
  limit,
  unit,
  color = "blue",
  translate,
}) => {
  const percentage = limit > 0 ? Math.min((used / limit) * 100, 100) : 0;

  const remaining = Math.max(limit - used, 0);

  const colors = {
    blue: {
      icon: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      bar: "bg-blue-600 dark:bg-blue-500",
      badge: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    },
    violet: {
      icon: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      bar: "bg-violet-600 dark:bg-violet-500",
      badge:
        "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
    },
    emerald: {
      icon: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      bar: "bg-emerald-600 dark:bg-emerald-500",
      badge:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
  };

  const theme = colors[color];

  const formatNumber = (number) =>
    new Intl.NumberFormat("en-IN").format(number);

  return (
    <div
      className="
        min-w-0 rounded-2xl border border-gray-200
        bg-white p-4 shadow-sm transition
        hover:shadow-md sm:p-5
        dark:border-white/10 dark:bg-[#171b23]
      "
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${theme.icon}`}
          >
            <Icon size={21} />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              {title}
            </h3>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {description}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-lg px-2 py-1 text-xs font-semibold ${theme.badge}`}
        >
          {percentage.toFixed(0)}%
        </span>
      </div>

      {/* Usage */}
      <div className="mt-6">
        <div className="flex flex-wrap items-baseline gap-1.5">
          <span className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-xl">
            {formatNumber(used)}
          </span>

          <span className="text-sm text-gray-400 dark:text-gray-500">
            / {formatNumber(limit)} {unit}
          </span>
        </div>

        {/* Progress */}
        <div
          className="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-white/10"
          role="progressbar"
          aria-label={translate("{title} usage", { title })}
          aria-valuenow={Math.round(percentage)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${theme.bar}`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {translate("Used this billing period")}
          </span>

          <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">
            {formatNumber(remaining)} {translate("left")}
          </span>
        </div>
      </div>
    </div>
  );
};

function SectionHeading({ icon: Icon, title, action }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3 ">
      <div className="flex min-w-0 items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          <Icon size={19} />
        </div>
        <h2 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
          {title}
        </h2>
      </div>
      <div>{action}</div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  change,
  positive = true,
  icon: Icon,
  iconClass,
  description,
  translate,
}) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
            {value}
          </p>
        </div>
        <div className={`rounded-xl p-3 ${iconClass}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
            positive
              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
          }`}
        >
          {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {change}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {description || translate("vs previous period")}
        </span>
      </div>
    </Card>
  );
}

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  backgroundColor: "#ffffff",
  color: "#0f172a",
  fontSize: 12,
};

export default function Analytics() {
  const { t, language } = useLanguage();
  const translate = (key, values = {}) => {
    const translated = t(key);
    const text =
      translated === key && language === "hi"
        ? clientScreens[key] || key
        : translated;
    return Object.entries(values).reduce(
      (result, [name, value]) => result.replaceAll(`{${name}}`, value),
      text,
    );
  };
  const [dateRange, setDateRange] = useState("7");
  const [chartMode, setChartMode] = useState("conversations");
  const [search, setSearch] = useState("");
  const { client, loading } = useSelector(
    (state) => state?.ClientReducer?.clientSlice || {},
  );

  const {
    data: usageAnalyticsResponse,
    isLoading,
    isFetching,
    isError,
    error,
    status,
    fetchStatus,
  } = useUsageAnalytics(Boolean(client?.active_plan));

  const usage = usageAnalyticsResponse?.data?.data?.usage || {};

  const analyticsEnabled = Boolean(client?.active_plan);
  const overviewQuery = useAnalyticsOverview(dateRange, analyticsEnabled);
  const conversationsQuery = useConversationsChart(
    dateRange,
    chartMode,
    analyticsEnabled,
  );
  const activityQuery = useUserActivity(dateRange, analyticsEnabled);
  const sourcesQuery = useConversationSources(dateRange, analyticsEnabled);
  const topicsQuery = usePopularTopics(dateRange, analyticsEnabled);
  const satisfactionQuery = useUserSatisfaction(dateRange, analyticsEnabled);

  // Refresh all analytics APIs together
  const analyticsQueries = [
    overviewQuery,
    conversationsQuery,
    activityQuery,
    sourcesQuery,
    topicsQuery,
    satisfactionQuery,
  ];
  const isAnalyticsFetching = analyticsQueries.some(
    (query) => query.isFetching,
  );

  const isAnalyticsLoading = analyticsQueries.some((query) => query.isLoading);

  const refreshAnalytics = () => {
    return Promise.all(analyticsQueries.map((query) => query.refetch()));
  };

  // API response normalizer
  const getPayload = (response) =>
    response?.data?.data ?? response?.data ?? response ?? {};

  const getArray = (response) => {
    const payload = getPayload(response);
    if (Array.isArray(payload)) return payload;

    return (
      payload?.data ||
      payload?.items ||
      payload?.results ||
      payload?.chartData ||
      []
    );
  };

  // API data
  const overview = getPayload(overviewQuery.data);
  const chartData = getArray(conversationsQuery.data);
  const activityData = getArray(activityQuery.data);
  const rawSources = getArray(sourcesQuery.data);
  const totalConversation = getPayload(sourcesQuery);
  const topics = getArray(topicsQuery.data);
  const satisfaction = getPayload(satisfactionQuery.data);

  // Overview data
  const formatNumber = (value) =>
    new Intl.NumberFormat("en-IN").format(Number(value || 0));

  const formatResponseTime = (value) => {
    const time = Number(value || 0);

    return time >= 1000
      ? `${(time / 1000).toFixed(2)}s`
      : `${time.toFixed(0)}ms`;
  };

  const calculatePercentageChange = (current, previous) => {
    current = Number(current || 0);
    previous = Number(previous || 0);

    if (previous === 0) {
      if (current === 0) return 0;
      return 100;
    }

    return Number((((current - previous) / previous) * 100).toFixed(1));
  };

  const conversationChange = calculatePercentageChange(
    overview?.comparison?.conversations?.current,
    overview?.comparison?.conversations?.previous,
  );

  const userChange = calculatePercentageChange(
    overview?.comparison?.uniqueUsers?.current,
    overview?.comparison?.uniqueUsers?.previous,
  );

  const responseTimeChange = calculatePercentageChange(
    overview?.comparison?.avgResponseTime?.current,
    overview?.comparison?.avgResponseTime?.previous,
  );

  const resolutionChange = calculatePercentageChange(
    overview?.comparison?.resolutionRate?.current,
    overview?.comparison?.resolutionRate?.previous,
  );

  const metrics = [
    {
      title: translate("Total Conversations"),
      value: formatNumber(overview?.totalConversations),
      change: conversationChange,
      positive: conversationChange >= 0,
      icon: MessageSquare,
      iconClass:
        "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    },
    {
      title: translate("Unique Users"),
      value: formatNumber(overview?.uniqueUsers),
      change: userChange,
      positive: userChange >= 0,
      icon: Users,
      iconClass:
        "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
    },
    {
      title: translate("Avg. Response Time"),
      value: formatResponseTime(overview?.avgResponseTime),
      change: responseTimeChange,
      positive: responseTimeChange <= 0,
      icon: Clock3,
      iconClass:
        "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-500/15 dark:text-fuchsia-400",
    },
    {
      title: translate("Resolution Rate"),
      value: `${Number(overview?.resolutionRate ?? 0).toFixed(1)}%`,
      change: resolutionChange,
      positive: resolutionChange >= 0,
      icon: CircleCheck,
      iconClass:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    },
  ];

  // Sources: API data ko chart ke format mein convert karo
  const sourceColors = {
    website: "#6366f1",
    widget: "#3b82f6",
    mobile_app: "#10b981",
    "mobile app": "#10b981",
    other: "#f59e0b",
  };
  const sourceData = rawSources.map((item) => {
    const name = item.name.replace("_", " ") || translate("Other");
    return {
      name,
      value: Number(item.count ?? 0),
      color: item.color || sourceColors[name.toLowerCase()] || "#94a3b8",
      percentage: item.value || 0,
    };
  });

  // Satisfaction API data
  const ratingDistribution = satisfaction?.ratingDistribution || [];
  const totalReviews = satisfaction?.totalReviews ?? 0;
  const averageRating = satisfaction?.averageRating ?? 0;

  const UserActivityTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const newUsers =
      payload.find((item) => item.dataKey === "newUsers")?.value || 0;
    const returningUsers =
      payload.find((item) => item.dataKey === "returningUsers")?.value || 0;
    const total = newUsers + returningUsers;
    return (
      <div className="min-w-47.5 rounded-xl border border-gray-200 bg-white p-3 shadow-xl dark:border-white/10 dark:bg-[#202631]">
        <p className="mb-3 text-xs font-semibold text-gray-500 dark:text-gray-400">
          {label}
        </p>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
              <span className="text-xs text-gray-600 dark:text-gray-300">
                {translate("New Users")}
              </span>
            </div>

            <span className="text-sm font-bold text-gray-900 dark:text-white">
              {Number(newUsers).toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex items-center justify-between gap-5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
              <span className="text-xs text-gray-600 dark:text-gray-300">
                {translate("Returning")}
              </span>
            </div>

            <span className="text-sm font-bold text-gray-900 dark:text-white">
              {Number(returningUsers).toLocaleString("en-IN")}
            </span>
          </div>

          <div className="border-t border-gray-200 pt-2 dark:border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {translate("Total Users")}
              </span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {Number(total).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isAnalyticsLoading) {
    return (
      <div
      className="flex h-full w-full items-center justify-center"
      aria-label={translate("Loading analytics...")}
      >
      <LoaderCircle size={40} className="animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-full w-full text-gray-900 dark:text-white">
      <div className="w-full space-y-6">
        {/* Page heading */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row xl:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div
                className="
                  flex h-10 w-10
                  items-center justify-center
                  rounded-xl
                  bg-blue-500/10
                  text-blue-500
                "
              >
                <Activity size={21} />
              </div>

              <div>
                <h1
                  className="
                    text-xl font-semibold
                    text-gray-900
                    dark:text-white
                  "
                >
                  {translate("Analytics")}
                </h1>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {translate(
                    "Track chatbot performance and understand your users.",
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <CustomSelect
                size="sm"
                // label="Business Status"
                name={"filter"}
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                options={[
                  {
                    value: "7",
                    label: translate("Last 7 days"),
                  },
                  {
                    value: "30",
                    label: translate("Last 30 days"),
                  },
                  {
                    value: "90",
                    label: translate("Last 90 days"),
                  },
                ]}
                placeholder={translate("Select status")}
                required
                icon={true}
              />
            </div>
            <button
              type="button"
              onClick={() => refreshAnalytics()}
              disabled={isAnalyticsFetching}
              className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-gray-200
              hover:border-gray-300
              bg-white
              px-4 py-2.5
              text-sm
              font-medium
              text-gray-700
              transition-all
              hover:bg-gray-50
              disabled:cursor-not-allowed
              disabled:opacity-50
              dark:border-white/8
              dark:bg-[#171b23]
              dark:text-gray-300
              dark:hover:bg-white/4
              dark:hover:border-white/20
            "
            >
              <RefreshCw
                size={16}
                className={isAnalyticsFetching ? "animate-spin" : ""}
              />
              {translate("Refresh")}
            </button>
          </div>
        </header>

        {/* Informational banner */}
        <div className="flex items-start gap-3 rounded-2xl border border-indigo-100 bg-linear-to-r from-indigo-50 to-violet-50 p-4 dark:border-indigo-500/20 dark:from-indigo-500/10 dark:to-violet-500/10">
          <Sparkles
            size={20}
            className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
          />
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">
              {translate("Your chatbot performance at a glance")}
            </p>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {translate(
                "Review conversations, response speed, popular topics and user activity from one dashboard.",
              )}
            </p>
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard key={metric.title} {...metric} translate={translate} />
          ))}
        </div>

        <div
          className="
            rounded-2xl
            border border-gray-200
            bg-white
            p-5
            shadow-sm
            dark:border-white/10
            dark:bg-[#171b23]
          "
        >
          <h2 className="text-base font-semibold">
            {translate("Usage Analytics")}
          </h2>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {translate("Track your Gemini API usage and plan limits.")}
          </p>

          {/* Usage Cards */}
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <UsageCard
              title={translate("Gemini Tokens")}
              description={translate("Total token consumption")}
              icon={Zap}
              used={usage?.tokens?.used ?? 0}
              limit={usage?.tokens?.limit ?? 0}
              unit={translate("tokens")}
              color="blue"
              translate={translate}
            />

            <UsageCard
              title={translate("Conversations")}
              description={translate("Conversations created")}
              icon={MessageSquare}
              used={usage?.conversations?.used ?? 0}
              limit={usage?.conversations?.limit ?? 0}
              unit={translate("conversations")}
              color="violet"
              translate={translate}
            />

            <UsageCard
              title={translate("AI Responses")}
              description={translate("Responses generated")}
              icon={Bot}
              used={usage?.aiResponses?.used ?? 0}
              limit={usage?.aiResponses?.limit ?? 0}
              unit={translate("responses")}
              color="emerald"
              translate={translate}
            />
          </div>

          {/* Bottom Summary */}
          <div
            className="
      mt-5 flex items-start gap-3 rounded-xl
      border border-gray-200 bg-gray-50 p-3.5
      dark:border-white/10 dark:bg-white/3
    "
          >
            <TrendingUp
              size={18}
              className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
            />

            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                {translate("Usage summary")}
              </p>

              <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                {translate(
                  "You have used {tokens}% of your token quota, {conversations}% of your conversation quota and {responses}% of your AI response quota.",
                  {
                    tokens:
                      usage?.tokens?.limit > 0
                        ? (
                            (usage.tokens.used / usage.tokens.limit) *
                            100
                          ).toFixed(1)
                        : "0.0",
                    conversations:
                      usage?.conversations?.limit > 0
                        ? (
                            (usage.conversations.used /
                              usage.conversations.limit) *
                            100
                          ).toFixed(0)
                        : "0",
                    responses:
                      usage?.aiResponses?.limit > 0
                        ? (
                            (usage.aiResponses.used / usage.aiResponses.limit) *
                            100
                          ).toFixed(0)
                        : "0",
                  },
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Main charts */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
          <Card className="xl:col-span-3">
            <SectionHeading
              icon={MessageSquare}
              title={translate("Conversations Overview")}
              action={
                <CustomSelect
                  size="sm"
                  // label="Business Status"
                  value={chartMode}
                  onChange={(e) => setChartMode(e.target.value)}
                  options={[
                    {
                      value: "conversations",
                      label: translate("Conversations"),
                    },
                    {
                      value: "users",
                      label: translate("Unique users"),
                    },
                  ]}
                  placeholder={translate("Select status")}
                  // error={errors.accountStatus?.message}
                  required
                  icon={false}
                />
              }
            />

            <div className="mb-4 flex flex-wrap gap-4 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                {translate("Total Conversations")}
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                {translate("Unique Users")}
              </span>
            </div>

            <div className="h-70 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="conversationGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#6366f1"
                        stopOpacity={0.25}
                      />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient
                      id="usersGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#94a3b8"
                    strokeOpacity={0.2}
                  />

                  <XAxis
                    dataKey="day"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    dy={8}
                  />

                  <YAxis
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [value.toLocaleString(), ""]}
                  />

                  <Area
                    type="monotone"
                    dataKey={
                      chartMode === "conversations" ? "conversations" : "users"
                    }
                    name={
                      chartMode === "conversations"
                        ? translate("Conversations")
                        : translate("Unique Users")
                    }
                    stroke="#6366f1"
                    strokeWidth={3}
                    fill="url(#conversationGradient)"
                    activeDot={{ r: 5 }}
                  />

                  {chartMode === "conversations" && (
                    <Area
                      type="monotone"
                      dataKey="users"
                      name={translate("Unique Users")}
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fill="url(#usersGradient)"
                      activeDot={{ r: 4 }}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="xl:col-span-2">
            <SectionHeading
              icon={Users}
              title={translate("User Activity")}
            />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {translate("New and returning users activity")}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  {translate("New Users")}
                </span>

                <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                  {translate("Returning")}
                </span>
              </div>
            </div>

            <div className="h-75 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activityData}
                  margin={{ top: 12, right: 10, left: -18, bottom: 0 }}
                  // barGap={8}
                  barCategoryGap="25%"
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#94a3b8"
                    strokeOpacity={0.15}
                  />

                  <XAxis
                    dataKey="day"
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={12}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={8}
                    width={40}
                  />

                  <Tooltip
                    content={<UserActivityTooltip />}
                    cursor={{
                      fill: "#94a3b8",
                      fillOpacity: 0.08,
                      radius: 8,
                    }}
                    isAnimationActive={false}
                    wrapperStyle={{
                      outline: "none",
                      zIndex: 50,
                      pointerEvents: "none",
                    }}
                  />

                  <Bar
                    dataKey="newUsers"
                    name={translate("New Users")}
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                    animationDuration={900}
                    activeBar={{
                      fill: "#818cf8",
                      stroke: "#a5b4fc",
                      strokeWidth: 1,
                    }}
                  />

                  <Bar
                    dataKey="returningUsers"
                    name={translate("Returning Users")}
                    fill="#60a5fa"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                    animationDuration={900}
                    activeBar={{
                      fill: "#38bdf8",
                      stroke: "#7dd3fc",
                      strokeWidth: 1,
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Insights row */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* <Card>
            <SectionHeading
              icon={Flame}
              title={translate("Popular Topics")}
              action={
                <span className="text-xs font-medium text-gray-400">
                  {translate("Top 5")}
                </span>
              }
            />

            <div className="space-y-5">
              {topics.map((topic, index) => (
                <div key={topic.name}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-semibold text-gray-500 dark:bg-[#0f131a]">
                        {index + 1}
                      </span>
                      <span className="truncate text-sm font-medium text-gray-700 dark:text-gray-300">
                        {topic.name}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                      {topic.count}
                    </span>
                  </div>

                  <div className="ml-8 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-[#0f131a]">
                    <div
                      className={`h-full rounded-full ${topic.color}`}
                      style={{
                        width: `${(topic.count / topics[0].count) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card> */}

          <Card>
            <SectionHeading
              icon={Globe}
              title={translate("Conversation Sources")}
            />

            <div className="relative h-52.5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={90}
                    paddingAngle={4}
                    cornerRadius={5}
                    stroke="none"
                  >
                    {sourceData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    wrapperStyle={{
                      zIndex: 50,
                      pointerEvents: "none",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {totalConversation?.data?.totalConversations}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {translate("Conversations")}
                </span>
              </div>
            </div>

            <div className="mt-3 space-y-3">
              {sourceData.map((source, index) => {
                const SourceIcon = [Monitor, Globe, Smartphone, Bot][index];

                return (
                  <div
                    key={source.name}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2">
                      <SourceIcon size={16} style={{ color: source.color }} />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {source.name} ({source.value})
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {source.percentage} %
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <SectionHeading
              icon={Star}
              title={translate("User Satisfaction")}
            />

            <div className="flex flex-col items-center py-2">
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-[9px] border-emerald-400/20">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  {averageRating}
                </span>
                <div className="mt-1 flex gap-0.5 text-amber-400">
                  {Array.from({ length: averageRating }).map((_, index) => (
                    <Star key={index} size={13} fill="currentColor" />
                  ))}
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                {translate("Based on {count} ratings", {
                  count: totalReviews,
                })}
              </p>
            </div>

            <div className="mt-5 space-y-4">
              {ratingDistribution.map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className="w-16 text-xs text-gray-500 dark:text-gray-400">
                    {item.label}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-[#0f131a]">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                  <span className="w-9 text-right text-xs font-semibold text-gray-700 dark:text-gray-300">
                    {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Footer */}
        {/* <footer className="flex flex-wrap items-center justify-between gap-2 pb-2 text-xs text-gray-400">
          <span>SI Assistant Analytics</span>
          <span className="inline-flex items-center gap-1.5">
            <Activity size={13} />
            Performance overview
          </span>
        </footer> */}
      </div>
    </div>
  );
}
