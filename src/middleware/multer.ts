import multer from "multer";
import dotenv from "dotenv";

dotenv.config();
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, process.env.MEDIAPATH || './uploads')
  
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
   
  cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
})

 export const upload = multer({ storage })