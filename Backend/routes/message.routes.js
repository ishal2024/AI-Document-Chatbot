import express from 'express'
import { generateResponseController } from '../Controllers/message.controller.js'
import { verifyToken } from '../Middleware/verifyToken.middleware.js'

const router = express.Router()


router.post('/generate' , verifyToken , generateResponseController)

router.post('/all' , verifyToken , generateResponseController)

export default router