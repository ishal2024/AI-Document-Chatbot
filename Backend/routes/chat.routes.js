import express from 'express'
import upload from '../Services/multer.service.js'
import { createChatController, deleteChatController } from '../Controllers/chat.controller.js'
import { verifyToken } from '../Middleware/verifyToken.middleware.js'



const router = express.Router()

router.use(verifyToken)

router.post('/create' , upload.single("document") , createChatController)
router.delete('/delete/:chatId' , deleteChatController)


export default router