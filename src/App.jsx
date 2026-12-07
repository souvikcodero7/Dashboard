import { useMemo, useState } from "react";
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Box,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  InputAdornment,
} from "@mui/material";
import {
  AttachMoney,
  ShoppingBag,
  LocalShipping,
  People,
  FilterAltOff,
  DarkMode,
  LightMode,
  Search,
  Insights,
} from "@mui/icons-material";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import "./App.css";

// Color palette for each order status
const STATUS_CONFIG = {
  Completed: { color: "#10b981", bg: "rgba(16, 185, 129, 0.14)" },
  Processing: { color: "#3b82f6", bg: "rgba(59, 130, 246, 0.14)" },
  Pending: { color: "#f59e0b", bg: "rgba(245, 158, 11, 0.14)" },
  Cancelled: { color: "#ef4444", bg: "rgba(239, 68, 68, 0.14)" },
};

const CATEGORIES = ["All", "Electronics", "Fashion", "Home & Living", "Sports"];
const STATUSES = ["All", "Completed", "Processing", "Pending", "Cancelled"];

// Sample Order Management dataset (dates relative to Dec 6, 2026)
const REFERENCE_DATE = new Date("2026-12-06T23:59:59");

const INITIAL_ORDERS = [
  { id: "ORD-1024", customer: "Aarav Sharma", category: "Electronics", date: "2026-12-06", amount: 1299, items: 3, status: "Completed" },
  { id: "ORD-1023", customer: "Priya Sen", category: "Fashion", date: "2026-12-05", amount: 340, items: 4, status: "Processing" },
  { id: "ORD-1022", customer: "Rohan Verma", category: "Home & Living", date: "2026-12-04", amount: 620, items: 2, status: "Pending" },
  { id: "ORD-1021", customer: "Sneha Roy", category: "Sports", date: "2026-12-03", amount: 480, items: 5, status: "Completed" },
  { id: "ORD-1020", customer: "Kabir Das", category: "Electronics", date: "2026-12-02", amount: 890, items: 1, status: "Cancelled" },
  { id: "ORD-1019", customer: "Ananya Paul", category: "Fashion", date: "2026-12-01", amount: 275, items: 3, status: "Completed" },
  { id: "ORD-1018", customer: "Vikram Patel", category: "Electronics", date: "2026-11-28", amount: 1540, items: 2, status: "Completed" },
  { id: "ORD-1017", customer: "Meera Nair", category: "Home & Living", date: "2026-11-26", amount: 410, items: 3, status: "Processing" },
  { id: "ORD-1016", customer: "Arjun Bose", category: "Sports", date: "2026-11-24", amount: 320, items: 2, status: "Pending" },
  { id: "ORD-1015", customer: "Aarav Sharma", category: "Fashion", date: "2026-11-21", amount: 510, items: 6, status: "Completed" },
  { id: "ORD-1014", customer: "Diya Ghosh", category: "Electronics", date: "2026-11-18", amount: 1120, items: 2, status: "Completed" },
  { id: "ORD-1013", customer: "Siddharth Rao", category: "Home & Living", date: "2026-11-15", amount: 730, items: 4, status: "Cancelled" },
  { id: "ORD-1012", customer: "Priya Sen", category: "Sports", date: "2026-11-12", amount: 290, items: 2, status: "Completed" },
  { id: "ORD-1011", customer: "Neha Kulkarni", category: "Fashion", date: "2026-11-08", amount: 460, items: 5, status: "Processing" },
  { id: "ORD-1010", customer: "Rohan Verma", category: "Electronics", date: "2026-10-29", amount: 980, items: 2, status: "Completed" },
  { id: "ORD-1009", customer: "Ishaan Dutta", category: "Home & Living", date: "2026-10-22", amount: 540, items: 3, status: "Completed" },
  { id: "ORD-1008", customer: "Sneha Roy", category: "Sports", date: "2026-10-14", amount: 610, items: 4, status: "Pending" },
  { id: "ORD-1007", customer: "Kabir Das", category: "Fashion", date: "2026-10-05", amount: 380, items: 3, status: "Completed" },
  { id: "ORD-1006", customer: "Meera Nair", category: "Electronics", date: "2026-09-25", amount: 1420, items: 2, status: "Completed" },
  { id: "ORD-1005", customer: "Vikram Patel", category: "Sports", date: "2026-09-18", amount: 260, items: 2, status: "Cancelled" },
];

