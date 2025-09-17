import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "Inserisci Username"],
        unique: true,
        trim: true,
        lowercase: true,
    },
    email: {
        type: String,
        required: [true, "Inserisci Email"],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/\S+@\S+\.\S+/, "L'email non è valida"],
    },
    password: {
        type: String,
        required: [true, "Inserisci Password"],
        minlength: [8, "La password deve essere di almeno 8 caratteri"],
    },
    preferiti:{
        type: [String],
        default: [],
    },
    visti:{
        type:[String],
        default: [],
    }
});

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});


userSchema.methods.comparePassword = async function (password) {
    return bcrypt.compare(password, this.password);
};
userSchema.methods.changePassword = async function (newPassword) {


    this.password = newPassword;
    await this.save();
}
userSchema.methods.changeUsername = async function (newUsername) {
    this.username = newUsername;
    await this.save();
}


export default mongoose.model('User', userSchema);