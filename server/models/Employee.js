const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    role: { type: String, required: true, enum: ['Admin', 'HR', 'Manager', 'Team Leader', 'Employee'] },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    branch: String,
    reportsTo: String,
    balances: {
        casual: { type: Number, default: 0 },
        sick: { type: Number, default: 0 },
        compOff: { type: Number, default: 0 },
        rh: { type: Number, default: 0 }
    },
    joinedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);
