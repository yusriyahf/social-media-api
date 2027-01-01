import prisma from "../utils/prisma.js";
import * as z from "zod"; 
export const getUserByUsername = async(req, res) => {
    const {username} = req.params;

    try {
            const user = await prisma.user.findUnique({
                    where: {
                        username: username
                    },
                    omit: {
                        password: true,
                        imageid: true
                    }
                })

            if(!user){
                return res.status(404).json({
                    message: "Username Tidak Ditemukan"
                })
            }

            res.status(200).json({
                message: "Pengambilan data berhasil",
                data: user
            })
    } catch (error) {
        res.status(500).json({
            message: "Server Down"
        })
    }
}

export const getSearchUser = async (req, res) => {
    const {username} = req.query;

    if (!username) {
        return res.status(400).json({
            message: "Paramter Query Username Belum Diisi"
        })
    }

    const users = await prisma.user.findMany({
        where: {
            username: {
            contains: username,
            mode: "insensitive", // Default value: default
            },
        },
        select: {
            id: true,
            username: true,
            fullname: true,
            image: true
        }
        });

    if (users.length === 0) {
        return res.status(404).json({
            message: "Username Tidak Ditemukan"
        })
    }

    res.status(200).json({
        message: "Data Berhasil Diambil",
        data: users
    })
}

export const updateUser = async (req,res) => {
    try {
        // Validation menggunakan zod
        const userSchema = z.object({
            username: z.string().min(6, "Username Minimal 6 karakter"),
            fullname: z.string().min(6, "Fullname Minimal 6 karakter"),
            bio: z.string().min(10, "Biodata minimal 10 karakter"),
        });
        
        const validated = userSchema.parse(req.body)

        // Validation untuk username
        const currentUser = await prisma.user.findUnique({
            where: {
                username: validated.username
            }
        })

        if (currentUser) {
            return res.status(400).json({
                message: "Username sudah digunakan, silahkan gunakan username lain"
            })
        }

        // Update User berdasarkan req user id yang ada di token
        const updateUser = await prisma.user.update({
            where: {
                id: req.user.id
            },
            data: {
                bio: validated.bio,
                username: validated.username,
                fullname: validated.fullname
            },
            omit: {
                password:true
            }
        })

        res.status(201).json({
            message: "Data User Berhasil diupdate",
            data: updateUser
        })

    // Response Success
    } catch (error) {
        if(error instanceof Error && 'issues' in error){
            //zod
            const errors = error.issues.map((i) => i.message)
            return res.status(400).json({
                message: errors
            })
        }
        console.log(error)
        res.status(500).json({
            message: "Server Down"
        })
    }
}