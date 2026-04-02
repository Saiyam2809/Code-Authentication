import type { NextFunction, Request, Response } from "express";
import { verify } from "node:crypto";
import { verifyUserToken } from "../auth/utils/token.js";

export function authAuthenticationMiddleware(){
    return function(req: Request, res: Response, next: NextFunction){
    const header = req.headers['authorization'];
    if(!header){
        next()
    }
    if(!header?.startsWith("Bearer ")){
        return res.status(401).json({message: "Authorization header must start with Bearer "});
    }
    const token = header.split(" ")[1];
    if(!token){
        return res.status(401).json({message: "Token not found"});
    }
   const user = verifyUserToken(token);
   
   // @ts-ignore
   req.user = user;
   next();
    }
}

export function restrictToAuthenticatedUser() {
    return function (req: Request, res: Response, next: NextFunction) {
        // @ts-ignore
        if (!req.user) return res.status(401).json({ error: 'Authentication Required' })
        return next()
    }
}