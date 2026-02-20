import dotenv from "dotenv";
import { User } from "../models/user.js";
import { Request,Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { hashToken, generateAccesstoken } from "../helper/helper.js";
import {encryptJSON, decryptJSON} from "../middleware/hashingResponse.js";


dotenv.config();

const key = Buffer.from(process.env.SECRET_HASH as string, "hex");
const iv= Buffer.from(process.env.IV_HASH as string, "hex");
export const signup=async(req:Request,res:Response)=>{
   
    const {firstname,lastname,email,password,phone}=req.body;
    
    try {
        if (!firstname || !lastname||  !email || !password || !phone   || !req.file) {
      return res.status(403).json({
        success: false,
        message: "Please provide all details to continue !!",
      });
    }
    if(password.length<8 ||  password.length>16){
         return res.status(403).json({
        success: false,
        message: "password length must be between 8 to 16 characters ",
      });
    }
      const existingUser=await User.findOne({email});
      if(existingUser){
         return res.status(400).json({
        success: true,
        message: "User is already exists !!",
      });
      }
      let hashpassword;
     hashpassword=await bcrypt.hash(password,10)

     const user=await User.create({
        firstname:firstname,
        lastname:lastname,
        email:email,
        password:hashpassword,
        phonenumber:phone,
        profilePic: `/temp/${req.file.filename}`
     })
        const transportes = await nodemailer.createTransport({
           service: "Gmail",
           auth: {
             user: process.env.EMAIL_USER,
             pass: process.env.EMAIL_PASS,
           },
         });
           const verifyLink = `${process.env.FRONTEND_URL}/verify/${user._id}`;
      await transportes.sendMail({
        to: email,
        subject: "Verify Your Email",
        html: `
  <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
    <div style="max-width:600px; margin:auto; background:#ffffff; border-radius:8px; overflow:hidden;">
      
      <div style="background:#4f46e5; padding:20px; text-align:center;">
        <h1 style="color:#ffffff; margin:0;">Welcome, ${firstname} 👋</h1>
      </div>

      <div style="padding:30px; color:#333;">
        <p style="font-size:16px;">
          Thanks for signing up! Please verify your email address to activate your account.
        </p>

        <div style="text-align:center; margin:30px 0;">
          <a href="${verifyLink}"
            style="
              background:#4f46e5;
              color:#ffffff;
              padding:14px 28px;
              text-decoration:none;
              font-size:16px;
              border-radius:6px;
              display:inline-block;
            ">
            Verify Email
          </a>
        </div>

        <p style="font-size:14px; color:#555;">
          This verification link will expire in <strong>1 hour</strong>.
        </p>

        <p style="font-size:14px; color:#555;">
          If you did not create this account, you can safely ignore this email.
        </p>

        <hr style="margin:30px 0; border:none; border-top:1px solid #eee;" />

        <p style="font-size:12px; color:#999; text-align:center;">
          © ${new Date().getFullYear()} Your App Name. All rights reserved.
        </p>
      </div>

    </div>
  </div>`,
      });
      console.log("verification mail has been sent to user ::;");
      let hashedresponse;

     
       if(process.env.IS_HASH==="true"){
        hashedresponse=encryptJSON(user);
       }
      return res.status(200).json({
        success:true,
        message:"User created successfully and verification email sent",
        hashedresponse,
      })

     
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success:false,
            message:"Error in signup",
            error
        })
    }
}

export const verifyEmail=async(req:Request,res:Response)=>{
    const {id}=req.params;
    try {
        const user=await User.findById(id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"No user found plaease try again signup"
            })
        }
        user.isverified=true;
        await user.save();
        return res.status(200).json({
            success:true,
            message:"Email verified successfully"
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success:false,
            message:"Error in email verification",
            error
        })
    }
}

export const login=async(req:Request,res:Response)=>{
    const {email,password}=req.body;
    try {
        
        if(!email || !password){
            return res.status(400).json({
                success:false,
                message:"Please provide all details to continue !!"
            })
        }
        const user=await User.findOne({email})
        if (!user) {
      return res.status(401).json({
        success: false,
        message: "User is not registered",
      });
    }

    const isMatch=await bcrypt.compareSync(password,user.password);


 
    if(!isMatch){
         return res.status(401).json({
        success: false,
        message: "Password is not matched",
      });
    }
      
    const accesstoken=generateAccesstoken(user._id.toString(),user.tokenVersion);
    const refreshToken = jwt.sign({ id: user._id.toString(), tokenVersion: user.tokenVersion }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
    user.refreshTokenHash = hashToken(refreshToken);
     console.log("accesstoken",accesstoken);
     await user.save();
     const response={
        success: true,
      name: user.firstname,
      email: user.email,
      token: accesstoken,
      refreshToken: refreshToken,
      message: "User Logged in sucessfully",
     }

     console.log(process.env.IS_HASH,"is hash true or false");
     if(process.env.IS_HASH==="true"){
        const {encryptedData}=encryptJSON(response);
        return res.status(200).json({
         
         encryptedData,
            message:"User Logged in sucessfully",
        });
     }
     else{
        return res.status(200).json(response);
     }
    
    

    } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Login Failed !!",
    });
    }
}

