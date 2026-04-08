import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Product from '../../../models/Product';

export async function GET(request) {
  await dbConnect();

  const { searchParams } = new URL(request.url);
  const pageString = searchParams.get('page') ?? '1';
  const limitString = searchParams.get('limit') ?? '10';
  const page = parseInt(pageString, 10);
  const limit = parseInt(limitString, 10);


  //pagination validation
  if (Number.isNaN(page) || page < 1 || Number.isNaN(limit) || limit < 1) {
    return NextResponse.json(
      { message: 'Invalid pagination values. page and limit must be positive integers.' },
      { status: 400 }
    );
  }

  const skip = (page - 1) * limit;

  try {
    const products = await Product.find({})
      .skip(skip)
      .limit(limit);

    const totalProducts = await Product.countDocuments();
    const totalPages = Math.ceil(totalProducts / limit);

    return NextResponse.json({
      products,
      currentPage: page,
      totalPages,
      totalProducts,
    });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to fetch products', error: error.message }, { status: 500 });
  }
}