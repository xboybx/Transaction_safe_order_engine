import { NextResponse } from 'next/server';
import { getOrderById } from '../../../../services/orderService';


///To fetch Oder By Id
export async function GET(request, context) {
  try {
    // 1. The 'id' from the URL is available in the 'params' object
    const { id } = context.params;

    // 2. Basic validation
    if (!id || typeof id !== 'string') {
      return NextResponse.json(
        { message: 'Order ID is required and must be a string.' },
        { status: 400 }
      );
    }

    // 3. Delegate the logic to the order service
    const { statusCode, body: responseBody } = await getOrderById(id);

    // 4. Return the response from the service
    return NextResponse.json(responseBody, { status: statusCode });

  } catch (error) {
    console.error(`Unhandled error in GET /api/orders/[id]:`, error);
    if (error?.name === 'CastError') {
      return NextResponse.json(
        { message: `Invalid Order ID format: ${error.value}` },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { message: 'An unexpected internal server error occurred.' },
      { status: 500 }
    );
  }
}