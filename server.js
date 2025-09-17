import express from "express";
import cors from "cors";
import movies from "./routes/moviesRoute.js";
import authRouter from "./routes/authRoute.js";
import cookieParser from "cookie-parser";
import http from "http";
import {Server} from "socket.io";
import connectDB from "./db/connection.js";
import path from "path";
import{fileURLToPath} from "url";

import Message from "./models/MessageModel.js";


await connectDB();// questo è per connettersi al db
const PORT = process.env.PORT || 3000;
const app = express();
const server=http.createServer(app);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "dist")));

app.get("*",(req, res)=>{
    res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.use(cors({
    origin: "http://localhost:5173",  // non '*'
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());
app.use("/",movies);
app.use("/api", authRouter);

const io=new Server(server, {
    cors:{
        origin:"http://localhost:5173",
        credentials: true
    },
});

io.on("connection", (socket)=>{
    console.log(`Utete connesso: ${socket.id}`);

    socket.on('join_room',async (room)=>{
        try {
            socket.join(room);
            console.log(`Utente con ID: ${socket.id} si è unito alla stanza ${room}`);
            const oldMessages = await Message.find({room}).sort({_id: 1}).limit(50);
            console.log("Messaggi caricati:", oldMessages);
            socket.emit("load_messages", oldMessages);
        }catch (err){
            console.error("Errore nell'accesso al forum", err);
        }
    });

    socket.on("send_message",async  (data)=>{
        try {
            const newMessage = new Message(data);
            await newMessage.save();
            io.to(data.room).emit("receive_message", data);
        }catch (err){
            console.error("Errore nell'invio del messaggio:", err);
        }
    });

    socket.on("disconnect",()=>{
        console.log("utente disconnesso", socket.id);
    });
});
       server.listen(PORT, () => {
            console.log(`Listening on ${PORT}...`);
    });