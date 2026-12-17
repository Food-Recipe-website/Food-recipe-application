const mongoose=require("mongoose")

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

module.exports=mongoose.model("Recipes",recipeSchema)