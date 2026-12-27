import express from 'express'
import dotenv from 'dotenv'
dotenv.config()
import { authGoogleController, deleteUserController, getUserInfoController, googleCallbackController, logoutController } from '../Controllers/auth.controller.js'
import session from 'express-session'
import { getUserInfo } from '../Middleware/getUser.middleware.js'
import { verifyToken } from '../Middleware/verifyToken.middleware.js'

const router = express.Router()

router.use(session({
    name: "oauth.state",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 10 * 60 * 1000, 
    },
  }))

router.get('/google' , authGoogleController)

router.get('/google/callback'  , googleCallbackController)

router.get("/me", verifyToken , getUserInfo , getUserInfoController);

router.get("/logout", logoutController);

router.delete("/delete/user",verifyToken , deleteUserController);


router.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: "Internal server error",
  });
});

export default router