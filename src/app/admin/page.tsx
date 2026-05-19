"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { Order, Product } from "@/types";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

// ─── Stat card ─────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color = "text-brand-gold" }: {
  label: string; value: string | number; sub?: string; color?: string;
}) {
  return (
    <div className="card p-6">
      <p className="text-xs text-brand-muted font-body uppercase tracking-wider mb-2">{label}</p>
      <p className={`text-3xl font-display ${color}`}>{value}</p>
      {sub && <p className="text-xs text-brand-muted font-body mt-1">{sub}</p>}
    </div>
  );
}

// ─── Order status badge ─────────────────────────────────────────────────────
function OrderStatusBadge({ status }: { status: string }) {
  const classes: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-300",
    confirmed: "bg-blue-500/20 text-blue-300",
    processing: "bg-purple-500/20 text-purple-300",
    shipped: "bg-cyan-500/20 text-cyan-300",
    delivered: "bg-green-500/20 text-green-300",
    cancelled: "bg-red-500/20 text-red-300",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold font-body ${classes[status] ?? "bg-brand-mid text-brand-muted"}`}>
      {status}
    </span>
  );
}

// ─── Admin Dashboard ────────────────────────────────────────────────────────
export default function AdminPage() {
  const { user, isAdmin, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "products">("overview");

  // Stats
  const [stats, setStats] = useState({ orders: 0, revenue: 0, products: 0, pending: 0 });

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Products
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);

  // Auth guard
  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      router.replace("/");
    }
  }, [isLoading, user, isAdmin, router]);

  // Fetch stats
  useEffect(() => {
    if (!isAdmin) return;
    const fetchStats = async () => {
      const supabase = getSupabase();
      const [{ count: orderCount }, { count: productCount }, { data: revenueData }, { count: pendingCount }] = await Promise.all([
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("total").eq("payment_status", "paid"),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
      ]);
      const revenue = (revenueData ?? []).reduce((s: number, o: { total: number }) => s + (o.total ?? 0), 0);
      setStats({ orders: orderCount ?? 0, revenue, products: productCount ?? 0, pending: pendingCount ?? 0 });
    };
    fetchStats();
  }, [isAdmin]);

  // Fetch orders
  useEffect(() => {
    if (activeTab !== "orders" || !isAdmin) return;
    setOrdersLoading(true);
    const fetchOrders = async () => {
      const supabase = getSupabase();
      const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(50);
      setOrders((data ?? []) as Order[]);
      setOrdersLoading(false);
    };
    fetchOrders();
  }, [activeTab, isAdmin]);

  // Fetch products
  useEffect(() => {
    if (activeTab !== "products" || !isAdmin) return;
    setProductsLoading(true);
    const fetchProducts = async () => {
      const supabase = getSupabase();
      const { data } = await supabase.from("products").select("id, name, price, in_stock, category, brand, is_featured").order("created_at", { ascending: false }).limit(100);
      setProducts((data ?? []) as Product[]);
      setProductsLoading(false);
    };
    fetchProducts();
  }, [activeTab, isAdmin]);

  const updateOrderStatus = async (orderId: string, status: string) => {
    const supabase = getSupabase();
    const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (error) { toast.error("Update failed"); return; }
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: status as Order["status"] } : o));
    toast.success("Order status updated");
  };

  const toggleFeatured = async (productId: string, current: boolean) => {
    const supabase = getSupabase();
    const { error } = await supabase.from("products").update({ is_featured: !current }).eq("id", productId);
    if (error) { toast.error("Update failed"); return; }
    setProducts((prev) => prev.map((p) => p.id === productId ? { ...p, is_featured: !current } : p));
    toast.success(current ? "Removed from featured" : "Added to featured");
  };

  const toggleStock = async (productId: string, current: boolean) => {
    const supabase = getSupabase();
    const { error } = await supabase.from("products").update({ in_stock: !current }).eq("id", productId);
    if (error) { toast.error("Update failed"); return; }
    setProducts((prev) => prev.map((p) => p.id === productId ? { ...p, in_stock: !current } : p));
    toast.success("Stock status updated");
  };

  if (isLoading || !isAdmin) {
    return (
      <div className="container-site section-padding text-center">
        <div className="text-4xl mb-4">🔐</div>
        <p className="text-brand-muted font-body">{isLoading ? "Checking access…" : "Access denied"}</p>
      </div>
    );
  }

  const tabs = ["overview", "orders", "products"] as const;

  return (
    <div className="container-site section-padding">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <span className="section-tag">Admin</span>
          <h1 className="font-display text-4xl mt-3 text-brand-white">Dashboard</h1>
        </div>
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" title="Live" />
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 mb-8 border-b border-brand-mid">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-3 text-sm font-body font-semibold uppercase tracking-wider capitalize transition-colors
              ${activeTab === tab
                ? "text-brand-gold border-b-2 border-brand-gold -mb-px"
                : "text-brand-muted hover:text-brand-white"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── Overview ── */}
      {activeTab === "overview" && (
        <div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <StatCard label="Total Orders" value={stats.orders} />
            <StatCard label="Revenue (paid)" value={formatPrice(stats.revenue)} sub="M-Pesa confirmed" color="text-green-400" />
            <StatCard label="Pending Orders" value={stats.pending} sub="Awaiting payment" color="text-yellow-300" />
            <StatCard label="Products" value={stats.products} sub="In catalogue" color="text-brand-purple-light" />
          </div>
          <div className="card p-6">
            <h3 className="font-heading text-lg text-brand-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button onClick={() => setActiveTab("orders")} className="btn-dark text-xs justify-center">View Orders</button>
              <button onClick={() => setActiveTab("products")} className="btn-dark text-xs justify-center">Manage Products</button>
              <a href="/shop" target="_blank" className="btn-outline text-xs justify-center text-center inline-flex items-center">View Shop ↗</a>
              <a href="https://supabase.com/dashboard" target="_blank" className="btn-dark text-xs justify-center text-center inline-flex items-center">Supabase ↗</a>
            </div>
          </div>
        </div>
      )}

      {/* ── Orders ── */}
      {activeTab === "orders" && (
        <div>
          {ordersLoading ? (
            <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 bg-brand-dark2 rounded-sm animate-pulse" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-body">
                <thead>
                  <tr className="border-b border-brand-mid">
                    {["Order ID", "Customer", "Total", "Status", "Payment", "Date", "Actions"].map((h) => (
                      <th key={h} className="text-left py-3 px-3 text-xs text-brand-muted uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-mid">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-brand-dark2/50 transition-colors">
                      <td className="py-3 px-3 text-brand-muted text-xs">{order.id.slice(0, 8)}…</td>
                      <td className="py-3 px-3">
                        <p className="text-brand-white">{order.customer_name}</p>
                        <p className="text-xs text-brand-muted">{order.customer_phone}</p>
                      </td>
                      <td className="py-3 px-3 text-brand-gold font-semibold">{formatPrice(order.total)}</td>
                      <td className="py-3 px-3"><OrderStatusBadge status={order.status} /></td>
                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold font-body
                          ${order.payment_status === "paid" ? "bg-green-500/20 text-green-300"
                            : order.payment_status === "failed" ? "bg-red-500/20 text-red-300"
                            : "bg-yellow-500/20 text-yellow-300"}`}>
                          {order.payment_status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-brand-muted">
                        {new Date(order.created_at).toLocaleDateString("en-KE")}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          defaultValue={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className="bg-brand-dark2 border border-brand-mid text-brand-light text-xs px-2 py-1 rounded-sm"
                        >
                          {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && (
                <p className="text-center text-brand-muted font-body py-12">No orders yet.</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Products ── */}
      {activeTab === "products" && (
        <div>
          <div className="overflow-x-auto">
            {productsLoading ? (
              <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-14 bg-brand-dark2 rounded-sm animate-pulse" />)}</div>
            ) : (
              <table className="w-full text-sm font-body">
                <thead>
                  <tr className="border-b border-brand-mid">
                    {["Name", "Brand", "Price", "Category", "Stock", "Featured", ""].map((h) => (
                      <th key={h} className="text-left py-3 px-3 text-xs text-brand-muted uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-mid">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-brand-dark2/50 transition-colors">
                      <td className="py-3 px-3 text-brand-white max-w-xs">
                        <span className="line-clamp-1">{product.name}</span>
                      </td>
                      <td className="py-3 px-3 text-brand-muted text-xs">{product.brand}</td>
                      <td className="py-3 px-3 text-brand-gold font-semibold">{formatPrice(product.price)}</td>
                      <td className="py-3 px-3">
                        <span className={product.category === "womens" ? "badge-womens" : product.category === "mens" ? "badge-mens" : "badge-unisex"}>
                          {product.category}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => toggleStock(product.id, product.in_stock)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold transition-colors
                            ${product.in_stock ? "bg-green-500/20 text-green-300 hover:bg-red-500/20 hover:text-red-300" : "bg-red-500/20 text-red-300 hover:bg-green-500/20 hover:text-green-300"}`}
                        >
                          {product.in_stock ? "✓ In Stock" : "✗ Out"}
                        </button>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => toggleFeatured(product.id, product.is_featured)}
                          className={`text-xs font-semibold transition-colors ${product.is_featured ? "text-brand-gold" : "text-brand-muted hover:text-brand-gold"}`}
                        >
                          {product.is_featured ? "⭐ Featured" : "☆ Feature"}
                        </button>
                      </td>
                      <td className="py-3 px-3">
                        <a href={`/shop/${product.slug}`} target="_blank" className="text-xs text-brand-muted hover:text-brand-gold transition-colors">
                          View ↗
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
