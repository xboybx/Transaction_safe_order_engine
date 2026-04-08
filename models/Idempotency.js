import mongoose from "mongoose";

//This schmea helps us to termimate or to not create duplicate orders with the help of Idempotency key 
/* 
when an order arrives , we take its IdempotencyKey and check it this schmea if found and staus complete we,send back the savedResponse
if the key status is processing we send an error of multiple tries and try again later 
if empty we init with processing
*/

// This schema helps us to terminate or to not create duplicate orders with the help of an Idempotency key.
const IdempotencySchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        unique: true
    },
    stage: {
        type: String,
        required: true,
        enum: ["processing", "completed"]
    },
    responseStatus: {
        type: Number
    },
    responseBody: {
        type: Object
    },
}, { timestamps: true });

const Idempotency = mongoose.models.Idempotency || mongoose.model("Idempotency", IdempotencySchema);

export default Idempotency;