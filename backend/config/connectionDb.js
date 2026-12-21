// Import Mongoose to connect the Node.js application with MongoDB.
const mongoose=require("mongoose")

// Create an asynchronous function to establish the database connection.
const connectDb=async()=>{

    // Connect to MongoDB using the connection string stored in the environment variables.
    await mongoose.connect(process.env.CONNECTION_STRING)

    // Display a success message when the database connection is established.
    .then(()=>console.log("connected..."))
}

// Export the database connection function so it can be used in other backend files.
module.exports=connectDb
