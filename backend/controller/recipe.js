const Recipes = require("../models/recipe");
const Comment = require("../models/comment");
const Rating = require("../models/rating");
const User = require("../models/user");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");

// Configure Multer to store uploaded recipe images in the public/images folder.
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/images");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Validate and normalize cooking steps before saving them to the database.
const normalizeRecipeSteps = (value) => {
    let steps = value
    if (typeof value === "string") {
        try {
            steps = JSON.parse(value)
        } catch {
            return { error: "Cooking steps must be valid JSON" }
        }
    }

    if (!Array.isArray(steps) || steps.length === 0) {
        return { error: "Add at least one cooking step" }
    }

    const normalizedSteps = []
    for (const [index, step] of steps.entries()) {
        const instruction = typeof step?.instruction === "string" ? step.instruction.trim() : ""
        const durationMinutes = Number(step?.durationMinutes)
        const heatLevel = step?.heatLevel
        const temperatureC = step?.temperatureC === undefined || step?.temperatureC === ""
            ? undefined
            : Number(step.temperatureC)

        if (!instruction) {
            return { error: `Add instructions for step ${index + 1}` }
        }
        if (!Number.isInteger(durationMinutes) || durationMinutes < 1) {
            return { error: `Enter a cooking time in minutes for step ${index + 1}` }
        }
        if (!["no-cook", "low", "medium", "high", "oven"].includes(heatLevel)) {
            return { error: `Choose a heat level for step ${index + 1}` }
        }
        if (heatLevel === "oven" && (!Number.isInteger(temperatureC) || temperatureC < 50 || temperatureC > 300)) {
            return { error: `Enter an oven temperature from 50 to 300°C for step ${index + 1}` }
        }

        normalizedSteps.push({
            instruction,
            durationMinutes,
            heatLevel,
            ...(heatLevel === "oven" ? { temperatureC } : {})
        })
    }

    return { steps: normalizedSteps }
}


// Fetch and return all recipes stored in the database.
const getRecipes=async(req,res)=>{
    const recipes=await Recipes.find()
    return res.json(recipes)
}

// Fetch a single recipe along with its comments and rating summary.
const getRecipe=async(req,res)=>{
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid recipe id" })
    }

    try {
        const recipe = await Recipes.findById(req.params.id).populate("createdBy", "email")

        if (!recipe) {
            return res.status(404).json({ message: "Recipe not found" })
        }

        const [comments, ratingSummary] = await Promise.all([
            Comment.find({ recipe: recipe._id })
                .sort({ createdAt: -1 })
                .limit(100)
                .select("authorEmail text createdAt")
                .lean(),
            Rating.aggregate([
                { $match: { recipe: recipe._id } },
                { $group: { _id: null, average: { $avg: "$value" }, count: { $sum: 1 } } }
            ])
        ])

        const recipeData = recipe.toObject()
        recipeData.email = recipe.createdBy?.email ?? null
        recipeData.comments = comments
        recipeData.averageRating = ratingSummary[0]?.average ?? 0
        recipeData.ratingCount = ratingSummary[0]?.count ?? 0

        return res.json(recipeData)
    } catch (error) {
        console.error("Get recipe error:", error)
        return res.status(500).json({ message: "Unable to load recipe details" })
    }
}

// Add a comment to a recipe after validating the input and user account.
const addComment = async (req, res) => {
    const text = typeof req.body.text === "string" ? req.body.text.trim() : ""

    if (!text || text.length > 1000) {
        return res.status(400).json({ message: "Comment must be between 1 and 1000 characters" })
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid recipe id" })
    }

    try {
        const [recipe, user] = await Promise.all([
            Recipes.findById(req.params.id).select("_id"),
            User.findById(req.user.id).select("email")
        ])

        if (!recipe) {
            return res.status(404).json({ message: "Recipe not found" })
        }
        if (!user) {
            return res.status(401).json({ message: "User account not found" })
        }

        const comment = await Comment.create({
            recipe: recipe._id,
            user: user._id,
            authorEmail: user.email,
            text
        })

        return res.status(201).json({
            _id: comment._id,
            authorEmail: comment.authorEmail,
            text: comment.text,
            createdAt: comment.createdAt
        })
    } catch (error) {
        console.error("Add comment error:", error)
        return res.status(500).json({ message: "Unable to post comment" })
    }
}

// Retrieve the current user's rating for a particular recipe.
const getMyRating = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid recipe id" })
    }

    try {
        const recipe = await Recipes.findById(req.params.id).select("_id")
        if (!recipe) {
            return res.status(404).json({ message: "Recipe not found" })
        }

        const rating = await Rating.findOne({ recipe: recipe._id, user: req.user.id }).select("value").lean()
        return res.json({ rating: rating?.value ?? null })
    } catch (error) {
        console.error("Get rating error:", error)
        return res.status(500).json({ message: "Unable to load your rating" })
    }
}

