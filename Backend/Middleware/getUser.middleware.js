import User from "../Models/user.model.js";

export async function getUserInfo(req,res,next){
  try {
    const user = await User.findById(req.userId)

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    req.user = user
    next()
  } catch (error) {
    next(error);
  }
}