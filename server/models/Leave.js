const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    empId: { type: String, required: true },
    type: { 
        type: String, 
        required: true,
        enum: ['Casual', 'Sick', 'CompOff', 'RH', 'Loss of Pay', 'Work From Home', 'Regularization - Correction', 'Regularization - Missing']
    },
    start: { type: Date, required: true },
    end: { type: Date },
    days: { type: Number, default: 1 },
    reason: String,
    status: { 
        type: String, 
        default: 'Pending (Team Leader)' 
    },
    tlStatus: { type: String, default: 'Pending' },
    managerStatus: { type: String, default: 'Pending' },
    requestedAt: { type: Date, default: Date.now },
    date: Date, // For single day regularization
    punches: [{
        checkIn: String,
        checkOut: String
    }]
}, { timestamps: true });

module.exports = mongoose.model('Leave', leaveSchema);
