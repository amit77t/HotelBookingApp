import User from "../models/user.js";

// middleware to protect routes and ensure user is authenticated
export const protect = async (req, res, next) => {
  
    const {userId} = req.auth; // Extract user ID from Clerk auth middleware 
    if (!userId) {
       res.json({success: false, message: "Unauthorized" });
    }else{
        const user = await User.findById(userId);
        req.user = user;
        next()
  }
}
