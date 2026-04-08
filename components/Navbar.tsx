"use client";

import React from 'react';
import Link from 'next/link';
import { Search, ShoppingCart, User } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { itemCount } = useCart();

  return (
    <header className="bg-zinc-900 text-white shadow-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between p-4 lg:px-8">
        {/* Logo */}
        <div className="flex items-center">
          <Link href="/" className="text-xl font-bold text-white">
            Transaction-safe-Engine
          </Link>
        </div>

        {/* Search Bar */}
        <div className="hidden lg:flex flex-1 mx-8">
          <div className="relative w-full">
            <input
              type="search"
              placeholder="Search for products..."
              className="w-full rounded-md border-0 bg-zinc-800 py-2 pl-10 pr-4 text-white ring-1 ring-inset ring-zinc-700 focus:ring-2 focus:ring-inset focus:ring-amber-500"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-5 w-5 text-zinc-400" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-6">
          <Link href="/orders" className="hidden sm:flex items-center space-x-1 hover:text-amber-400">
            <span className="text-sm font-medium">Orders</span>
          </Link>
          <Link href="/cart" className="flex items-center space-x-1 hover:text-amber-400">
            <ShoppingCart className="h-6 w-6" />
            <span className="text-sm font-medium">Cart</span>
            {itemCount > 0 && (
              <span className="ml-1 inline-flex items-center justify-center rounded-full bg-amber-500 px-2 py-1 text-xs font-bold leading-none text-zinc-900">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </nav>
      {/* Mobile Search Bar */}
      <div className="lg:hidden p-4 border-t border-zinc-800">
        <div className="relative w-full">
            <input
              type="search"
              placeholder="Search for products..."
              className="w-full rounded-md border-0 bg-zinc-800 py-2 pl-10 pr-4 text-white ring-1 ring-inset ring-zinc-700 focus:ring-2 focus:ring-inset focus:ring-amber-500"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-5 w-5 text-zinc-400" />
            </div>
          </div>
      </div>
    </header>
  );
};

export default Navbar;