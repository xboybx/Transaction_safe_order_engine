'use client';

import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';

// Define the structure of a Product object for TypeScript
interface Product {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  category: string;
  price: number;
  stock: number;
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/products?page=${page}&limit=8`);
        if (!res.ok) {
          throw new Error('Failed to fetch products');
        }
        const data = await res.json();
        setProducts(data.products);
        setTotalPages(data.totalPages);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchProducts();
  }, [page]);

  const categories = [
    { label: 'New Arrivals', description: 'Freshly curated selections for every season' },
    { label: 'Fast Delivery', description: 'Orders processed quickly with reliable checkout' },
    { label: 'Secure Payments', description: 'Backend-first transaction handling you can trust' },
  ];

  return (
    <div className="bg-zinc-100 dark:bg-black font-sans">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <section className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1 text-sm font-semibold text-amber-700 shadow-sm dark:bg-amber-900/20 dark:text-amber-300">
              Trusted commerce demo · designed for a realistic storefront
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
                Shop quality products with secure order processing.
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-300">
                Browse a curated selection of products, explore top categories, and enjoy a polished storefront experience built on reliable backend-first order handling.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="#featured-products" className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-100">
                Shop featured products
              </a>
              <a href="/cart" className="inline-flex items-center justify-center rounded-full border border-zinc-300 bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900">
                View cart
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-white p-6 dark:from-amber-900/20 dark:to-zinc-950">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Why customers choose us</h2>
              <ul className="mt-6 space-y-4 text-sm text-zinc-600 dark:text-zinc-300">
                <li className="flex items-start gap-3">
                  <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-amber-500 text-white">1</span>
                  <span>Reliable checkout flows with backend order validation.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-amber-500 text-white">2</span>
                  <span>Fast product browsing and an intuitive shopping experience.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-amber-500 text-white">3</span>
                  <span>Secure order handling designed for real-world ecommerce needs.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mt-12 grid gap-4 sm:grid-cols-3">
          {categories.map((category) => (
            <div key={category.label} className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{category.label}</h3>
              <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{category.description}</p>
            </div>
          ))}
        </section>

        <div className="mt-10 rounded-3xl border border-zinc-200 bg-white p-6 text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Backend-first order processing demo</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            This app is mainly focused on safe transaction handling and reliable backend order processing, not polished UI design. The frontend is provided to demonstrate how the backend application works in practice.
          </p>
        </div>

        <section id="featured-products" className="mt-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Featured Products</h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Explore our latest collection of popular items and secure checkout-ready products.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
              <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">Real store experience</span>
              <span className="rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">Easy returns</span>
            </div>
          </div>

          {isLoading ? (
            <div className="mt-8 rounded-3xl border border-dashed border-zinc-300 bg-white p-10 text-center text-zinc-500 shadow-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
              Loading products...
            </div>
          ) : (
            <>
              <div className="mt-8 grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              <div className="mt-12 flex flex-col gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-zinc-600 dark:text-zinc-400">Page {page} of {totalPages}</div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="rounded-full bg-white px-5 py-2 text-sm font-medium text-zinc-700 shadow-sm transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
