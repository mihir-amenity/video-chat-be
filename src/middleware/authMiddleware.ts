
import {Request ,Response ,NextFunction} from 'express';
import  jwt,{JwtPayload} from 'jsonwebtoken';
import dotenv from "dotenv"
import { User } from '../models/user.js';
dotenv.config();
export const authMiddleware=async(req:Request,res:Response,next:NextFunction)=>{
 const JWT_PASSWORD=process.env.JWT_SECRET ;
    try {
         if(req.headers && req.headers["authorization"]){
          const token = req.headers && req.headers["authorization"].split(' ')[1]
          const decoded=jwt.verify(token as string,JWT_PASSWORD as string);   
          
          const user=await User.findById((decoded as JwtPayload).userId);

          console.log("user details are ",user,user?.tokenVersion,"decode token version",(decoded as JwtPayload).tokenVersion);
          if(!user || user.tokenVersion !== (decoded as JwtPayload).tokenVersion){
            return res.status(401).json({
                success:false,
                message:"Unauthorized user"
            })
          }
          req.userId=(decoded as JwtPayload).userId;
          next();

    }
    } catch (error) {
        console.log(error);
          return res.status(401).json({ message: "Token expired" });
    }
 
}