const mongoose = require("mongoose");

const User = require("./models/User");

// Adds one point to the user. Returns the updated user, or null if the id is invalid or the user doesn't exist.
async function add_point_to_user(userId) {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        return null;
    }

    return await User.findByIdAndUpdate(
        userId,
        { $inc: { points: 1 } },
        { new: true }
    );
}

module.exports = { add_point_to_user };
