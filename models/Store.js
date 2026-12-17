const mongoose = require("mongoose");

const StoreSchema = new mongoose.Schema({
    
    barbershop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BarberShop',
        required: true
    },
    Product_name: {
        type: String,
        required: true,
        trim: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    },
    description: {
        type: String,
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    photo: {
        type: String,
        trim: true
    }
});

// shop page looks up products by shop and stock
StoreSchema.index({ barbershop: 1, quantity: 1 });

module.exports = mongoose.model("Store", StoreSchema);