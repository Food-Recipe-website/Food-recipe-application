const mongoose = require("mongoose")

// Define the comment schema to store recipe comments along with user details and timestamps.
const commentSchema = mongoose.Schema({
    recipe: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Recipes",
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    authorEmail: {
        type: String,
        required: true
    },
    text: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    }
}, { timestamps: true })

// Create an index to efficiently retrieve comments for a recipe in latest-first order.
commentSchema.index({ recipe: 1, createdAt: -1 })

// Export the Comment model for database operations.
module.exports = mongoose.model("Comment", commentSchema)
