import crypto from "crypto";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

 export const hashToken=(token:string)=>{
    return crypto.createHash("sha256").update(token).digest("hex");
}

export const generateAccesstoken=(userId:string,tokenVersion:number)=>{
   console.log("generateAccesstoken",userId,tokenVersion);
 return jwt.sign(
    { userId: userId, tokenVersion: tokenVersion },
    process.env.JWT_SECRET as string,
    { expiresIn: "7h" }
  );
}