// Save or update a user's recipe rating and calculate the overall rating summary.
const rateRecipe = async (req, res) => {
    const value = Number(req.body.value)

    if (!Number.isInteger(value) || value < 1 || value > 5) {
        return res.status(400).json({ message: "Rating must be a whole number from 1 to 5" })
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid recipe id" })
    }

    try {
        const [recipe, user] = await Promise.all([
            Recipes.findById(req.params.id).select("_id"),
            User.findById(req.user.id).select("_id")
        ])

        if (!recipe) {
            return res.status(404).json({ message: "Recipe not found" })
        }
        if (!user) {
            return res.status(401).json({ message: "User account not found" })
        }

        const rating = await Rating.findOneAndUpdate(
            { recipe: recipe._id, user: user._id },
            { $set: { value } },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        )
        const [summary] = await Rating.aggregate([
            { $match: { recipe: recipe._id } },
            { $group: { _id: null, average: { $avg: "$value" }, count: { $sum: 1 } } }
        ])

        return res.json({
            rating: rating.value,
            averageRating: summary?.average ?? 0,
            ratingCount: summary?.count ?? 0
        })
    } catch (error) {
        console.error("Rate recipe error:", error)
        return res.status(500).json({ message: "Unable to save rating" })
    }
}


// Add a new recipe after validating its details, ingredients, cooking steps, and image.
const addRecipe = async (req, res) => {
    try {
        console.log("User:", req.user);
        console.log("Body:", req.body);
        console.log("Uploaded file:", req.file);

        const { title, ingredients, instructions, time, servings, category, steps } = req.body;

        if (!title || !ingredients || !instructions) {
            return res.status(400).json({
                message: "Required fields can't be empty"
            });
        }

        let parsedIngredients
        try {
            parsedIngredients = typeof ingredients === "string" ? JSON.parse(ingredients) : ingredients
        } catch {
            return res.status(400).json({ message: "Ingredients must be a valid list" })
        }
        if (!Array.isArray(parsedIngredients) || parsedIngredients.length === 0) {
            return res.status(400).json({ message: "Add at least one ingredient" })
        }

        let parsedSteps = []
        if (steps !== undefined) {
            const result = normalizeRecipeSteps(steps)
            if (result.error) {
                return res.status(400).json({ message: result.error })
            }
            parsedSteps = result.steps
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a recipe image"
            });
        }

        const newRecipe = await Recipes.create({
            title,
            ingredients: parsedIngredients,
            instructions,
            steps: parsedSteps,
            time,
            servings,
            category,
            coverImage: req.file.path,
            createdBy: req.user.id
        });

        return res.status(201).json(newRecipe);

    } catch (err) {
        console.error("Add Recipe Error:", err);

        return res.status(500).json({
            message: err.message
        });
    }
};


// Update an existing recipe with the fields and image provided by the user.
const editRecipe=async(req,res)=>{
    try {
        const recipe = await Recipes.findById(req.params.id)
        if (!recipe) {
            return res.status(404).json({ message: "Recipe not found" })
        }

        const updates = {}
        for (const field of ["title", "instructions", "time", "servings", "category"]) {
            if (req.body[field] !== undefined) updates[field] = req.body[field]
        }

        if (req.body.ingredients !== undefined) {
            try {
                updates.ingredients = typeof req.body.ingredients === "string"
                    ? JSON.parse(req.body.ingredients)
                    : req.body.ingredients
            } catch {
                return res.status(400).json({ message: "Ingredients must be a valid list" })
            }
            if (!Array.isArray(updates.ingredients) || updates.ingredients.length === 0) {
                return res.status(400).json({ message: "Add at least one ingredient" })
            }
        }

        if (req.body.steps !== undefined) {
            const result = normalizeRecipeSteps(req.body.steps)
            if (result.error) {
                return res.status(400).json({ message: result.error })
            }
            updates.steps = result.steps
            updates.instructions = result.steps
                .map((step, index) => `${index + 1}. ${step.instruction}`)
                .join("\n")
        }

        if (req.file) updates.coverImage = req.file.path

        const updatedRecipe = await Recipes.findByIdAndUpdate(
            recipe._id,
            { $set: updates },
            { new: true, runValidators: true }
        )
        return res.json(updatedRecipe)
    } catch (error) {
        console.error("Edit recipe error:", error)
        return res.status(500).json({ message: "Unable to update recipe" })
    }
}

// Delete a recipe from the database.
const deleteRecipe=async(req,res)=>{
    try{
        await Recipes.deleteOne({_id:req.params.id})
        res.json({status:"ok"})
    }
    catch(err){
        return res.status(400).json({message:"error"})
    }
}

// Export all recipe controller functions and the image upload middleware.
module.exports={getRecipes,getRecipe,addComment,getMyRating,rateRecipe,addRecipe,editRecipe,deleteRecipe,upload}