const formatCurrency = (val) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(val);

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [dateRange, setDateRange] = useState("all");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? "dark" : "light",
          primary: { main: "#6366f1" },
          secondary: { main: "#10b981" },
          background: {
            default: darkMode ? "#0b0f19" : "#f4f6fb",
            paper: darkMode ? "#131a2a" : "#ffffff",
          },
        },
        typography: {
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
        },
        shape: { borderRadius: 14 },
      }),
    [darkMode]
  );

  // Filter orders by Date Range, Category, Status, and Search
  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INITIAL_ORDERS.filter((order) => {
      const orderDate = new Date(order.date);
      const diffDays =
        (REFERENCE_DATE.getTime() - orderDate.getTime()) /
        (1000 * 60 * 60 * 24);

      const matchesDate =
        dateRange === "all" ||
        (dateRange === "7d" && diffDays <= 7) ||
        (dateRange === "30d" && diffDays <= 30) ||
        (dateRange === "90d" && diffDays <= 90);

      const matchesCategory =
        category === "All" || order.category === category;

      const matchesStatus = status === "All" || order.status === status;

      const matchesSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.category.toLowerCase().includes(q);

      return matchesDate && matchesCategory && matchesStatus && matchesSearch;
    });
  }, [dateRange, category, status, searchQuery]);

  // KPI Widgets calculations
  const kpis = useMemo(() => {
    const revenue = filteredOrders.reduce((sum, o) => sum + o.amount, 0);
    const sales = filteredOrders.reduce((sum, o) => sum + o.items, 0);
    const ordersCount = filteredOrders.length;
    const customersCount = new Set(filteredOrders.map((o) => o.customer)).size;
    return { revenue, sales, ordersCount, customersCount };
  }, [filteredOrders]);

  // Line Chart Data: Revenue & Sales Trend grouped by Date
  const trendData = useMemo(() => {
    const map = {};
    filteredOrders.forEach((order) => {
      if (!map[order.date]) {
        map[order.date] = { date: order.date, revenue: 0, sales: 0 };
      }
      map[order.date].revenue += order.amount;
      map[order.date].sales += order.items;
    });
    return Object.values(map)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((item) => ({
        ...item,
        label: new Date(item.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      }));
  }, [filteredOrders]);

  // Pie Chart Data: Order Status distribution
  const statusData = useMemo(() => {
    const counts = { Completed: 0, Processing: 0, Pending: 0, Cancelled: 0 };
    filteredOrders.forEach((order) => {
      if (counts[order.status] !== undefined) counts[order.status] += 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({
        name,
        value,
        color: STATUS_CONFIG[name].color,
      }))
      .filter((entry) => entry.value > 0);
  }, [filteredOrders]);

  const resetFilters = () => {
    setDateRange("all");
    setCategory("All");
    setStatus("All");
    setSearchQuery("");
  };

  const kpiCards = [
    {
      title: "Total Revenue",
      value: formatCurrency(kpis.revenue),
      sub: "Filtered order value",
      icon: <AttachMoney />,
      accent: "#6366f1",
    },
    {
      title: "Total Sales",
      value: `${kpis.sales} Units`,
      sub: "Items sold across orders",
      icon: <ShoppingBag />,
      accent: "#10b981",
    },
    {
      title: "Total Orders",
      value: kpis.ordersCount,
      sub: "Active & historical",
      icon: <LocalShipping />,
      accent: "#3b82f6",
    },
    {
      title: "Customers",
      value: kpis.customersCount,
      sub: "Unique buyers",
      icon: <People />,
      accent: "#f59e0b",
    },
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="dashboard-shell">
        {/* Top App Bar */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: "background.paper",
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Toolbar className="toolbar-inner">
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box className="brand-icon">
                <Insights sx={{ color: "#fff" }} />
              </Box>
              <Box>
                <Typography variant="h6" fontWeight={800} lineHeight={1.1}>
                  OrderPulse
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Order Management Analytics
                </Typography>
              </Box>
            </Box>

            <IconButton
              onClick={() => setDarkMode((prev) => !prev)}
              color="inherit"
              title="Toggle theme"
              sx={{ border: 1, borderColor: "divider", borderRadius: 2.5 }}
            >
              {darkMode ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
            </IconButton>
          </Toolbar>
        </AppBar>

        <main className="dashboard-main">
          {/* Filters Bar */}
          <Paper elevation={0} className="filter-bar">
            <TextField
              size="small"
              placeholder="Search order ID or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="filter-search"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <FormControl size="small" className="filter-select">
              <InputLabel>Date Range</InputLabel>
              <Select
                value={dateRange}
                label="Date Range"
                onChange={(e) => setDateRange(e.target.value)}
              >
                <MenuItem value="all">All Time</MenuItem>
                <MenuItem value="7d">Last 7 Days</MenuItem>
                <MenuItem value="30d">Last 30 Days</MenuItem>
                <MenuItem value="90d">Last 90 Days</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" className="filter-select">
              <InputLabel>Category</InputLabel>
              <Select
                value={category}
                label="Category"
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" className="filter-select">
              <InputLabel>Status</InputLabel>
              <Select
                value={status}
                label="Status"
                onChange={(e) => setStatus(e.target.value)}
              >
                {STATUSES.map((st) => (
                  <MenuItem key={st} value={st}>
                    {st}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              startIcon={<FilterAltOff />}
              onClick={resetFilters}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Reset
            </Button>
          </Paper>

          {/* KPI Widgets Grid */}
          <section className="kpi-grid">
            {kpiCards.map((card) => (
              <Paper key={card.title} elevation={0} className="kpi-card">
                <Box className="kpi-top">
                  <Typography variant="body2" color="text.secondary" fontWeight={600}>
                    {card.title}
                  </Typography>
                  <Box
                    className="kpi-icon"
                    sx={{ bgcolor: `${card.accent}22`, color: card.accent }}
                  >
                    {card.icon}
                  </Box>
                </Box>
                <Typography variant="h4" fontWeight={800} sx={{ my: 1 }}>
                  {card.value}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {card.sub}
                </Typography>
              </Paper>
            ))}
          </section>

          {/* Charts Section */}
          <section className="charts-grid">
            {/* Line Chart: Revenue & Sales Trend */}
            <Paper elevation={0} className="chart-card">
              <Box className="card-header">
                <Typography variant="h6" fontWeight={700}>
                  Revenue &amp; Sales Trend
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Daily revenue ($) vs units sold
                </Typography>
              </Box>

              {trendData.length === 0 ? (
                <div className="chart-empty">No data for selected filters.</div>
              ) : (
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={trendData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={darkMode ? "#263046" : "#e2e8f0"}
                      />
                      <XAxis dataKey="label" stroke={darkMode ? "#94a3b8" : "#64748b"} />
                      <YAxis
                        yAxisId="left"
                        stroke="#6366f1"
                        tickFormatter={(v) => `$${v}`}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="#10b981"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: darkMode ? "#131a2a" : "#ffffff",
                          borderColor: darkMode ? "#263046" : "#e2e8f0",
                          borderRadius: 10,
                        }}
                      />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue ($)"
                        stroke="#6366f1"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="sales"
                        name="Sales (Units)"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Paper>

            {/* Pie Chart: Order Status */}
            <Paper elevation={0} className="chart-card">
              <Box className="card-header">
                <Typography variant="h6" fontWeight={700}>
                  Order Status Breakdown
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Distribution across states
                </Typography>
              </Box>

              {statusData.length === 0 ? (
                <div className="chart-empty">No orders match your filters.</div>
              ) : (
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        innerRadius={62}
                        outerRadius={98}
                        paddingAngle={4}
                      >
                        {statusData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: darkMode ? "#131a2a" : "#ffffff",
                          borderColor: darkMode ? "#263046" : "#e2e8f0",
                          borderRadius: 10,
                        }}
                      />
                      <Legend verticalAlign="bottom" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Paper>
          </section>

          {/* Recent Orders Table */}
          <Paper elevation={0} className="table-card">
            <Box className="table-header">
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Recent Orders
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Showing {filteredOrders.length} matching orders
                </Typography>
              </Box>

              {/* Status Legend */}
              <Box className="status-legend">
                {Object.entries(STATUS_CONFIG).map(([label, cfg]) => (
                  <span key={label} className="legend-item">
                    <span
                      className="status-dot"
                      style={{ backgroundColor: cfg.color }}
                    />
                    {label}
                  </span>
                ))}
              </Box>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Order ID</strong></TableCell>
                    <TableCell><strong>Customer</strong></TableCell>
                    <TableCell><strong>Category</strong></TableCell>
                    <TableCell><strong>Date</strong></TableCell>
                    <TableCell align="right"><strong>Items</strong></TableCell>
                    <TableCell align="right"><strong>Amount</strong></TableCell>
                    <TableCell align="center"><strong>Status</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                        <Typography color="text.secondary">
                          No orders found for the selected filters.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => {
                      const cfg = STATUS_CONFIG[order.status];
                      return (
                        <TableRow key={order.id} hover>
                          <TableCell sx={{ fontWeight: 700 }}>
                            {order.id}
                          </TableCell>
                          <TableCell>{order.customer}</TableCell>
                          <TableCell>{order.category}</TableCell>
                          <TableCell>{order.date}</TableCell>
                          <TableCell align="right">{order.items}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            {formatCurrency(order.amount)}
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              size="small"
                              label={
                                <span className="chip-label">
                                  <span
                                    className="status-dot"
                                    style={{ backgroundColor: cfg.color }}
                                  />
                                  {order.status}
                                </span>
                              }
                              sx={{
                                bgcolor: cfg.bg,
                                color: cfg.color,
                                fontWeight: 700,
                                border: `1px solid ${cfg.color}55`,
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </main>
      </div>
    </ThemeProvider>
  );
}