const mongoose = require("mongoose")

// Define the rating schema to store user ratings for individual recipes.
const ratingSchema = mongoose.Schema({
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
    value: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    }
}, { timestamps: true })

// Ensure each user can submit only one rating per recipe.
ratingSchema.index({ recipe: 1, user: 1 }, { unique: true })

// Export the Rating model for database operations.
module.exports = mongoose.model("Rating", ratingSchema)
