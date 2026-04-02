import express  from "express";
import type { Express } from "express";
import  {authRouter} from "./auth/routes.js";
import { authAuthenticationMiddleware } from "./middleware/auth-middleware.js";
export function createApplication(): Express{
    const app = express();
    app.use(express.json());
    app.use(authAuthenticationMiddleware())
    app.get('/', (req, res) => {
        res.send('Welcome to chai code app!');
    });
    app.use('/auth', authRouter);
    return app;
}