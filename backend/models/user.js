const mongoose=require("mongoose")

// Define the user schema to store account details, authentication information, and password reset data.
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

// Export the User model for managing user accounts in MongoDB.
module.exports=mongoose.model("User",userSchema)
