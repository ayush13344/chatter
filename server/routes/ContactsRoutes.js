import { Router } from "express";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import { getAllContacts, getCintactsForDmList, SearchContacts } from "../controllers/ContactsControllers.js";

const contactsRoutes=Router();

contactsRoutes.post("/search",verifyToken,SearchContacts);
contactsRoutes.get("/get-contacts-for-dm",verifyToken,getCintactsForDmList);
contactsRoutes.get("/get-all-contacts",verifyToken,getAllContacts )

export default contactsRoutes;