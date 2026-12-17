const Recipes = require("../models/recipe");
const Comment = require("../models/comment");
const Rating = require("../models/rating");
const User = require("../models/user");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/images");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage: storage });


const getRecipes=async(req,res)=>{
    const recipes=await Recipes.find()
    return res.json(recipes)
}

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


const addRecipe = async (req, res) => {
    try {
        console.log("User:", req.user);
        console.log("Body:", req.body);
        console.log("Uploaded file:", req.file);

        const { title, ingredients, instructions, time, servings, category } = req.body;

        if (!title || !ingredients || !instructions) {
            return res.status(400).json({
                message: "Required fields can't be empty"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a recipe image"
            });
        }

        const parsedIngredients = typeof ingredients === "string"
            ? JSON.parse(ingredients)
            : ingredients;

        const newRecipe = await Recipes.create({
            title,
            ingredients: parsedIngredients,
            instructions,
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


const editRecipe=async(req,res)=>{
    const {title,ingredients,instructions,time}=req.body 
    let recipe=await Recipes.findById(req.params.id)

    try{
        if(recipe){
            let coverImage = req.file?.path || recipe.coverImage;
            await Recipes.findByIdAndUpdate(req.params.id,{...req.body,coverImage},{new:true})
            res.json({title,ingredients,instructions,time})
        }
    }
    catch(err){
        return res.status(404).json({message:err})
    }
    
}
const deleteRecipe=async(req,res)=>{
    try{
        await Recipes.deleteOne({_id:req.params.id})
        res.json({status:"ok"})
    }
    catch(err){
        return res.status(400).json({message:"error"})
    }
}

module.exports={getRecipes,getRecipe,addComment,getMyRating,rateRecipe,addRecipe,editRecipe,deleteRecipe,upload}
