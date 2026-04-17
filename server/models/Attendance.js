const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    empId: { type: String, required: true },
    name: { type: String, required: true },
    login: { type: Date, required: true },
    logout: { type: Date },
    clientId: { type: String, default: 'default_client' },
    fileMetadata: {
        originalName: String,
        fileName: String,
        path: String,
        size: Number
    }
}, { timestamps: true });

// Index for faster queries on date ranges and employee IDs
attendanceSchema.index({ empId: 1, login: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
