import { compare } from "bcrypt";
import User from "../models/UserModel.js";
import jwt from "jsonwebtoken";
import { renameSync ,unlinkSync} from "fs";

const maxAge=3*24*60*60*1000;
const createToken=(email,userId)=>{
    return jwt.sign({email,userId},process.env.JWT_KEY,{expiresIn:maxAge});
}
export const signup=async(request,response,next)=>{
    try{
        const {email,password}=request.body;
        if(!email|| !password){
            return response.status(400).send("Email and password are required");
        }
        const user=await User.create({email,password});
        response.cookie("jwt",createToken(email,user.id),{
            maxAge,
            secure:true,
            sameSite:"None",
        });
        return response.status(201).json({user:{
            id:user.id,
            email:user.email,
            profileSetup:user.profileSetup,
        }})
    }
    catch(error){
        console.log({error});
        return response.status(500).send("Internal server error");
    }
};

export const login=async(request,response,next)=>{
    try{
        const {email,password}=request.body;
        if(!email|| !password){
            return response.status(400).send("Email and password are required");
        }
        const user=await User.findOne({email});
        if(!user){
            return response.status(404).send("User not found");
        }
        const auth=await compare(password,user.password);
        if(!auth){
            return response.status(400).send("password is incorrect");
        }
        response.cookie("jwt",createToken(email,user.id),{
            maxAge,
            secure:true,
            sameSite:"None",
        });
        return response.status(201).json({user:{
            id:user.id,
            email:user.email,
            profileSetup:user.profileSetup,
            firstName:user.firstName,
            lastName:user.lastName,
            image:user.image,
            color:user.color,
        }})
    }
    catch(error){
        console.log({error});
        return response.status(500).send("Internal server error");
    }
};

export const getUserInfo = async (request, response) => {
    try {
        console.log("User ID from token:", request.user?.id); // Debugging log
        
        // Use request.user.id instead of request.UserId
        const userData = await User.findById(request.user?.id);

        if (!userData) {
            return response.status(404).json({ message: "User with the given id not found" });
        }

        return response.status(200).json({
            id: userData.id,
            email: userData.email,
            profileSetup: userData.profileSetup,
            firstName: userData.firstName,
            lastName: userData.lastName,
            image: userData.image,
            color: userData.color,
        });
    } catch (error) {
        console.error("Error in getUserInfo:", error);
        return response.status(500).json({ message: "Internal server error" });
    }
};


export const updateProfile=async(request,response,next)=>{
    try{
        const userId=request.user;
        console.log("User ID from request:", userId)
       const {firstName,lastName,color}=request.body;
       if(!firstName || !lastName ){
        return response.status(400).send("first name ,last name and color is required");
       }
       const userData =await User.findByIdAndUpdate(userId,{
        firstName,lastName,color,profileSetup:true
       },{new:true,runValidators:true});
       return response.status(200).json({
     
        id:userData.id,
        email:userData.email,
        profileSetup:userData.profileSetup,
        firstName:userData.firstName,
        lastName:userData.lastName,
        image:userData.image,
        color:userData.color,
 
       });
    }
    catch(error){
        console.log({error});
        return response.status(500).send("Internal server error");
    }
};


export const addProfileImage = async (request, response) => {
    try {
      if (!request.file) {
        return response.status(400).json({ error: "File is required" });
      }
  
      // Generate file path
      const filePath = `uploads/profiles/${Date.now()}_${request.file.originalname}`;
      renameSync(request.file.path, filePath);
  
      // Update user profile image
      const updatedUser = await User.findByIdAndUpdate(
        request.userId, 
        { image: filePath }, 
        { new: true, runValidators: true }
      );
  
      if (!updatedUser) {
        return response.status(404).json({ error: "User not found" });
      }
  
      return response.status(200).json({
        image: updatedUser.image,
        message: "Profile image updated successfully",
      });
  
    } catch (error) {
      console.error("Error updating profile image:", error);
      return response.status(500).json({ error: "Internal server error" });
    }
  };

export const removeProfileImage=async(request,response,next)=>{
    try{
        const userId=request.user;
        const user =await User.findById(userId);
        if(!user){
            return response.status(404).send("User not found");
        }
        if (user.image) {
            try {
              unlinkSync(user.image);
            } catch (unlinkError) {
              console.error("Error deleting image:", unlinkError);
            }
          }
       user.image=null;
       await user.save();
       return response.status(200).send("Profile image removed successfully");
    }
    catch(error){
        console.log({error});
        return response.status(500).send("Internal server error");
    }
};

export const logout = async (req, res, next) => {
    try {
        res.cookie("jwt", "", {
            httpOnly: true, // Prevents client-side access
            secure: process.env.NODE_ENV === "production", // Secure only in production
            sameSite: "None", // Required for cross-site cookies
            expires: new Date(0), // Properly clears the cookie
        });

        return res.status(200).json({ message: "Logout successful" });
    } catch (error) {
        console.error("Logout Error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