export const refreshToken=async(req:Request,res:Response)=>{
    const {refreshToken}=req.body;
    try {
        const hashed=hashToken(refreshToken);
        const user=await User.findOne({refreshTokenHash:hashed});
        if(!user){
            return res.status(401).json({
                success:false,
                message:"Invalid refresh token"
            })
        }

        const accesstoken=generateAccesstoken(user._id.toString(),user.tokenVersion);
         const resposne={
            success:true,
            message:"new access token generated successfully",
            token:accesstoken,
         }
         if(process.env.IS_HASH==="true"){
            const {encryptedData}=encryptJSON(resposne);
            return res.status(200).json({
                
                encryptedData,
                message:"new access token generated successfully"
            })
         } else{
            return res.json({
            resposne
        })
         }
       
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Error in generating new access token please try again later !!"
        })
    }
}
export const logout=async(req:Request,res:Response)=>{
     const userid=req.userId;
    try {
        const user=await User.findById(userid);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
        user.refreshTokenHash="";
        user.tokenVersion+=1;
        await user.save();  
            return res.json({
        success:true,
        message:"User logged out successfully"
            })
            } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Error in logout please try again later !!"
        })
    }
}
        
export const viewProfile=async(req:Request,res:Response)=>{
    try {

        const id=req.userId;
        
        const user=await User.findById(id);
        console.log("user in the profile is ",user,id);
       
        if(!user){
        return res.status(401).json({
        success: false,
        message: "User is not Found !!",
      });
        }

        let resposne={
            success:true,
            message:"User profile fetched successfuylly !!",
            user
        }
        if(process.env.IS_HASH==="true"){
            const {encryptedData}=encryptJSON(resposne);
            return res.status(200).json({
                
                encryptedData,
                message:"User profile fetched successfuylly !!"
            })
        } else{

        return res.json({
         resposne
        })
    }     
        
    } catch (error) {
        console.log(error);
        
       return res.status(500).json({
      success: false,
      message: "Error in profile fetching please try again later !!",
    });  
    }
}

export const editprofile=async(req:Request,res:Response)=>{
    const userid=req.userId;
     console.log("useris in the edit :::",userid);
     
    const {firstname,lastname,email}=req.body;
    try {
     const user=await User.findById(userid);
     if(!user){
        return res.status(404).json({ 
            success: false, 
            message: "User not found" 
        });
     }
     if(firstname){
        user.firstname=firstname
     }
      if(lastname){
        user.lastname=lastname
     } if(email){
        user.email=email
     }
     if (req.file) {
    user.profilePic = `/temp/${req.file.filename}`;
}
       await user.save();
      
       if(process.env.IS_HASH==="true"){
        const resposne={
            success:true,
            message:"User Updated successfully",
            user
        }
        const {encryptedData}=encryptJSON(resposne);
        return res.status(200).json({
            
            encryptedData,
            message:"User Updated successfully"
        })
       }
       else{
      return res.json({
        success:true,
        message:"User Updated successfully",
        user
      })
    }
        
    } catch (error) {
         console.log(error);
        return res.status(500).json({
      success: false,
      message: "Error in profile  update  try again later !!",
    });  
    }
}

export const forgetpassword = async (req: Request, res: Response) => {
  const { email } = req.body;
console.log("Forget Password Request Received for:", req.body.email);
  try {
    const user = await User.findOne({ email: email });
    console.log("user at forget passowrd ",user);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    const resetToken = crypto.randomBytes(20).toString("hex");
    console.log(resetToken);
    user.resetToken = resetToken;
    await user.save();
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    await transporter.sendMail({
      to: email,
      subject: "Reset Password",
      html: `<p>Here is your reset password link:</p>
    <a href="${resetLink}">${resetLink}</a>
    <p>This link will expire in 15 minutes.</p>`,
    });
    res.status(200).json({
      success: true,
      message: "Reset password link sent successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong !! please try again later !!",
    });
  }
}; 

export const resetPassword = async (req: Request, res: Response) => {
  const { resetToken } = req.params;
  const { newPassword, confirmPassword } = req.body;
  try {
    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: "reset token not passed to the header",
      });
    }
    const user = await User.findOne({ resetToken });
    console.log("user form reset",user);
    
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
    if (newPassword !== confirmPassword) {
      return res.json({
        success: false,
        message: "Password must be same for the new and confirm new",
      });
    }
    const issamw = await bcrypt.compare(newPassword, user.password);
    if (issamw) {
      return res.json({
        success: false,
        message: "New password must be different from old password",
      });
    }
    if (!(newPassword.length > 8 && newPassword.length < 16))
      return res.json({
        success: false,
        message: "password must be between 8 and 16 characters long",
      });
      
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    
    // Clear the token so it can't be reused
    user.resetToken = ""; 
    
    await user.save();

      return res.json({
        success:true,
        message:"Password CHnaged sucessfully",
      })
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Reset password failed please try again later !!",
    });
  }
};

export const changePassword = async (req: Request, res: Response) => {
  const userId = req.userId;
  const { currentPassword, newPassword, confirmNewPassword } = req.body;
    try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }
    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match",
      });
    }   
    if (newPassword.length < 8 || newPassword.length > 16) {
      return res.status(400).json({
        success: false,
        message: "New password must be between 8 and 16 characters long",
      });
    }
    const isSameAsCurrent = await bcrypt.compare(newPassword, user.password);
    if (isSameAsCurrent) {
        return res.status(400).json({
            success: false,
            message: "New password must be different from current password",
          });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    return res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Error changing password, please try again later",
    });
  }
}

export const decryptResponse=async(req:Request,res:Response)=>{
    const {encryptedData}=req.body;
    try {
         const decipher = crypto.createDecipheriv(
            "aes-256-cbc",
            key,
           iv,
          );
        
          let decrypted = decipher.update(encryptedData, "hex", "utf8");
          decrypted += decipher.final("utf8");
           const resposne= JSON.parse(decrypted);
          return res.json({
            success: true,
            decryptedData: resposne,
          });
        
        
    } catch (error) {
        console.error(error);
        return res.status(500).json({
          success: false,
          message: "Error in decrypting data",
        });
    }
}