import {z} from "zod";

export const signUpPayloadModel = z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().nullable(),
    email: z.email(),
    password: z.string().min(6, "Password must be at least 6 characters long"),
})
export const signInPayloadModel = z.object({
    email: z.email(),
    password: z.string().min(6, "Password must be at least 6 characters long"),
})