import express from 'express'
import { getSearchUser, getUserByUsername, updateUser } from '../controllers/user.controller.js';
import { AuthMiddleware } from '../middleware/auth.middleware.js';

const userRouter = express.Router();

userRouter.get('/search', getSearchUser)
userRouter.get('/:username', getUserByUsername)
userRouter.put('/update-user', AuthMiddleware, updateUser)

export default userRouter