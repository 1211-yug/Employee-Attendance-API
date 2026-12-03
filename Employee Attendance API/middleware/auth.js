import jwt from "jsonwebtoken";

const auth = (req, res, next) => {
    try{
        const token = req.headers.authorization?.split(" ")[1];

        if(!token){
            return res.status(401).json({
                success:false,
                message: "Token not provided."
            })
        }

        const decoded = jwt.verify(
            token, 
            process.env.JWT_SECRET_KEY
        );

        req.faculty = decoded;

        next();

    }catch(error){
        return res.status(401).json({
            success:false,
            message:"Invaild And Expired Token"
        })
    }
}

export default auth;