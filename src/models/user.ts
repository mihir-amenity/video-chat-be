import mongoose, { Schema } from "mongoose";

const userSchema=new Schema({
    firstname:{type:String,required:true},
    lastname:{type:String,required:true},
    password:{type:String,required:true},
    email:{type:String,required:true,unique:true },
    phonenumber:{type: String,
  required: true,
  minlength: 10,
  maxlength: 15 
    },
    refreshTokenHash: String,  
    tokenVersion: { type: Number, default: 0 },
    profilePic:{type:String,required:true},
    isActive:{type:Boolean,default:false},
    isverified:{type:Boolean,default:false},
    resetToken:{type:String},
    
},{
    timestamps:true
});

export const User=mongoose.model("User",userSchema);