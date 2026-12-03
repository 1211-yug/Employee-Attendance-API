import mongoose from "mongoose";
import { type } from "node:os";

const facultySchema = new mongoose.Schema({
    name :{
        type:String,
        required :true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true,
        select: false
    }

}, {
    timestamps:true
});

export default mongoose.model("Faculty", facultySchema);
