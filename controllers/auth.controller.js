import * as z from "zod"; 
import prisma from "../utils/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const RegisterUser = async (req, res) => {
    
    try {
        // Validation
        const userSchema = z.object({
            username: z.string().min(6, "Username Minimal 6 karakter"),
            fullname: z.string().min(6, "Fullname Minimal 6 karakter"),
            email: z.email("Inputan harus berformat email example@mail.com"),
            password: z.string().min(8, "password minimal 8 karakter")
        });

        const validated = userSchema.parse(req.body)

        // Check apakah email dan username sudah pernah terdaftar atau belum
        const emailExisting = await prisma.user.findUnique({
            where: {
                email: validated.email
            },
        });

        if (emailExisting) {
            return res.status(400).json({
                message: "Email telah digunakan",
            })
        }

        const usernameExisting = await prisma.user.findUnique({
            where: {
                username: validated.username
            },
        });

        if (usernameExisting) {
            return res.status(400).json({
                message: "username telah digunakan",
            })
        }

        // Enkripsi password
        const salt = bcrypt.genSaltSync(10)
        const hashedPassword = bcrypt.hashSync(validated.password, salt)

        // Insert data ke Database
        const newUser = await prisma.user.create({
            data: {
                username: validated.username,
                fullname: validated.fullname,
                password: hashedPassword,
                email: validated.email
            }
        })

        const token = jwt.sign({ id: newUser.id }, jwtSecret, {expireIn: '6d'});
        

        return res.status(201).json({
            message: "Register Berhasil",
            data: {
                id: newUser.id,
                fullname: newUser.fullname,
                username: newUser.username,
                email: newUser.email,
                image: newUser.image,
                bio: newUser.bio
            },
            token: token
        })
    } catch (err) {
        if(err instanceof Error && 'issues' in err){
            //zod

            const errors = err.issues.map((i) => i.message)
            return res.status(400).json({
                message: errors
            })
        }
        // express
        console.log(err);
        res.status(500).json({
            message: "server down"
        })
    }


    
}

export const LoginUser = async (req, res) => {
    try {
        // Validation Email and Password
        const {email, password} = req.body;

        if (!email || !password){
            return res.status(400).json({message: "Email dan Password Wajib diisi"})
        }

        const existingEmail = await prisma.user.findUnique({
            where: {
                email 
            },
        });

        if(!existingEmail) {
            return res.status(400).json({message: "Email belum terdaftar silahkan registrasi"})
        }

        // Compare password req body dengan yang di database dengan bcrypt
        const comparePassword =  bcrypt.compareSync(password, existingEmail.password);
        if(!comparePassword){
            return res.status(400).json({message: "Invalid User"})
        }

        // buat jwt dan simpan id user ke jwt
        const jwtSecret = process.env.JWTSECRET;

        const token = jwt.sign({ id: existingEmail.id }, jwtSecret, {expiresIn: '6d'});
        // buat respon success
        return res.status(201).json({
            message: "Login Berhasil",
            data: {
                id: existingEmail.id,
                fullname: existingEmail.fullname,
                username: existingEmail.username,
                email: existingEmail.email,
                image: existingEmail.image,
                bio: existingEmail.bio
            },
            token: token
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({message: "Server Down"})
    }
}

export const GetUser = async (req, res) => {
    res.status(200).json({
        message: "Berhasil Get User",
        data: req.user
    })
}