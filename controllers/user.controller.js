import prisma from "../utils/prisma.js";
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