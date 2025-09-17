import mongoose  from "mongoose";

const CommentSchema= new mongoose.Schema({
    movie: {type: String, required: true},
    username: {type :String, required:true},
    comment: {type :String, required:true},
    date: {type :Date, default: Date.now ,required:true},
});

export default  mongoose.model("Comment",CommentSchema);