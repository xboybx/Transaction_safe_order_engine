"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import { ShoppingCart } from 'lucide-react';

// Define the shape of the Product prop
interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
}

const ProductCard = ({ product }: { product: Product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to the product page
    e.stopPropagation(); // Stop the event from bubbling up to the parent Link
    addToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
    });
  };

  return (
    <Link href={`/products/${product._id}`} className="group h-full">
      <div className="relative flex h-full flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white transition-all duration-300 ease-in-out hover:shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="aspect-w-3 aspect-h-4 sm:aspect-none sm:h-80">
          <Image
            src={product.imageUrl}
            alt={product.name}
            width={400}
            height={400}
            className="h-full w-full object-cover object-center transition-all duration-300 ease-in-out group-hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col space-y-2 p-4">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
            {product.name}
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 flex-grow">{product.description}</p>
          <div className="flex flex-1 flex-col justify-end">
            <p className="text-base font-medium text-zinc-900 dark:text-zinc-50">${product.price.toFixed(2)}</p>
            <p className={`mt-1 text-xs font-medium ${product.stock > 10 ? 'text-green-600' : 'text-amber-600'} dark:text-green-400 dark:text-amber-400`}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
            </p>
          </div>
        </div>
        <div className="p-4 pt-0">
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="flex w-full items-center justify-center rounded-md border border-transparent bg-amber-600 py-2 px-4 text-sm font-medium text-white hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;