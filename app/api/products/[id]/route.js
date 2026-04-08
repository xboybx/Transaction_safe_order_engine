import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import Product from '../../../../models/Product';

export async function GET(request, context) {
  await dbConnect();

  try {
    // Using the same pattern as the orders route to get the ID
    const { id } = context.params;

    if (!id || typeof id !== 'string') {
      return NextResponse.json(
        { message: 'Product ID is required and must be a string.' },
        { status: 400 }
      );
    }

    // Find the product in the database by its ID
    const product = await Product.findById(id);

    // If no product is found, return a 404 error
    if (!product) {
      return NextResponse.json(
        { message: `Product with ID ${id} not found.` },
        { status: 404 }
      );
    }

    // If the product is found, return it with a 200 status
    return NextResponse.json(product, { status: 200 });

  } catch (error) {
    console.error('Error fetching product:', error);
    
    // Handle cases where the provided ID is not a valid MongoDB ObjectId
    if (error.name === 'CastError') {
        return NextResponse.json(
            { message: `Invalid Product ID format for value: ${error.value}` },
            { status: 400 }
        );
    }

    // For all other errors, return a generic 500 server error
    return NextResponse.json(
      { message: 'An unexpected internal server error occurred.' },
      { status: 500 }
    );
  }
}