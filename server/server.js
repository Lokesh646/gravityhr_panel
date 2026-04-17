const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gravityhr';

// MongoDB Connection
mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Models
const Employee = require('./models/Employee');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');

// Middleware
app.use(cors());
app.use(express.json());

const multer = require('multer');
const fs = require('fs');
const allowedMimeTypes = [
    'text/csv', 
    'application/vnd.ms-excel', 
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
];

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedMimeTypes.includes(file.mimetype) || ['.csv', '.xlsx', '.xls'].includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only CSV and Excel files are allowed.'), false);
    }
};

const upload = multer({ 
    storage: multer.memoryStorage(),
    fileFilter: fileFilter
});

// Serve static files from the client directory
app.use(express.static(path.join(__dirname, '../client')));

app.post('/api/upload-biometric', (req, res, next) => {
    upload.single('file')(req, res, function (err) {
        if (err instanceof multer.MulterError) {
            return res.status(400).json({ error: 'File upload error: ' + err.message });
        } else if (err) {
            return res.status(400).json({ error: err.message });
        }
        next();
    });
}, async (req, res) => {
    try {
        // Multi-Client Isolation: Infer client_id from request
        const clientId = req.body.client_id || req.body.companyId || 'default_client';
        const { fileName, overwrite } = req.body;
        
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

        // 1. File Storage Structure: /data/{client_id}/
        const rootDataDir = path.join(__dirname, 'data');
        const clientDir = path.join(rootDataDir, clientId);

        // 4 & 7. Security: Prevent unauthorized access / Directory traversal
        const normalizedClientDir = path.normalize(clientDir);
        if (!normalizedClientDir.startsWith(path.normalize(rootDataDir))) {
            return res.status(403).json({ error: 'Unauthorized folder access.' });
        }

        // 2. Folder Management: auto create folder with proper permissions
        if (!fs.existsSync(normalizedClientDir)) {
            // mode 0o755 gives rwx to owner, rx to group/others
            fs.mkdirSync(normalizedClientDir, { recursive: true, mode: 0o755 });
        }

        // 3. File Handling: save in client's data folder
        const originalExt = path.extname(req.file.originalname);
        const finalFileName = fileName ? 
            (fileName.endsWith(originalExt) ? fileName : fileName + originalExt) : 
            `${Date.now()}_${req.file.originalname}`;
            
        const filePath = path.join(normalizedClientDir, finalFileName);

        if (fs.existsSync(filePath) && overwrite !== 'true') {
            return res.status(409).json({ error: 'A file with this name already exists.', code: 'DUPLICATE_FILE' });
        }

        // 6. Error Handling: fs.writeFileSync throws error on failure, caught in catch block
        fs.writeFileSync(filePath, req.file.buffer);

        // 5. MongoDB Tracking: Store uploaded file path/metadata in MongoDB
        const attendanceRecord = new Attendance({
            empId: req.body.empId || 'system',
            name: req.body.employeeName || 'Unknown',
            login: new Date(), // This might be parsed from the file elsewhere, but for now we track the upload event
            clientId: clientId,
            fileMetadata: {
                originalName: req.file.originalname,
                fileName: finalFileName,
                path: filePath,
                size: req.file.size
            }
        });

        await attendanceRecord.save();

        res.json({ 
            success: true, 
            message: 'File uploaded and record saved to MongoDB', 
            path: `/data/${clientId}/${finalFileName}`,
            recordId: attendanceRecord._id
        });
    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ error: 'Internal Server Error: Failed to process and store the file.' });
    }
});

// New API Routes for MongoDB
app.get('/api/attendance', async (req, res) => {
    try {
        const attendance = await Attendance.find().sort({ login: -1 }).limit(100);
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/employees', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.json(employees);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/employees', async (req, res) => {
    try {
        const employee = new Employee(req.body);
        await employee.save();
        res.json(employee);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/leaves', async (req, res) => {
    try {
        const leaves = await Leave.find().sort({ requestedAt: -1 });
        res.json(leaves);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/leaves', async (req, res) => {
    try {
        const leave = new Leave(req.body);
        await leave.save();
        res.json(leave);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});
// Basic API route
app.get('/api/status', (req, res) => {
    res.json({ status: 'Server is running', timestamp: new Date() });
});

// Redirect root to login.html
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Access the application at http://localhost:${PORT}`);
});
