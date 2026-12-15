const Recipes=require("../models/recipe")
const multer  = require('multer')

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, './public/images')
    },
    filename: function (req, file, cb) {
      const filename = Date.now() + '-' + file.fieldname
      cb(null, filename)
    }
  })
  
  const upload = multer({ storage: storage })

const getRecipes=async(req,res)=>{
    const recipes=await Recipes.find()
    return res.json(recipes)
}

const getRecipe=async(req,res)=>{
    const recipe=await Recipes.findById(req.params.id)
    res.json(recipe)
}

const addReview=async(req,res)=>{
    try{
        const rating=Number(req.body.rating)
        const comment=typeof req.body.comment === "string" ? req.body.comment.trim() : ""

        if(!Number.isInteger(rating) || rating < 1 || rating > 5){
            return res.status(400).json({message:"Rating must be between 1 and 5"})
        }
        if(comment.length > 500){
            return res.status(400).json({message:"Review cannot exceed 500 characters"})
        }

        const recipe=await Recipes.findById(req.params.id)
        if(!recipe){
            return res.status(404).json({message:"Recipe not found"})
        }

        const existingReview=recipe.reviews.find(review=>review.user.toString()===req.user.id)
        if(existingReview){
            existingReview.rating=rating
            existingReview.comment=comment
        }
        else{
            recipe.reviews.push({
                user:req.user.id,
                email:req.user.email,
                rating,
                comment
            })
        }

        await recipe.save()
        return res.json(recipe)
    }
    catch(error){
        return res.status(400).json({message:error.message})
    }
}

const addRecipe=async(req,res)=>{
    console.log(req.user)
    const {title,ingredients,instructions,time}=req.body
    const category=req.body.category || "dinner"
    const requestedServings=Number(req.body.servings)
    const servings=Number.isInteger(requestedServings) && requestedServings > 0 ? requestedServings : 2

    if(!title || !ingredients || !instructions)
    {
        res.json({message:"Required fields can't be empty"})
    }

    const newRecipe=await Recipes.create({
        title,ingredients,instructions,time,servings,category,coverImage:req.file.filename,
        createdBy:req.user.id
    })
   return res.json(newRecipe)
}

const editRecipe=async(req,res)=>{
    const {title,ingredients,instructions,time}=req.body
    let recipe=await Recipes.findById(req.params.id)

    try{
        if(recipe){
            let coverImage=req.file?.filename ? req.file?.filename : recipe.coverImage
            const requestedServings=Number(req.body.servings)
            const servings=Number.isInteger(requestedServings) && requestedServings > 0 ? requestedServings : recipe.servings || 2
            const category=req.body.category || recipe.category || "dinner"
            await Recipes.findByIdAndUpdate(req.params.id,{...req.body,servings,category,coverImage},{new:true,runValidators:true})
            res.json({title,ingredients,instructions,time,category})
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

module.exports={getRecipes,getRecipe,addReview,addRecipe,editRecipe,deleteRecipe,upload}