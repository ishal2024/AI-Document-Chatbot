import express from 'express'
import upload from '../Services/multer.service.js'
import { createChatController, deleteChatController, getChatDetailController, renameChatController } from '../Controllers/chat.controller.js'
import { verifyToken } from '../Middleware/verifyToken.middleware.js'



const router = express.Router()

router.use(verifyToken)



router.get("/:chatId", getChatDetailController);


router.post('/create' , upload.single("document") , createChatController)
router.delete('/delete/:chatId' , deleteChatController)

router.post("/rename", renameChatController);


export default router