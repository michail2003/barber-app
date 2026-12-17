const mongoose = require("mongoose");

const RewardSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    min_points: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    active: {
        type: Boolean,
        default: true
    },
    expiration_date: {
        type: Date,
    },
    photo: {
        type: String,
        trim: true
    }
});

module.exports = mongoose.model("Reward", RewardSchema);