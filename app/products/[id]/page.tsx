"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useCart } from '../../../context/CartContext';
import { ShoppingCart, Loader2 } from 'lucide-react';

// Define the shape of the Product
interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
}

export default function ProductDetailPage() {
  const params = useParams();
  const id = params?.id as string | undefined;
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(`/api/products/${id}`);
        if (!response.ok) {
          if (response.status === 404) {
            setNotFound(true);
            return;
          }
          throw new Error('Failed to fetch product');
        }
        const data: Product = await response.json();
        setProduct(data);
      } catch (error) {
        console.error(error);
        // Handle error state, maybe show a message to the user
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-amber-500" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex justify-center items-center h-screen text-center text-xl text-gray-700 dark:text-gray-200">
        Product not found.
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-black">
      <div className="pt-6">
        <div className="mx-auto mt-6 max-w-2xl sm:px-6 lg:grid lg:max-w-7xl lg:grid-cols-2 lg:gap-x-8 lg:px-8">
          <div className="aspect-w-3 aspect-h-4 overflow-hidden rounded-lg lg:block">
            <Image
              src={product.imageUrl}
              alt={product.name}
              width={800}
              height={800}
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="mt-10 lg:mt-0">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">{product.name}</h1>
            <p className="text-3xl tracking-tight text-gray-900 dark:text-gray-300 mt-4">${product.price.toFixed(2)}</p>
            <div className="mt-6">
              <h3 className="sr-only">Description</h3>
              <div className="space-y-6">
                <p className="text-base text-gray-900 dark:text-gray-400">{product.description}</p>
              </div>
            </div>
            <div className="mt-10">
              <p className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.stock > 0 ? `In Stock: ${product.stock}` : 'Out of Stock'}
              </p>
            </div>
            <div className="mt-10">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex w-full items-center justify-center rounded-md border border-transparent bg-amber-600 py-3 px-8 text-base font-medium text-white hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}