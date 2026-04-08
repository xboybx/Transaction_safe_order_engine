"use client";

import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import CheckoutLoader from '../../components/CheckoutLoader';
import { Trash2, Plus, Minus, CreditCard } from 'lucide-react';

const checkoutSteps = [
  'Fetching products from backend',
  'Calculating stock availability',
  'Ordering items',
  'Writing to database',
  'Final commit',
];

export default function CartPage() {
  const {
    cartItems,
    totalAmount,
    incrementQuantity,
    decrementQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [message, setMessage] = useState<string | null>(null);

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      setMessage('Your cart is empty. Add items before checking out.');
      return;
    }

    setIsSubmitting(true);
    setCheckoutStep(1);
    setMessage(null);

    const idempotencyKey =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `order-${Date.now()}-${Math.random().toString(36).slice(2)}`;

    try {
      setCheckoutStep(2);
      // Send the order to the backend and move to the next step while it processes.
      const orderRequest = fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          orderItems: cartItems.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      setCheckoutStep(3);
      const response = await orderRequest;
      const data = await response.json();

      if (!response.ok) {
        setMessage(data?.message || 'Order submission failed. Please try again.');
        setCheckoutStep(1);
        return;
      }

      setCheckoutStep(4);
      clearCart();
      setCheckoutStep(5);
      setMessage(`Order placed successfully! Order ID: ${data.orderId}. Total: $${data.totalAmount.toFixed(2)}`);
    } catch (error) {
      console.error(error);
      setMessage('An unexpected error occurred while placing the order.');
      setCheckoutStep(1);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-zinc-100 dark:bg-black min-h-screen py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Your Cart</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Review items, update quantities, and place your order.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            disabled={cartItems.length === 0 || isSubmitting}
            className="inline-flex items-center rounded-md bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-700 disabled:opacity-50"
          >
            <CreditCard className="mr-2 h-4 w-4" />
            {isSubmitting ? 'Processing...' : 'Place Order'}
          </button>
        </div>

        {message && (
          <div className="mb-6 rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
            {message}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-zinc-300 bg-white px-8 py-20 text-center text-zinc-500 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
            Your cart is empty. Browse products to add items.
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              {cartItems.map(item => (
                <div key={item.productId} className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{item.name}</h2>
                      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Price: ${item.price.toFixed(2)}</p>
                      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Subtotal: ${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 dark:bg-zinc-800">
                      <button
                        type="button"
                        onClick={() => decrementQuantity(item.productId)}
                        className="rounded-full bg-zinc-200 p-2 text-zinc-700 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-zinc-900 dark:text-zinc-50">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => incrementQuantity(item.productId)}
                        className="rounded-full bg-zinc-200 p-2 text-zinc-700 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-4 text-sm text-zinc-500 dark:text-zinc-400">
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-amber-600 hover:bg-amber-50 dark:hover:bg-zinc-800"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-sm text-zinc-500 dark:text-zinc-400">Order summary</div>
              <div className="mt-4 flex items-center justify-between text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                <span>Total</span>
                <span>${totalAmount.toFixed(2)}</span>
              </div>
              <div className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
                {cartItems.length} item{cartItems.length === 1 ? '' : 's'} in your cart.
              </div>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="mt-6 w-full rounded-2xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Processing payment...' : 'Confirm and pay'}
              </button>
            </aside>
          </div>
        )}
      </div>
      {isSubmitting && <CheckoutLoader currentStep={checkoutStep} steps={checkoutSteps} />}
    </div>
  );
}
