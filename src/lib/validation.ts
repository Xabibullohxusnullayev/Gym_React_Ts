import { z } from "zod"
export const loginSchema = z.object({
    email: z.string().email("You likely don't follow the rules"),
    password: z.string().min(8, "you type wrong password").max(32)
})

export const registerValidation = z.object({
    email: z.string().email("you likely don't follow the rules"),
    password: z.string().min(8, "You need at least 8 characters to access this website.").max(32),
    confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
    message: "Password don't match",
    path: ["confirmPassword"]
})
// refine  - bu tepadagi xossalarimizni qiymatlarini olib beradi va u data qabul qiladi u datada bizni schema ma'lumotlari yotadi

export const taskValidation = z.object({
    title: z.string().min(5, "Title must be at least 5 characters long").max(100, "Title must be less than 100 characters"),
})