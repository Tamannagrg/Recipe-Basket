import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Dashboard() {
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
    salesChart: [],
    topProducts: [],
    topSuppliers: [],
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
      });

      setDashboard({
        totalOrders: res.data.totalOrders || 0,
        totalProducts: res.data.totalProducts || 0,
        totalSuppliers: res.data.totalSuppliers || 0,
        totalUsers: res.data.totalUsers || 0,
        revenue: res.data.revenue || 0,
        expenses: res.data.expenses || 0,
        monthlySales: res.data.monthlySales || 0,
        pendingOrders: res.data.pendingOrders || 0,
        completedOrders: res.data.completedOrders || 0,
        cancelledOrders: res.data.cancelledOrders || 0,
        paidOrders: res.data.paidOrders || 0,
        lowStock: res.data.lowStock || [],
        recentOrders: res.data.recentOrders || [],
        recentPurchases: res.data.recentPurchases || [],
        salesChart: res.data.salesChart || [],
        topProducts: res.data.topProducts || [],
        topSuppliers: res.data.topSuppliers || [],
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

      setUsername(res.data?.full_name || res.data?.user?.full_name || "Admin");
    } catch (err) {
      console.error("User fetch error:", err);
    }
  };

  const formatMoney = (value) => Number(value || 0).toLocaleString();

  const getOrderStatusColor = (status) => {
    if (status === "Delivered") return "bg-green-100 text-green-700";
    if (status === "Cancelled") return "bg-red-100 text-red-700";
    if (status === "Preparing") return "bg-yellow-100 text-yellow-700";
    if (status === "Out for Delivery") return "bg-blue-100 text-blue-700";
    return "bg-orange-100 text-orange-700";
  };

  const maxChartValue = Math.max(
    ...(dashboard.salesChart || []).map((item) => Number(item.total_sales)),
    1
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8fc]">
        <Sidebar />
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
      <Sidebar />

      <div className="ml-64 p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Welcome back, {username}
            </h1>
            <p className="text-slate-500 mt-1">
              Here is your store performance overview.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-4 py-3">
            <p className="text-sm text-slate-500">This month’s sales</p>
            <p className="text-lg font-semibold text-slate-800">
              Rs. {formatMoney(dashboard.monthlySales)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Total Orders"
            value={dashboard.totalOrders}
            subText="All customer orders"
            color="from-orange-500 to-orange-400"
          />
          <StatCard
            title="Revenue"
            value={`Rs. ${formatMoney(dashboard.revenue)}`}
            subText="Paid and delivered sales"
            color="from-emerald-500 to-emerald-400"
          />
          <StatCard
            title="Products"
            value={dashboard.totalProducts}
            subText="Products in catalog"
            color="from-blue-500 to-blue-400"
          />
          <StatCard
            title="Users"
            value={dashboard.totalUsers}
            subText="Registered users"
            color="from-violet-500 to-violet-400"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  Sales Trend
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Sales from the last 7 days
                </p>
              </div>
            </div>

            <div className="flex items-end gap-3 h-52">
              {(dashboard.salesChart || []).map((item) => {
                const height = Math.max(
                  (Number(item.total_sales) / maxChartValue) * 180,
                  item.total_sales > 0 ? 12 : 4
                );

                return (
                  <div key={item.date} className="flex-1 flex flex-col items-center">
                    <div className="w-full flex items-end h-[180px]">
                      <div
                        className="w-full rounded-t-xl bg-gradient-to-t from-orange-500 to-orange-300"
                        style={{ height: `${height}px` }}
                        title={`Rs. ${formatMoney(item.total_sales)}`}
                      ></div>
                    </div>
                    <span className="text-xs text-slate-500 mt-2">{item.label}</span>
                    <span className="text-xs text-slate-400">
                      {formatMoney(item.total_sales)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              Orders Summary
            </h2>

            <div className="space-y-4">
              <SummaryRow
                label="Pending"
                value={dashboard.pendingOrders}
                bg="bg-yellow-50"
                text="text-yellow-700"
              />
              <SummaryRow
                label="Completed"
                value={dashboard.completedOrders}
                bg="bg-green-50"
                text="text-green-700"
              />
              <SummaryRow
                label="Cancelled"
                value={dashboard.cancelledOrders}
                bg="bg-red-50"
                text="text-red-700"
              />
              <SummaryRow
                label="Paid Orders"
                value={dashboard.paidOrders}
                bg="bg-blue-50"
                text="text-blue-700"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  Inventory Alerts
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Products that need restocking
                </p>
              </div>

              <div className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-semibold">
                {dashboard.lowStock?.length || 0} low stock
              </div>
            </div>

            {(dashboard.lowStock || []).length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-500">
                No low stock products right now.
              </div>
            ) : (
              <div className="space-y-3">
                {(dashboard.lowStock || []).map((item) => (
                  <div
                    key={item.product_id}
                    className="flex items-center justify-between bg-red-50 border border-red-100 rounded-2xl px-4 py-3"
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
                      <p className="text-sm text-red-600 font-semibold">
                        Stock: {item.stock}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  Recent Orders
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Latest customer activity
                </p>
              </div>
            </div>

            {(dashboard.recentOrders || []).length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-500">
                No recent orders found.
              </div>
            ) : (
              <div className="space-y-3">
                {(dashboard.recentOrders || []).map((order) => (
                  <div
                    key={order.order_id}
                    className="flex items-center justify-between border border-slate-200 rounded-2xl px-4 py-4 hover:bg-slate-50 transition"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        ORD-{String(order.order_id).padStart(5, "0")}
                      </p>
                      <p className="text-sm text-slate-500">{order.full_name}</p>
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
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              Top Selling Products
            </h2>

            {(dashboard.topProducts || []).length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-500">
                No product sales data found.
              </div>
            ) : (
              <div className="space-y-3">
                {(dashboard.topProducts || []).map((product) => (
                  <div
                    key={product.product_id}
                    className="flex items-center justify-between border border-slate-200 rounded-2xl px-4 py-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {product.ingredient_name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {product.brand_name} • {product.weight}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-slate-700 font-semibold">
                        Sold: {product.total_sold}
                      </p>
                      <p className="text-sm text-emerald-600">
                        Rs. {formatMoney(product.earnings)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              Top Suppliers
            </h2>

            {(dashboard.topSuppliers || []).length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-500">
                No supplier data found.
              </div>
            ) : (
              <div className="space-y-3">
                {(dashboard.topSuppliers || []).map((supplier) => (
                  <div
                    key={supplier.supplier_id}
                    className="flex items-center justify-between border border-slate-200 rounded-2xl px-4 py-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {supplier.supplier_name}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-blue-600 font-semibold">
                        Rs. {formatMoney(supplier.total_amount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-800">
                Recent Purchases
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Latest stock purchase records
              </p>
            </div>
          </div>

          {(dashboard.recentPurchases || []).length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-500">
              No recent purchases found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-200 text-sm text-slate-500">
                    <th className="pb-3 font-medium">Ingredient</th>
                    <th className="pb-3 font-medium">Brand</th>
                    <th className="pb-3 font-medium">Supplier</th>
                    <th className="pb-3 font-medium">Quantity</th>
                    <th className="pb-3 font-medium">Price</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {(dashboard.recentPurchases || []).map((purchase) => (
                    <tr
                      key={purchase.purchase_id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="py-4 text-slate-800 font-medium">
                        {purchase.ingredient_name}
                      </td>
                      <td className="py-4 text-slate-600">{purchase.brand_name}</td>
                      <td className="py-4 text-slate-600">
                        {purchase.supplier_name}
                      </td>
                      <td className="py-4 text-slate-600">{purchase.quantity}</td>
                      <td className="py-4 text-slate-600">
                        Rs. {formatMoney(purchase.purchase_price)}
                      </td>
                      <td className="py-4 text-slate-600">
                        {new Date(purchase.purchase_date).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6">
            <p className="text-sm text-emerald-700">Total Sales</p>
            <h3 className="text-3xl font-bold text-emerald-800 mt-2">
              Rs. {formatMoney(dashboard.revenue)}
            </h3>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-3xl p-6">
            <p className="text-sm text-blue-700">Total Expenses</p>
            <h3 className="text-3xl font-bold text-blue-800 mt-2">
              Rs. {formatMoney(dashboard.expenses)}
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subText, color }) {
  return (
    <div className={`bg-gradient-to-r ${color} text-white rounded-3xl p-5 shadow-sm`}>
      <p className="text-sm text-white/80">{title}</p>
      <h2 className="text-3xl font-bold mt-2">{value}</h2>
      <p className="text-sm mt-2 text-white/80">{subText}</p>
    </div>
  );
}

function SummaryRow({ label, value, bg, text }) {
  return (
    <div className={`rounded-2xl px-4 py-4 ${bg} flex items-center justify-between`}>
      <span className={`font-medium ${text}`}>{label}</span>
      <span className={`text-2xl font-bold ${text}`}>{value}</span>
    </div>
  );
}