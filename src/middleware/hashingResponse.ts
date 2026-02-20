
import crypto from "crypto";
import { Request, Response,NextFunction } from "express";

const key = Buffer.from(process.env.SECRET_HASH as string, "hex");
const iv= Buffer.from(process.env.IV_HASH as string, "hex");

 export function encryptJSON(jsonObject:any) {
  
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);


  const jsonString = JSON.stringify(jsonObject);

  let encrypted = cipher.update(jsonString, "utf8", "hex");
  encrypted += cipher.final("hex");

  return {
   
    encryptedData: encrypted
  };
}


 export function decryptJSON(encryptedData:any, iv:any, key:any) {
  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    key,
    Buffer.from(iv, "hex")
  );

  let decrypted = decipher.update(encryptedData, "hex", "utf8");
  decrypted += decipher.final("utf8");


  return JSON.parse(decrypted);
}


