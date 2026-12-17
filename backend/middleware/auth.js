const jwt=require("jsonwebtoken")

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
module.exports=verifyToken