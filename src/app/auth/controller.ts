import type { Request, Response } from "express";
import { signInPayloadModel, signUpPayloadModel } from "./models.js";
import { db } from "../../db/index.js";
import { usersTable } from "../../db/schema.js";
import { eq } from "drizzle-orm";
import { createHmac, randomBytes } from "node:crypto";
import { createUserToken, type UserTokenPayload } from "./utils/token.js";
class AuthenticationController {
 public async handleSignup(req: Request, res: Response) {
    const validationResult = await signUpPayloadModel.safeParseAsync(req.body);
    if(validationResult.error){
        return res.status(400).json({message: "Body Validation failed", error: validationResult.error });
    }
    const {firstName, lastName, email, password} = validationResult.data;

   const userEmailResult = await db.select().from(usersTable).where(eq(usersTable.email,email))
   if(userEmailResult.length > 0){
    return res.status(400).json({message: "Email already exists"});
   }
   const salt = randomBytes(32).toString('hex')
   const hash = createHmac('sha256', salt).update(password).digest('hex');

    const [newUser] = await db.insert(usersTable).values({
        firstName,
        lastName,
        email,
        password: hash,
        salt
    }).returning({id: usersTable.id});
    return res.status(201).json({message: "User created successfully", data: {id: newUser?.id}});

 }
 public async handleSignin(req: Request, res: Response) {
    const validationResult = await signInPayloadModel.safeParseAsync(req.body);
    if(validationResult.error){
        return res.status(400).json({message: "Body Validation failed", error: validationResult.error.issues });
    }
    const {email, password} = validationResult.data;

   const [userSelectEmailResult] = await db.select().from(usersTable).where(eq(usersTable.email,email))
   if(!userSelectEmailResult){
    return res.status(400).json({message: "Email not found"});
   }
   const salt = userSelectEmailResult.salt!;
   const hash = createHmac('sha256', salt).update(password).digest('hex');

   if (userSelectEmailResult.password !== hash) {
    return res.status(400).json({message: "Email or password is incorrect"});
   }

   const token = createUserToken({id: userSelectEmailResult.id})
    return res.status(201).json({message: "User signed in successfully", data: {token}});

 }
     public async handleMe(req: Request, res: Response) {
        // @ts-ignore
        const { id } = req.user! as UserTokenPayload

        const [userResult] = await db.select().from(usersTable).where(eq(usersTable.id, id))

        return res.json({
            firstName: userResult?.firstName,
            lastName: userResult?.lastName,
            email: userResult?.email
        })
    }
}   

export default AuthenticationController;