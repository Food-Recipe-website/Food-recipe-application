const Recipes=require("../models/recipe")
const multer  = require('multer')


const cloudinary = require("../config/cloudinary");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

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
    const recipe=await Recipes.findById(req.params.id)
    res.json(recipe)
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

module.exports={getRecipes,getRecipe,addRecipe,editRecipe,deleteRecipe,upload}
