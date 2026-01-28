import { Router } from "express";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import { getMessages, uploadFile } from "../controllers/MessagesControllers.js";
import multer from "multer";

const messagesRoutes=Router();
const upload =multer({dest:"uploads/files"});
messagesRoutes.post("/get-messages",verifyToken,getMessages);
messagesRoutes.post("/upload-file",verifyToken,upload.single("file"),uploadFile);
messagesRoutes.get("/test", (req, res) => {
    res.status(200).json({ message: "Messages route is working!" });
});



export default messagesRoutes;