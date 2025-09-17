import mongoose from "mongoose";


const movieSchema = new mongoose.Schema({
    plot: { type: String },
    genres: [{ type: String }],
    runtime: { type: Number },
    cast: [{ type: String }],
    num_mflix_comments: { type: Number, default: 0 },
    poster: { type: String },
    title: { type: String, required: true },
    fullplot: { type: String },
    countries: [{ type: String }],
    released: { type: Date },
    directors: [{ type: String }],
    writers: [{ type: String }],
    awards: {
        wins: { type: Number, default: 0 },
        nominations: { type: Number, default: 0 },
        text: { type: String },
    },
    lastupdated: { type: Date },
    year: { type: Number },
    imdb: {
        rating: { type: Number },
        votes: { type: Number },
        id: { type: Number },
        type: { type: String },
    },
    tomatoes: {
        viewer: {
            rating: { type: Number },
            numReviews: { type: Number },
            lastUpdated: { type: Date },
        },
    },
});

export default  mongoose.model('Movie', movieSchema);