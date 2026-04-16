import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Dashboard({ setUser }) {
  const [dashboard, setDashboard] = useState({
    totalOrders: 0,
    totalProducts: 0,
    totalSuppliers: 0,
    totalUsers: 0,
    revenue: 0,
    expenses: 0,
    monthlySales: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    paidOrders: 0,
    lowStock: [],
    recentOrders: [],
    recentPurchases: [],
    salesExpensesChart: [],
    topProducts: [],
    topSuppliers: [],
    orderStatusDistribution: [],
    paymentMethodDistribution: [],
    categoryDistribution: [],
  });

  const [username, setUsername] = useState("Admin");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
    fetchUser();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/admin/dashboard", {
        withCredentials: true,
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      setDashboard({
        totalOrders: res.data.totalOrders || 0,
        totalProducts: res.data.totalProducts || 0,
        totalSuppliers: res.data.totalSuppliers || 0,
        totalUsers: res.data.totalUsers || 0,
        revenue: Number(res.data.revenue) || 0,
        expenses: Number(res.data.expenses) || 0,
        monthlySales: Number(res.data.monthlySales) || 0,
        pendingOrders: res.data.pendingOrders || 0,
        completedOrders: res.data.completedOrders || 0,
        cancelledOrders: res.data.cancelledOrders || 0,
        paidOrders: res.data.paidOrders || 0,
        lowStock: res.data.lowStock || [],
        recentOrders: res.data.recentOrders || [],
        recentPurchases: res.data.recentPurchases || [],
        salesExpensesChart: res.data.salesExpensesChart || [],
        topProducts: res.data.topProducts || [],
        topSuppliers: res.data.topSuppliers || [],
        orderStatusDistribution: res.data.orderStatusDistribution || [],
        paymentMethodDistribution: res.data.paymentMethodDistribution || [],
        categoryDistribution: res.data.categoryDistribution || [],
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/auth/me", {
        withCredentials: true,
      });

      setUsername(
        res.data?.full_name ||
          res.data?.user?.full_name ||
          res.data?.name ||
          "Admin"
      );
    } catch (err) {
      console.error("User fetch error:", err);
      setUsername("Admin");
    }
  };

  const formatMoney = (value) => Number(value || 0).toLocaleString();

  const getOrderStatusColor = (status) => {
    if (status === "Delivered") return "bg-green-100 text-green-700";
    if (status === "Cancelled") return "bg-red-100 text-red-700";
    if (status === "Preparing") return "bg-yellow-100 text-yellow-700";
    if (status === "Out for Delivery") return "bg-blue-100 text-blue-700";
    if (status === "Confirmed") return "bg-orange-100 text-orange-700";
    return "bg-slate-100 text-slate-700";
  };

  const getCategoryColor = (index) => {
    const colors = [
      "#f59e0b",
      "#10b981",
      "#3b82f6",
      "#8b5cf6",
      "#ef4444",
      "#ec4899",
      "#14b8a6",
      "#f97316",
    ];
    return colors[index % colors.length];
  };

  const maxSalesExpenseValue = Math.max(
    ...(dashboard.salesExpensesChart || []).flatMap((item) => [
      Number(item.sales || 0),
      Number(item.expenses || 0),
    ]),
    1
  );

  const categoryTotal = useMemo(() => {
    return (dashboard.categoryDistribution || []).reduce(
      (sum, item) => sum + Number(item.value || 0),
      0
    );
  }, [dashboard.categoryDistribution]);

  const categoryPieGradient = useMemo(() => {
    const data = dashboard.categoryDistribution || [];

    if (!data.length || categoryTotal === 0) {
      return "conic-gradient(#e5e7eb 0deg 360deg)";
    }

    let currentDeg = 0;
    const segments = data.map((item, index) => {
      const value = Number(item.value || 0);
      const deg = (value / categoryTotal) * 360;
      const start = currentDeg;
      const end = currentDeg + deg;
      currentDeg = end;
      return `${getCategoryColor(index)} ${start}deg ${end}deg`;
    });

    return `conic-gradient(${segments.join(", ")})`;
  }, [dashboard.categoryDistribution, categoryTotal]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8fc]">
        <Sidebar setUser={setUser} />
        <div className="ml-64 p-8">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
            Loading dashboard...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <Sidebar setUser={setUser} />

      <div className="ml-64 p-6 md:p-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Welcome back, {username}
          </h1>
          <p className="text-slate-500 mt-1">
            Here is your store performance overview.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Total Orders"
            value={dashboard.totalOrders}
            color="from-[#FEC98F] to-[#FEDD9E]"
          />
          <StatCard
            title="Total Revenue"
            value={`Rs. ${formatMoney(dashboard.revenue)}`}
            color="from-[#BADCBD] to-[#C8E3CA]"
          />
          <StatCard
            title="Total Products"
            value={dashboard.totalProducts}
            color="from-[#A4D7F9] to-[#BBE1FB]"
          />
          <StatCard
            title="Total Customers"
            value={dashboard.totalUsers}
            color="from-[#D8ADF4] to-[#E2C2F7]"
          />
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-800">
                Sales vs Expenses
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Last 7 days business activity
              </p>
            </div>

            <div className="flex items-center gap-5 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
                <span className="text-slate-600">Sales</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-400"></span>
                <span className="text-slate-600">Expenses</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {(dashboard.salesExpensesChart || []).map((item, index) => {
              const salesPercent =
                maxSalesExpenseValue > 0
                  ? (Number(item.sales || 0) / maxSalesExpenseValue) * 100
                  : 0;

              const expensesPercent =
                maxSalesExpenseValue > 0
                  ? (Number(item.expenses || 0) / maxSalesExpenseValue) * 100
                  : 0;

              return (
                <div key={index} className="grid grid-cols-[60px_1fr_90px] items-center gap-4">
                  <span className="text-sm font-medium text-slate-600">
                    {item.label}
                  </span>

                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        {/* <span>Sales</span> */}
                        <span>Rs. {formatMoney(item.sales)}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="h-3 rounded-full bg-emerald-400"
                          style={{ width: `${salesPercent}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        {/* <span>Expenses</span> */}
                        <span>Rs. {formatMoney(item.expenses)}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="h-3 rounded-full bg-blue-400"
                          style={{ width: `${expensesPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-400">Total</p>
                    <p
                      className={`text-sm font-semibold ${
                        Number(item.sales || 0) - Number(item.expenses || 0) >= 0
                          ? "text-emerald-600"
                          : "text-red-500"
                      }`}
                    >
                      Rs.{" "}
                      {formatMoney(
                        Number(item.sales || 0) - Number(item.expenses || 0)
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.45fr_0.95fr] gap-6">
          {/* Recipe Categories */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  Recipe Categories
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Percentage of recipes by category
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-400">Total Recipes</p>
                <p className="text-lg font-semibold text-slate-800">
                  {categoryTotal}
                </p>
              </div>
            </div>

            {(dashboard.categoryDistribution || []).length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-500">
                No category data found.
              </div>
            ) : (
              <div className="flex flex-col items-center">
                
                {/* 🔥 Bigger centered pie chart */}
                <div
                  className="w-64 h-64 rounded-full relative mb-8"
                  style={{ background: categoryPieGradient }}
                >
                  <div className="absolute inset-12 bg-white rounded-full flex flex-col items-center justify-center shadow-sm">
                    <span className="text-sm text-slate-400">Recipes</span>
                    <span className="text-4xl font-bold text-slate-800">
                      {categoryTotal}
                    </span>
                  </div>
                </div>

                {/* 🔥 Legend BELOW the chart */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-4 w-full max-w-2xl">
                  {(dashboard.categoryDistribution || []).map((item, index) => {
                    const percent =
                      categoryTotal > 0
                        ? Math.round((Number(item.value || 0) / categoryTotal) * 100)
                        : 0;

                    return (
                      <div key={index} className="flex items-center gap-3">
                        {/* Color box */}
                        <span
                          className="w-4 h-4 rounded-md shrink-0"
                          style={{ backgroundColor: getCategoryColor(index) }}
                        ></span>

                        {/* Text */}
                        <span className="text-sm text-slate-700">
                          {item.label} ({percent}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Order Summary - smaller width */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-2">
              Order Summary
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              Current order management status
            </p>

            <div className="grid grid-cols-2 gap-4">
              <SummaryMiniCard
                label="Pending"
                value={dashboard.pendingOrders}
                color="text-yellow-700"
                bg="bg-yellow-50"
              />
              <SummaryMiniCard
                label="Completed"
                value={dashboard.completedOrders}
                color="text-green-700"
                bg="bg-green-50"
              />
              <SummaryMiniCard
                label="Cancelled"
                value={dashboard.cancelledOrders}
                color="text-red-700"
                bg="bg-red-50"
              />
              <SummaryMiniCard
                label="Paid Orders"
                value={dashboard.paidOrders}
                color="text-blue-700"
                bg="bg-blue-50"
              />
            </div>

            <div className="mt-6 space-y-4">
              {(dashboard.orderStatusDistribution || []).map((item, index) => {
                const total = (dashboard.orderStatusDistribution || []).reduce(
                  (sum, row) => sum + Number(row.value || 0),
                  0
                );

                const percent =
                  total > 0
                    ? Math.round((Number(item.value || 0) / total) * 100)
                    : 0;

                return (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-slate-700">
                        {item.label}
                      </span>
                      <span className="text-sm text-slate-500">
                        {item.value} ({percent}%)
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 rounded-full h-2.5">
                      <div
                        className="h-2.5 rounded-full"
                        style={{
                          width: `${percent}%`,
                          backgroundColor:
                            item.label === "Delivered"
                              ? "#22c55e"
                              : item.label === "Cancelled"
                              ? "#ef4444"
                              : item.label === "Preparing"
                              ? "#eab308"
                              : item.label === "Out for Delivery"
                              ? "#3b82f6"
                              : "#f97316",
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-5">
            Recent Orders
          </h2>

          {(dashboard.recentOrders || []).length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-500">
              No recent orders found.
            </div>
          ) : (
            <div className="space-y-3">
              {(dashboard.recentOrders || []).map((order, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border border-slate-200 rounded-2xl px-4 py-4 hover:bg-slate-50 transition"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {order.full_name}
                    </p>
                    <p className="text-sm text-slate-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-slate-800">
                      Rs. {formatMoney(order.total_amount)}
                    </p>
                    <span
                      className={`inline-block mt-1 text-xs font-medium px-3 py-1 rounded-full ${getOrderStatusColor(
                        order.order_status
                      )}`}
                    >
                      {order.order_status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Top Suppliers */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  Top Suppliers
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Suppliers with highest purchase amount
                </p>
              </div>
            </div>

            {(dashboard.topSuppliers || []).length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-500">
                No supplier data found.
              </div>
            ) : (
              <div className="space-y-3">
                {(dashboard.topSuppliers || []).map((supplier, index) => (
                  <div
                    key={supplier.supplier_id || index}
                    className="flex items-center justify-between border border-slate-200 rounded-2xl px-4 py-4 hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
                        {index + 1}
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {supplier.supplier_name}
                        </p>
                        <p className="text-sm text-slate-500">
                          Supplier Rank #{index + 1}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-slate-800">
                        Rs. {formatMoney(supplier.total_amount)}
                      </p>
                      <p className="text-xs text-slate-400">Total Purchase Amount</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  Low Stock Alerts
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Products that need restocking soon
                </p>
              </div>

              <div className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-semibold">
                {(dashboard.lowStock || []).length} items
              </div>
            </div>

            {(dashboard.lowStock || []).length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-500">
                No low stock alerts right now.
              </div>
            ) : (
              <div className="space-y-3">
                {(dashboard.lowStock || []).map((item, index) => (
                  <div
                    key={item.product_id || index}
                    className="flex items-center justify-between border border-red-100 bg-red-50 rounded-2xl px-4 py-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {item.ingredient_name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {item.brand_name} • {item.weight}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-red-600">
                        Stock: {item.stock}
                      </p>
                      <p className={`text-xs font-medium ${Number(item.stock) === 0 ? "text-red-600" : "text-orange-500"}`}>
                        {Number(item.stock) === 0 ? "Out of Stock" : "Low Stock"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div className={`bg-gradient-to-r ${color} rounded-3xl p-5 shadow-sm`}>
      <p className="text-sm text-black/80">{title}</p>
      <p className="text-3xl text-black/80 mt-2">{value}</p>
    </div>
  );
}

function SummaryMiniCard({ label, value, color, bg }) {
  return (
    <div className={`rounded-2xl p-4 ${bg}`}>
      <p className={`text-sm ${color}`}>{label}</p>
      <h3 className={`text-2xl font-bold mt-1 ${color}`}>{value}</h3>
    </div>
  );
}