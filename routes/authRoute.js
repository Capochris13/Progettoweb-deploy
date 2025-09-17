import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/UserModel.js";
import Session from "../models/SessionModel.js";

const router = express.Router();

async function saveRefreshToken(userId, refreshToken) {
    try {
            const newSession = new Session({user_id: userId,jwt: refreshToken});
            await newSession.save();
            console.log("Refresh token salvato = ", refreshToken);
        }


        catch (err) {
        console.error("Errore salvataggio token:", err);
    }
}

function  CreateAccessToken(userId){
    return jwt.sign(
        {userId: userId},
        "supersegreto1",
        {expiresIn: "1m"}
    );

}
function  CreateRefreshToken(userId){
    return jwt.sign(
        {userId: userId},
        "supersegreto2",
        {expiresIn: "7d"}
    );

}


router.post("/register", async (req, res) => {
    const { username, email, password } = req.body;
    const newUser = new User({ username, email, password });

    try {
        if (await User.findOne({ email:email })) {
            return res.status(400).json({ message: "Email già in uso" });
        }
        if (await User.findOne({ username: username })) {
            return res.status(400).json({ message: "Username già in uso" });
        }
            const savedUser = await newUser.save();
            const accessToken = CreateAccessToken(savedUser._id);
            const refreshToken = CreateRefreshToken(savedUser._id);

            await saveRefreshToken(savedUser._id, refreshToken);

            res.cookie('jwt', refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production', //cosa significa questa cosa devo capirlo ancora
                sameSite: 'Strict',
                maxAge: 7 * 24 * 60 * 60 * 1000
            });

            return res.status(201).json({
                accessToken: accessToken,
                message: "Registrazione completata",
                userId: savedUser._id,
                username: savedUser.username,
                email: savedUser.email,
                preferiti: savedUser.preferiti,
            });
        }
        catch (err) {
            console.error("Errore registrazione:", err);
            res.status(500).json({ message: "Errore server" });
    }


})
router.post("/login", async (req, res) => {
    let foundUser = await User.findOne({email: req.body.email});
    if (foundUser === null) {
        return res.status(401).json({message: "Email non trovata"})
    }
    const isMatch = await foundUser.comparePassword(req.body.password);
    if (!isMatch) {
        return res.status(401).json({ message: "Password errata" });
    }
    else
    {
        const accessToken = CreateAccessToken(foundUser._id);
        const refreshToken= CreateRefreshToken(foundUser._id);

        await saveRefreshToken(foundUser._id, refreshToken);
        res.cookie('jwt', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', //cosa significa questa cosa devo capirlo ancora
            sameSite: 'Strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            accessToken: accessToken,
            message: "Login avvenuto con successo",
            userId: foundUser._id,
            username: foundUser.username,
            email: foundUser.email,
            preferiti: foundUser.preferiti,
        })


    }



})
router.post("/logout", async (req, res) => {
    const cookies = req.cookies;
    if (!cookies?.jwt) {
        return res.status(200).json({ message: "Nessun cookie da eliminare" });
    }
    const refreshTokenFromCookie = cookies.jwt;

    try{

        const remove = await Session.deleteOne({jwt: refreshTokenFromCookie});
        if (remove.deletedCount === 0 )
        {
            res.status(200).json({message:"nessun refresh token cancellato"});
        }
        else{
            res.clearCookie("jwt");

            res.status(200).json({message:"logout effettuato"});
        }

    }
    catch (err){
        console.log(err)

    }
})

router.post("/refreshAccess", async (req, res) => {
    const cookies = req.cookies;
    if (!cookies?.jwt) {
        res.status(401).json({message: "Cookie refresh token mancante"});
    }
    const refreshTokenFromCookie = cookies.jwt;
    try{

        const foundToken = await Session.findOne({jwt: refreshTokenFromCookie});
        if (foundToken === null) {
            res.status(403).json({message: "token scaduto o mancante dal database, rifare l'accesso"});
        }
        else
        {
            jwt.verify(refreshTokenFromCookie, "supersegreto2", async (err, decoded) => {
                if (err || foundToken.user_id.toString() !== decoded.userId) {
                    return res.status(403).json({ message: "Refresh token non valido o scaduto." });
                }
                else
                {
                    let userResult = await User.findOne({_id: decoded.userId});
                    const accessToken = CreateAccessToken(decoded.userId);
                    return res.status(200).json({
                        accessToken : accessToken,
                        message: "access token valido",
                        userId: userResult._id,
                        username: userResult.username,
                        email: userResult.email,
                        preferiti: userResult.preferiti,
                    })
                }
            });
        }

    }
    catch (err)
    {
        console.log(err)
    }
})
router.put("/modificaUsername",async (req, res) => {
    const{userId,newUsername}= req.body

    try{
        let foundUser = await User.findOne({_id:userId});
        await foundUser.changeUsername(newUsername);
        return res.status(200).json({message: "username cambiato"})
    }

    catch(err){
        res.status(403).json({message:"Problema aggiornamento nome"+err});
    }
})

router.put("/modificaPassword",async (req, res) => {
    const{userId,newPassword}= req.body
    try {
        let foundUser = await User.findOne({_id:userId});
        await foundUser.changePassword(newPassword)
        return res.status(200).json({message: "password cambiata"})
    }
    catch(err){
        return res.status(403).json({message:"Problema aggiornamento password"+err});
    }


})





export default router;