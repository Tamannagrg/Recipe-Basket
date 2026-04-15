import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalSales: 0,
    totalIncome: 0,
    totalExpenses: 0,
    monthlySales: [
      { month: "Jan", oneTime: 12, recurring: 28 },
      { month: "Feb", oneTime: 10, recurring: 15 },
      { month: "Mar", oneTime: 18, recurring: 20 },
      { month: "Apr", oneTime: 22, recurring: 35 },
      { month: "May", oneTime: 16, recurring: 24 },
      { month: "Jun", oneTime: 14, recurring: 12 },
      { month: "Jul", oneTime: 24, recurring: 32 },
      { month: "Aug", oneTime: 18, recurring: 21 },
    ],
    topCategories: [
      { name: "Groceries", amount: 85000, percent: 48, color: "bg-indigo-500" },
      { name: "Vegetables", amount: 25000, percent: 20, color: "bg-violet-500" },
      { name: "Healthy", amount: 10000, percent: 8, color: "bg-yellow-400" },
      { name: "Other", amount: 5000, percent: 4, color: "bg-pink-400" },
    ],
    recentActivity: [],
    topProducts: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const res = await axios.get("http://localhost:8000/api/admin/dashboard");

      setStats((prev) => ({
        ...prev,
        totalProducts: res.data.totalProducts || 0,
        totalSales: res.data.totalOrders || 0,
        totalIncome: res.data.totalIncome || 0,
        totalExpenses: res.data.totalExpenses || 0,
        recentActivity:
          res.data.recentOrders?.slice(0, 4).map((order) => ({
            title: `Order #${String(order.order_id).padStart(4, "0")}`,
            subtitle: order.full_name,
            date: new Date(order.created_at).toLocaleDateString(),
            tag: order.order_status,
            tagColor:
              order.order_status === "Delivered"
                ? "bg-green-100 text-green-700"
                : order.order_status === "Cancelled"
                ? "bg-red-100 text-red-700"
                : "bg-orange-100 text-orange-700",
          })) || [],
        topProducts:
          res.data.topProducts?.length > 0
            ? res.data.topProducts
            : res.data.lowStockProducts?.slice(0, 5).map((item) => ({
                product_name: `${item.ingredient_name} (${item.brand_name})`,
                stock: item.stock,
                price: item.price || 0,
                sales: item.sales || 0,
                earnings: item.earnings || 0,
              })) || [],
      }));
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const maxBarValue = Math.max(
    ...stats.monthlySales.map((item) => item.oneTime + item.recurring),
    1
  );

  const donutStyle = {
    background: `conic-gradient(
      #4f46e5 0% 48%,
      #8b5cf6 48% 68%,
      #fbbf24 68% 76%,
      #f472b6 76% 80%,
      #e5e7eb 80% 100%
    )`,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f7fb]">
        <Sidebar />
        <div className="ml-64 p-8">
          <div className="rounded-3xl bg-white shadow-sm border border-slate-200 p-8">
            Loading dashboard...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <Sidebar />

      <div className="ml-64 p-6 md:p-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center bg-white border border-slate-200 rounded-2xl px-4 py-2 shadow-sm">
                <input
                  type="text"
                  placeholder="Search anything"
                  className="outline-none text-sm bg-transparent w-56"
                />
              </div>

              <div className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-sm font-semibold text-slate-700">
                A
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard
              title="Total Products"
              value={stats.totalProducts}
              icon=""
              iconBg="bg-indigo-50"
              iconText="text-indigo-600"
            />
            <StatCard
              title="Total Sales"
              value={stats.totalSales}
              icon=""
              iconBg="bg-violet-50"
              iconText="text-violet-600"
            />
            <StatCard
              title="Total Income"
              value={`Rs. ${Number(stats.totalIncome || 0).toLocaleString()}`}
              icon=""
              iconBg="bg-green-50"
              iconText="text-green-600"
            />
            <StatCard
              title="Total Expenses"
              value={`Rs. ${Number(stats.totalExpenses || 0).toLocaleString()}`}
              icon=""
              iconBg="bg-red-50"
              iconText="text-red-500"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">
                    Sales Revenue
                  </h2>
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-200"></span>
                      One-Time Revenue
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                      Recurring Revenue
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-100 rounded-2xl p-1">
                  <button className="px-4 py-2 rounded-xl bg-white shadow-sm text-sm font-medium">
                    Monthly
                  </button>
                  <button className="px-4 py-2 rounded-xl text-sm text-slate-600">
                    Quarterly
                  </button>
                  <button className="px-4 py-2 rounded-xl text-sm text-slate-600">
                    Yearly
                  </button>
                </div>
              </div>

              <div className="h-[320px]">
                <div className="h-full flex items-end justify-between gap-4">
                  {stats.monthlySales.map((item) => {
                    const total = item.oneTime + item.recurring;
                    const totalHeight = (total / maxBarValue) * 220;
                    const recurringHeight = (item.recurring / maxBarValue) * 220;
                    const oneTimeHeight = (item.oneTime / maxBarValue) * 220;

                    return (
                      <div
                        key={item.month}
                        className="flex flex-col items-center justify-end h-full flex-1"
                      >
                        <div className="h-[240px] flex items-end">
                          <div
                            className="w-12 md:w-14 rounded-2xl bg-slate-100 relative overflow-hidden"
                            style={{ height: `${Math.max(totalHeight, 18)}px` }}
                          >
                            <div
                              className="absolute bottom-0 left-0 w-full bg-indigo-500 rounded-2xl"
                              style={{ height: `${Math.max(recurringHeight, 10)}px` }}
                            ></div>
                            <div
                              className="absolute bottom-0 left-0 w-full bg-indigo-200 rounded-t-2xl"
                              style={{
                                height: `${Math.max(oneTimeHeight + recurringHeight, 14)}px`,
                                opacity: 0.6,
                              }}
                            ></div>
                          </div>
                        </div>
                        <p className="mt-4 text-sm text-slate-500">{item.month}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-slate-800">
                  Top Categories
                </h2>
                <button className="px-4 py-2 rounded-2xl border border-slate-200 text-sm font-medium hover:bg-slate-50">
                  See All
                </button>
              </div>

              <div className="flex flex-col items-center">
                <div
                  style={donutStyle}
                  className="w-48 h-48 rounded-full flex items-center justify-center"
                >
                  <div className="w-28 h-28 rounded-full bg-white flex flex-col items-center justify-center shadow-sm">
                    <span className="text-sm text-slate-500">Total Sales</span>
                    <span className="text-2xl font-bold text-slate-800">
                      Rs. 125K
                    </span>
                  </div>
                </div>

                <div className="w-full mt-8 space-y-4">
                  {stats.topCategories.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded-full ${item.color}`}></span>
                        <span className="text-sm text-slate-700">{item.name}</span>
                      </div>

                      <div className="text-right">
                        <p className="text-sm text-slate-700">
                          Rs. {item.amount.toLocaleString()}
                        </p>
                        <p className="text-sm font-semibold text-slate-800">
                          {item.percent}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-slate-800">
                  Recent Activity
                </h2>
                <button className="px-4 py-2 rounded-2xl border border-slate-200 text-sm font-medium hover:bg-slate-50">
                  See All
                </button>
              </div>

              <div className="space-y-4">
                {stats.recentActivity.length === 0 ? (
                  <div className="text-slate-500">No recent activity found.</div>
                ) : (
                  stats.recentActivity.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between border border-slate-200 rounded-2xl px-4 py-4 hover:bg-slate-50 transition"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-lg">
                          
                        </div>

                        <div>
                          <p className="font-medium text-slate-800">{item.title}</p>
                          <p className="text-sm text-slate-500">
                            {item.subtitle} • {item.date}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-xs font-medium px-3 py-1 rounded-full ${item.tagColor}`}
                      >
                        {item.tag}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-slate-800">
                  Top Products
                </h2>

                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 rounded-2xl border border-slate-200 text-sm font-medium hover:bg-slate-50">
                    Sort
                  </button>
                  <button className="px-4 py-2 rounded-2xl border border-slate-200 text-sm font-medium hover:bg-slate-50">
                    Filter
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left">
                  <thead>
                    <tr className="text-sm text-slate-500 border-b border-slate-200">
                      <th className="pb-4 font-medium">Product</th>
                      <th className="pb-4 font-medium">Stocks</th>
                      <th className="pb-4 font-medium">Price</th>
                      <th className="pb-4 font-medium">Sales</th>
                      <th className="pb-4 font-medium">Earnings</th>
                    </tr>
                  </thead>

                  <tbody>
                    {stats.topProducts.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="py-6 text-slate-500">
                          No product data found.
                        </td>
                      </tr>
                    ) : (
                      stats.topProducts.map((product, index) => (
                        <tr
                          key={index}
                          className="border-b border-slate-100 hover:bg-slate-50 transition"
                        >
                          <td className="py-4 font-medium text-slate-800">
                            {product.product_name}
                          </td>
                          <td className="py-4 text-slate-600">
                            {product.stock ?? 0}
                          </td>
                          <td className="py-4 text-slate-600">
                            Rs. {Number(product.price ?? 0).toLocaleString()}
                          </td>
                          <td className="py-4 text-slate-600">
                            {product.sales ?? 0}
                          </td>
                          <td className="py-4 text-slate-700 font-medium">
                            Rs. {Number(product.earnings ?? 0).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, iconBg, iconText }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm px-6 py-5 hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="text-3xl font-bold text-slate-800 mt-2">{value}</h2>
        </div>

        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${iconBg} ${iconText}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}