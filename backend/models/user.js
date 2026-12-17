const mongoose=require("mongoose")

const userSchema=mongoose.Schema({
    name:{
        type:String,
        trim:true,
        maxlength:100
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
    }
},{timestamps:true})

module.exports=mongoose.model("User",userSchema)