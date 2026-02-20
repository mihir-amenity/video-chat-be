import mongoose from "mongoose";
import dotenv from "dotenv"

dotenv.config();
export const connectdb=async()=>{
    try { 
        if(!process.env.DATABASE_URL){
            throw new Error("dtabase url is not provided ")
        }
   await mongoose.connect(process.env.DATABASE_URL as  string);
     
 console.log('Connected to MongoDB');
     
    } catch (error) {
        console.log("Database connecdtion failed ",error)
    }
}
