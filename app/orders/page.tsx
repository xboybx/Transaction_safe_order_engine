import { getAllOrders } from '../../services/orderService';
import { ArrowUpRight, Package, CalendarDays } from 'lucide-react';
import Link from 'next/link';

interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

interface Order {
  orderId: string;
  status: string;
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  idempotencyKey: string;
}

const formatCurrency = (value: number) => `$${value.toFixed(2)}`;
const formatDate = (value: string) => new Date(value).toLocaleString();

export default async function OrdersPage() {
  const { statusCode, body } = await getAllOrders();
  const orders: Order[] = statusCode === 200 ? body.orders : [];

  return (
    <div className="bg-zinc-100 dark:bg-black min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">All Orders</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Review every order with status, totals, and item-level details.
            </p>
          </div>
          <Link href="/cart" className="inline-flex items-center gap-2 rounded-full bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
            <Package className="h-4 w-4" />
            View Cart
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-12 text-center text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            No orders found yet. Place an order from the cart to see it appear here.
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => (
              <section key={order.orderId} className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex flex-col gap-4 border-b border-zinc-200 px-6 py-5 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Order #{order.orderId}</p>
                    <h2 className="mt-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">{order.status}</h2>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Placed on {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 text-sm dark:bg-zinc-800">
                      <CalendarDays className="h-4 w-4" />
                      {formatDate(order.updatedAt)}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 text-sm dark:bg-zinc-800">
                      Total: {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="px-6 py-6 sm:px-8">
                  <div className="grid gap-4 md:grid-cols-[1.5fr_0.8fr]">
                    <div className="space-y-4">
                      {order.items.map(item => (
                        <div key={item.productId} className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-semibold text-zinc-900 dark:text-zinc-50">{item.productName}</p>
                              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Product ID: {item.productId}</p>
                            </div>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{formatCurrency(item.price)}</p>
                          </div>
                          <div className="mt-3 flex items-center justify-between text-sm text-zinc-500 dark:text-zinc-400">
                            <span>Quantity: {item.quantity}</span>
                            <span>Subtotal: {formatCurrency(item.price * item.quantity)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-4 rounded-3xl border border-zinc-200 bg-zinc-100 p-4 dark:border-zinc-800 dark:bg-zinc-950">
                      <div className="rounded-3xl bg-white p-4 shadow-sm dark:bg-zinc-900">
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Order details</p>
                        <div className="mt-4 space-y-3 text-sm text-zinc-700 dark:text-zinc-200">
                          <div className="flex justify-between">
                            <span>ID</span>
                            <span>{order.orderId}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Status</span>
                            <span>{order.status}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Items</span>
                            <span>{order.items.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Idempotency key</span>
                            <span className="truncate text-right text-amber-600">{order.idempotencyKey}</span>
                          </div>
                        </div>
                      </div>
                      <div className="inline-flex items-center justify-center rounded-2xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white">
                        View order details in API
                        <ArrowUpRight className="ml-2 h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
