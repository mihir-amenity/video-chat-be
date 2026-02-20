import express,{Request, Response} from "express";
import dotenv from "dotenv";
import {connectdb} from "./config/db.js";
import userRouter from "./routes/auth.routes.js";

const app=express();

const port=process.env.PORT||5000;
app.use(express.json());

connectdb();


app.use('/temp', express.static(process.env.MEDIAPATH || ''));
app.get("/",(req:Request,res:Response)=>{
  res.json("api is live and url is running .........")
})

app.use("/api/user",userRouter);
app.listen(port,()=>{
    console.log(`server is running on port ${port}`);
})



