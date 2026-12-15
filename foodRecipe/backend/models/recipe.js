const mongoose=require("mongoose")

const reviewSchema=mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    email:{
        type:String,
        required:true
    },
    rating:{
        type:Number,
        required:true,
        min:1,
        max:5
    },
    comment:{
        type:String,
        trim:true,
        maxlength:500,
        default:""
    }
},{timestamps:true})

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
    time:{
        type:String,
    },
    servings:{
        type:Number,
        min:1,
        default:2
    },
    category:{
        type:String,
        enum:["breakfast","lunch","snacks","dinner"],
        default:"dinner",
        required:true
    },
    coverImage:{
        type:String,
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    reviews:{
        type:[reviewSchema],
        default:[]
    }

},{timestamps:true})

module.exports=mongoose.model("Recipes",recipeSchema)