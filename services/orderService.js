import mongoose from 'mongoose';
import dbConnect from '../lib/db';
import Product from '../models/Product';
import Order from '../models/Order';
import Idempotency from '../models/Idempotency';

// A mock function to simulate calling a payment gateway
const simulatePayment = async () => {
    // In a real-world scenario, this would involve an API call to a payment provider.
    return new Promise((resolve) => {
        setTimeout(() => {
            // Simulate a 95% success rate
            const isSuccess = Math.random() < 0.95;
            resolve({ success: isSuccess });
        }, 10000); // Simulate network latency
    });
};

export const createOrder = async ({ orderItems, idempotencyKey }) => {
    await dbConnect();

    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
        return {
            statusCode: 400,
            body: { message: 'Order items must be a non-empty array.' },
        };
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
        return {
            statusCode: 400,
            body: { message: 'Each order item must include a valid productId and a positive integer quantity.' },
        };
    }

    //Checking the order has idempotency key or is it a pending order

    /* fInd the key in db */
    let idempotencyRecord = await Idempotency.findOne({
        key: idempotencyKey,
    });

    /* If the key alredy there in the record
      and its related transaction is completed we return the response wich is generated
   */
    if (idempotencyRecord) {
        if (idempotencyRecord.stage === "completed") {
            return {
                statusCode: idempotencyRecord.responseStatus,
                body: idempotencyRecord.responseBody,
            };
        }

        /* if the key is there and its status is pending we sent to many requests  */
        return {
            statusCode: 429, //To many requests
            body: { message: "request is already being processed" },
        };
    } else {
        /* if there is no record found with the idempotency key we create new onw with processing */
        idempotencyRecord = new Idempotency({
            key: idempotencyKey,
            stage: "processing",
        });
        await idempotencyRecord.save();
    }


    /* Now we Create a session for whole transation and do the oprations and if the 
    Transaction is sucess then only we commit it to the databse if not we RollBack
    */

    const session = await mongoose.startSession();
    let orderDataForResponse;

    try {
        /* Create a  transaction with in the session to ensure the atomocity */
        await session.withTransaction(async () => {
            let totalAmount = 0;
            let productsToUpdate = [];
            let orderItemsWithPrice = [];


            //1.validate the stock and calculate Total
            for (const item of orderItems) {
                const product = await Product.findById(item.productId).session(session)
                if (!product) throw new Error(`Product with ID ${item.productId} not found.`)
                if (product.stock < item.quantity) {
                    throw new Error(`Insufficient stock for ${product.name}. Only ${product.stock} left.`)
                }

                totalAmount += Math.round(product.price * item.quantity)
                //Take the data to reduce stock in future 
                productsToUpdate.push({ product, quantity: item.quantity });
                orderItemsWithPrice.push({ ...item, price: product.price , productName: product.name});
            }

            // 2: Create the order document with a 'PROCESSING' status inside the transaction
            const newOrder = new Order({
                items: orderItemsWithPrice,
                totalAmount,
                status: 'PROCESSING',
                idempotencyKey,
            });
            await newOrder.save({ session });
            orderDataForResponse = newOrder.toObject(); // Store for the final response

            /* 3.Decrement the stock if avaliable */
            for (const { product, quantity } of productsToUpdate) {
                product.stock -= quantity;
                await product.save({ session })
            }


            /* 3.stimulate the payment function */
            const paymentResult = await simulatePayment();
            if (!paymentResult.success) {
                throw new Error('Payment failed.');
            }

            /* 4.Finalize the order status */
            // NEW: If payment is successful, update the order status to 'SUCCESS'
            await Order.findByIdAndUpdate(newOrder._id, { status: 'SUCCESS' }, { session });
            orderDataForResponse.status = 'SUCCESS'
        }); // Transaction commits here if no errors were thrown

        // 5: If the transaction was successful, finalize the idempotency record
        const finalResponse = {
            statusCode: 201,
            body: { orderId: orderDataForResponse._id, status: orderDataForResponse.status, totalAmount: orderDataForResponse.totalAmount },
        };
        idempotencyRecord.stage = 'completed';
        idempotencyRecord.responseStatus = finalResponse.statusCode;
        idempotencyRecord.responseBody = finalResponse.body;
        await idempotencyRecord.save();

        return finalResponse;
    } catch (error) {
        //Handle rollBack and failure
        const failureStatus = error.message === 'Payment failed.' ? 'FAILED' : 'ROLLED_BACK'

        if (orderDataForResponse) {
            // NEW: This update happens outside the transaction, as it has already been rolled back
            await Order.findByIdAndUpdate(orderDataForResponse._id, { status: failureStatus })
        }

        const errorResponse = {
            statusCode: 400,
            body: { message: error.message },
        };

        // NEW: Even on failure, we complete the idempotency record to store the error result
        idempotencyRecord.stage = 'completed';
        idempotencyRecord.responseStatus = errorResponse.statusCode;
        idempotencyRecord.responseBody = errorResponse.body;
        await idempotencyRecord.save();

        return errorResponse;
    } finally {
        // NEW: Always ensure the session is closed to release database resources
        session.endSession();
    }
};

export const getOrderById = async (orderId) => {
    await dbConnect();
    const order = await Order.findById(orderId);

    if (!order) {
        return {
            statusCode: 404,
            body: { message: `Order with ID ${orderId} not found.` },
        };
    }

    // We can select which fields to return for security and efficiency
    const orderDetails = {
        orderId: order._id,
        status: order.status,
        totalAmount: order.totalAmount,
        items: order.items,
        createdAt: order.createdAt,
    };

    return {
        statusCode: 200,
        body: orderDetails,
    };
};

export const getAllOrders = async () => {
    await dbConnect();
    const orders = await Order.find().sort({ createdAt: -1 }).lean();

    const formattedOrders = orders.map(order => ({
        orderId: order._id?.toString?.() ?? order._id,
        status: order.status,
        totalAmount: order.totalAmount,
        items: order.items.map(item => ({
            productId: item.productId?.toString?.() ?? item.productId,
            productName: item.productName,
            quantity: item.quantity,
            price: item.price,
        })),
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        idempotencyKey: order.idempotencyKey,
    }));

    return {
        statusCode: 200,
        body: { orders: formattedOrders },
    };
};

