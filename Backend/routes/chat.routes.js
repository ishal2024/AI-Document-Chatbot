import express from 'express'
import upload from '../Services/multer.service.js'
import { createChatController, deleteChatController, getChatDetailController } from '../Controllers/chat.controller.js'
import { verifyToken } from '../Middleware/verifyToken.middleware.js'



const router = express.Router()

router.use(verifyToken)

router.use((req, res, next) => {
    console.log({
        method: req.method,
        path: req.path,
        url: req.url,
        originalUrl: req.originalUrl,
        baseUrl: req.baseUrl
    });

    next();
});

router.get("/:chatId", (req, res, next) => {
    console.log("GET route matched");
    next();
}, getChatDetailController);


router.post('/create' , upload.single("document") , createChatController)
router.delete('/delete/:chatId' , deleteChatController)


export default router