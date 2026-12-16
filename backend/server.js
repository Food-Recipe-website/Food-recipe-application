
const express = require("express")
const app = express()
require("dotenv").config()

const connectDb = require("./config/connectionDb")
const cors = require("cors")

const PORT = process.env.PORT || 3000


app.use(cors({
    origin: [
        "https://food-recipe-application-1.onrender.com",
        "https://food-recipe-application-frontend-git-main-pallavennela88-9740.vercel.app"
    ]
}))

app.use(express.json())
app.use(express.static("public"))


app.get("/", (req, res) => {
    res.send("Food Recipe Backend is Running Successfully!")
})


app.use("/", require("./routes/user"))
app.use("/recipe", require("./routes/recipe"))


app.get("/health", (req, res) => {
    res.status(200).json({
        message: "Backend is running"
    })
})


connectDb()

app.listen(PORT, "0.0.0.0", () => {
    console.log(`App is listening on port ${PORT}`)
})
