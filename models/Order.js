import mongoose from "mongoose";


// its an Order schema
const OrderSchema = new mongoose.Schema({
    //it has an array of items in an order wich has productId,Quantity and the price

    items: [
        {
            productId: {
                type: mongoose.Types.ObjectId,
                ref: "product",
                required: true
            },
            productName: {
                type: String,
                required: true,
            },
            quantity: {
                type: Number,
                required: true,
                min: 1
            },
            price: {
                type: Number,
                required: true
            }
        }
    ],

    totalAmount: {
        type: Number,
        required: true
    },
    //HERE WE MAINTAIN THE ORDER STATUS WITH THE HELP OF ENUM
    status: {
        type: String,
        required: true,
        enum: ["INIT", "PROCESSING", "SUCCESS", "FAILED", "ROLLED_BACK"],
        default: "INIT"
    },
    idempotencyKey: {
        type: String,
        required: true,
        unique: true
    },


}, { timestamps: true })

const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema);

export default Order;