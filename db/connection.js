import mongoose from "mongoose";

const uri = "mongodb+srv://pasquale03calia:pasquale03@clusterprogetto.le1xlxt.mongodb.net/sample_mflix?retryWrites=true&w=majority&appName=ClusterProgetto";

// funzione di connessione
async function connectDB() {
    try {
        await mongoose.connect(uri, {
        });

        console.log("Connected to database");
    } catch (err) {
        console.error(err);
    }
}

export default connectDB;


/*
import {MongoClient,ServerApiVersion} from "mongodb";

const uri = "mongodb+srv://pasquale03calia:pasquale03@clusterprogetto.le1xlxt.mongodb.net/?retryWrites=true&w=majority&appName=ClusterProgetto";

const client = new MongoClient(uri);

try {
    await client.connect();
    await client.db("admin").command({ping:1});
    console.info("Connected to database");

}catch (e){
    console.log(e);
}
const db = client.db("sample_mflix");

export default db;

 */