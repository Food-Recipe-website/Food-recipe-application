const mongoose=require("mongoose")

// Define the schema for individual cooking steps, including instructions, cooking time, and heat settings.
const recipeStepSchema = mongoose.Schema({
    instruction: {
        type: String,
        required: true,
        trim: true
    },
    durationMinutes: {
        type: Number,
        required: true,
        min: 1
    },
    heatLevel: {
        type: String,
        required: true,
        enum: ["no-cook", "low", "medium", "high", "oven"]
    },
    temperatureC: {
        type: Number,
        min: 50,
        max: 300
    }
}, { _id: false })

// Define the main recipe schema to store recipe details and link each recipe to its creator.
const recipeSchema=mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    ingredients:{
        type:Array,
        required:true
    },
    instructions:{
        type:String,
        required:true
    },
    steps:{
        type:[recipeStepSchema],
        default:[]
    },
    time:{
        type:String,
    },
    servings:{
        type:Number,
    },
    category:{
        type:String,
        enum:["breakfast","lunch","snacks","dinner"],
        default:"dinner"
    },
    coverImage:{
        type:String,
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }

},{timestamps:true})

// Export the Recipes model for creating, retrieving, updating, and deleting recipes.
module.exports=mongoose.model("Recipes",recipeSchema)
