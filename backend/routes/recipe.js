const express=require("express")
const { getRecipes,getRecipe,addComment,getMyRating,rateRecipe,addRecipe,editRecipe,deleteRecipe,upload} = require("../controller/recipe")
const verifyToken = require("../middleware/auth")
const router=express.Router()

router.get("/",getRecipes) //Get all recipes
router.post("/:id/comments", verifyToken, addComment)
router.get("/:id/my-rating", verifyToken, getMyRating)
router.post("/:id/ratings", verifyToken, rateRecipe)
router.get("/:id",getRecipe) //Get recipe by id
router.post("/", verifyToken, upload.single("file"), addRecipe);
router.put("/:id", verifyToken, upload.single("file"), editRecipe);
router.delete("/:id",deleteRecipe) //Delete recipe

module.exports=router
