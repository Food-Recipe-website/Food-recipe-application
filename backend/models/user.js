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
    firebaseUid:{
        type:String
    },
    password:{
        type:String,
        required:false,
    },
    resetPasswordToken:{
        type:String,
        select:false
    },
    resetPasswordExpires:{
        type:Date,
        select:false
    }
},{timestamps:true})

module.exports=mongoose.model("User",userSchema)