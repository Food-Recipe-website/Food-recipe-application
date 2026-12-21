const jwt=require("jsonwebtoken")

// Middleware to verify the JWT token and authenticate users before allowing access to protected routes.
const verifyToken=(req,res,next)=>{
    const authorization = req.headers.authorization
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]

    if (!token) {
        return res.status(401).json({ message: "Authentication required" })
    }

    try {
        req.user = jwt.verify(token, process.env.SECRET_KEY)
        if (!req.user.id) {
            return res.status(401).json({ message: "Invalid token" })
        }
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" })
    }

    return next()
}

// Export the authentication middleware for use in protected backend routes.
module.exports=verifyToken
