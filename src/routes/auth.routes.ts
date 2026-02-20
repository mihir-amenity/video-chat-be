import express from "express";
import {editprofile, login, signup  , refreshToken,verifyEmail, viewProfile,resetPassword,forgetpassword,logout, changePassword,decryptResponse} from "../controller/authController.js";
import multer from "multer";
import {upload} from "../middleware/multer.js"
import {authMiddleware} from "../middleware/authMiddleware.js"
 const userRouter=express.Router();


 userRouter.post("/signup",upload.single("profilepic"),signup);
 userRouter.post("/login",login);
 userRouter.get("/profile",authMiddleware,viewProfile);
 userRouter.post("/verify-email/:id",verifyEmail);
 userRouter.put("/update-profile",upload.single("profilepic"),authMiddleware,editprofile);
 userRouter.post("/forget-password",forgetpassword);
 userRouter.post("/reset-password/:resetToken",resetPassword)
 userRouter.post("/change-password",authMiddleware,changePassword)
 userRouter.post("/refresh-token",refreshToken);
 userRouter.post("/logout",authMiddleware,logout);
 userRouter.post("/decryptResponse",decryptResponse)

 export default  userRouter;