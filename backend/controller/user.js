const User = require("../models/user")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

const userSignUp = async (req, res) => {
    const { name, email, password } = req.body
    if (!name?.trim() || !email?.trim() || !password) {
        return res.status(400).json({ message: "Full name, email and password are required" })
    }
    if (password.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters" })
    }
    let user = await User.findOne({ email })
    if (user) {
        return res.status(400).json({ error: "Email is already exist" })
    }
    const hashPwd = await bcrypt.hash(password, 10)
    const newUser = await User.create({
        name: name.trim(), email: email.trim(), password: hashPwd
    })
    let token = jwt.sign({ email, id: newUser._id }, process.env.SECRET_KEY)
    return res.status(200).json({
        token,
        user: { _id: newUser._id, name: newUser.name, email: newUser.email }
    })

}

const userLogin = async (req, res) => {
    const { email, password } = req.body
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password is required" })
    }
    let user = await User.findOne({ email })
    if (user && await bcrypt.compare(password, user.password)) {
        let token = jwt.sign({ email, id: user._id }, process.env.SECRET_KEY)
        return res.status(200).json({
            token,
            user: { _id: user._id, name: user.name, email: user.email }
        })
    }
    else {
        return res.status(400).json({ error: "Invaild credientials" })
    }
}


const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            email: user.email
        });

    } catch (error) {
        console.error("Get user error:", error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


module.exports = { userLogin, userSignUp, getUser }
