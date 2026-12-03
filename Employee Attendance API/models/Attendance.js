import mongoose  from "mongoose";

const attendanceSchema = new mongoose.Schema({
    faculty:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"faculty",
        required:true
    },
    date:{
        type:String,
        required:true
    },
    status:{
        type:String,
        enum:['Present, "Absent'],
        default: "Present"
    },
    markedAt: {
        type: Date,
        default: Date.now
    }
}, {
 timestamps:true
});

attendanceSchema.index(
    { faculty: 1, date: 1 },
    { unique: true }
);

export default mongoose.model("Attendance",attendanceSchema);