const mongoose = require("mongoose")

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

commentSchema.index({ recipe: 1, createdAt: -1 })

module.exports = mongoose.model("Comment", commentSchema)
