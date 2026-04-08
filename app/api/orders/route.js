import { NextResponse } from 'next/server';
import { createOrder, getAllOrders } from '../../../services/orderService';

export async function GET() {
  try {
    const { statusCode, body: responseBody } = await getAllOrders();
    return NextResponse.json(responseBody, { status: statusCode });
  } catch (error) {
    console.error('Unhandled error in GET /api/orders:', error);
    return NextResponse.json(
      { message: 'An unexpected internal server error occurred.' },
      { status: 500 }
    );
  }
}

//To Create a New Order
export async function POST(request) {
  try {
    // 1. Extract data from the incoming request
    const body = await request.json();
    const { orderItems } = body;

    // The idempotency key is conventionally passed in the headers
    const idempotencyKey = request.headers.get('idempotency-key');

    // 2. Basic validation
    if (!idempotencyKey) {
      return NextResponse.json(
        { message: 'Idempotency-Key header is required.' },
        { status: 400 }
      );
    }

    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      return NextResponse.json(
        { message: 'Order items must be a non-empty array.' },
        { status: 400 }
      );
    }

    const invalidItem = orderItems.find(
      item =>
        !item ||
        typeof item.productId !== 'string' ||
        item.productId.trim() === '' ||
        typeof item.quantity !== 'number' ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
    );

    if (invalidItem) {
      return NextResponse.json(
        { message: 'Each order item must include a valid productId and a positive integer quantity.' },
        { status: 400 }
      );
    }

    // 3. Delegate the core logic to the order service
    const { statusCode, body: responseBody } = await createOrder({
      orderItems,
      idempotencyKey,
    });

    // 4. Return the response from the service
    return NextResponse.json(responseBody, { status: statusCode });

  } catch (error) {
    // This catches unexpected errors, like if the request body isn't valid JSON
    console.error('Unhandled error in POST /api/orders:', error);
    return NextResponse.json(
      { message: 'An unexpected internal server error occurred.' },
      { status: 500 }
    );
  }
}