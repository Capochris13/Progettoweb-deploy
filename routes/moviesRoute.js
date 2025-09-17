import express from "express";
import Movie from "../models/MovieModel.js";
import User from "../models/UserModel.js";
import Comment from "../models/CommentModel.js";
const router = express.Router();

router.get("/film", async (req, res) => {
    let results = await Movie.find({}).limit(50);

    res.json({"movies": results});

})

router.get("/findFilms", async (req, res) => {
    const  title  = req.query.title;

    if (!title || typeof title !== 'string' || title==="") {
        return res.status(400).json({ error: "Titolo non valido" });
    }


    const escapeRegex = str => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const safeTitle = escapeRegex(title);


    const regex = new RegExp(safeTitle, 'i'); // senza \b per cercare dentro le frasi

    const results = await Movie.find({ title: { $regex: regex } }).limit(10);

    res.status(200).json({ movies: results });
})
router.put("/addPreferiti",async (req, res) => {
    const {userId,movieId}=req.body;
    try
    {
        await User.updateOne({_id: userId}, {$addToSet: {preferiti: movieId}});
        return res.status(201).json({message:"Film aggiunto ai preferiti"});
    }
    catch (error) {
        return res.status(400).json({message:error});
    }

})
router.put("/removePreferiti",async (req, res) => {
    const {userId,movieId}=req.body;
    try
    {
        await User.updateOne({_id: userId}, {$pull: {preferiti: movieId}});
        return res.status(201).json({message:"Film rimosso dai preferiti"});
    }
    catch (error) {
        return res.status(400).json({message:error});
    }

})
router.get("/findPreferiti", async (req, res) => {
    const userId = req.query.userId;
    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "Utente non trovato" });
        }
        console.log(user.preferiti);
        const preferiti = await Movie.find({ _id: { $in: user.preferiti } });
        console.log(preferiti);
        return res.status(200).json(preferiti);
    } catch (error) {
        return res.status(400).json({ message: "problema preferiti: " + error });
    }
});

router.put("/addVisti", async (req, res) => {
    const {userId,movieId}=req.body;
    try{
        await  User.updateOne({_id:userId}, {$addToSet:{visti:movieId}});
        return res.status(201).json({message:"Film aggiunto tra quelli visti o iniziati a vedere"});
    } catch (error) {
        return res.status(400).json({message:error});
    }
});
router.get("/findVisti", async (req, res) => {
    const UserId = req.query.userId;
    try{
        const user= await User.findById(UserId);
        if(!user){
            return res.status(404).json({ message: "Utente non trovato" });
        }
        console.log(user.visti);
        const visti= await Movie.find({_id:{$in: user.visti}});
        console.log(visti);
        return res.status(200).json(visti);
    } catch (error) {
        return res.status(400).json({message:"errore film visti"+ error});
    }
})


router.post("/createComment", async (req, res) => {
    const { username, comment,movie } = req.body;
    try {
        const newComment = new Comment({ username, comment ,movie});
        await newComment.save();
        return res.status(201).json({ commento:newComment,message: "Commento aggiunto" });
    } catch (error) {
        return res.status(400).json({ message: "errore creazione commento: " + error });
    }
});
router.get("/loadComment", async (req, res) => {
    const movieId = req.query.movieId;

    try {
        const commenti = await Comment.find({movie:movieId});
        return res.status(200).json({commenti:commenti});
    }
    catch (error) {
        return res.status(400).json({message:"problema caricamento commenti"+error});
    }
})
export default router;