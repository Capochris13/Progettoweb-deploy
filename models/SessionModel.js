import mongoose from "mongoose";
const refreshTokenSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    jwt: {
        type: String,
        required: true,
        unique: true,
    },
    created_at: {
        type: Date,
        default: Date.now,
        expires: '7d'
    },
});

export default  mongoose.model('Session', refreshTokenSchema);