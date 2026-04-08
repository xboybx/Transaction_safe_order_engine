import mongoose from "mongoose";

/* Schema for a Single Product */
const ProductSchema =  new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true,
    },
     description: {
        type: String,
        required: true,
    },
    imageUrl: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    price:{
        type:Number,
        required:true,
        min : 0,
    } ,
    stock:{
        type:Number,
        required:true,
        min:0,
        validate:{
            validator : Number.isInteger,
            message :  '{VALUE} is not an integer value for stock',
        }
    }
})

const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);

export default Product;