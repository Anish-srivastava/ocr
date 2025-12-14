// ==========================================
// IMPORT REQUIRED MODULES
// ==========================================

const express = require('express');
const multer = require('multer');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

// ==========================================
// INITIALIZE EXPRESS APP
// ==========================================

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS (Cross-Origin Resource Sharing) to allow frontend to communicate with backend
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// ==========================================
// CONFIGURE FILE UPLOAD WITH MULTER
// ==========================================

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Configure Multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir); // Save files to uploads folder
    },
    filename: function (req, file, cb) {
        // Generate unique filename with timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

// File filter to accept only PDF and images
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true); // Accept file
    } else {
        cb(new Error('Invalid file type. Only PDF, JPG, and PNG are allowed.'), false);
    }
};

// Initialize Multer with configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // Limit file size to 10MB
    }
});

// ==========================================
// OCR ENDPOINT
// ==========================================

/**
 * POST /ocr
 * Accepts a file upload, sends it to Mistral OCR API, and returns extracted text
 */
app.post('/ocr', upload.single('file'), async (req, res) => {
    let filePath = null;

    try {
        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        filePath = req.file.path;
        console.log(`File uploaded: ${req.file.originalname}`);

        // Check if API key is configured
        const apiKey = process.env.MISTRAL_API_KEY;
        if (!apiKey) {
            throw new Error('MISTRAL_API_KEY is not configured in environment variables');
        }

        // Read the uploaded file
        const fileBuffer = fs.readFileSync(filePath);
        const base64File = fileBuffer.toString('base64');

        // Determine file MIME type
        let mimeType = req.file.mimetype;

        // Prepare request payload for Mistral OCR API
        // Using pixtral-12b model for invoice text extraction
        const payload = {
            model: 'pixtral-12b-2409',
            messages: [
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: 'Extract ALL text from this invoice image. Return ONLY the raw text content exactly as it appears in the invoice. Preserve all line breaks, spacing, and formatting. Include all invoice details: invoice numbers, dates, company names, addresses, GSTIN, item names, quantities, rates, amounts, subtotals, taxes, and totals. Do not add any commentary, explanations, or metadata. Just return the complete invoice text.'
                        },
                        {
                            type: 'image_url',
                            image_url: `data:${mimeType};base64,${base64File}`
                        }
                    ]
                }
            ]
        };

        console.log('Sending invoice to Mistral API for OCR...');

        // Make API request to Mistral
        const response = await axios.post(
            'https://api.mistral.ai/v1/chat/completions',
            payload,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                }
            }
        );

        // Extract text from Mistral API response
        // The response contains the full extracted text from the invoice
        const extractedText = response.data.choices[0].message.content;

        console.log('Invoice OCR completed successfully');
        console.log(`Extracted ${extractedText.length} characters from invoice`);

        // Return ONLY the text in the exact format required
        res.json({
            text: extractedText
        });

    } catch (error) {
        console.error('Error during OCR process:', error.message);

        // Send appropriate error response
        if (error.response) {
            // Error from Mistral API
            res.status(error.response.status).json({
                error: 'Mistral API Error: ' + (error.response.data.message || error.message)
            });
        } else if (error.request) {
            // No response received from API
            res.status(500).json({
                error: 'Failed to connect to Mistral API. Please check your internet connection.'
            });
        } else {
            // Other errors
            res.status(500).json({
                error: error.message || 'An error occurred during OCR processing'
            });
        }

    } finally {
        // Delete the uploaded file after processing (success or failure)
        if (filePath && fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
                console.log('Temporary file deleted');
            } catch (deleteError) {
                console.error('Failed to delete temporary file:', deleteError.message);
            }
        }
    }
});

// ==========================================
// HEALTH CHECK ENDPOINT
// ==========================================

/**
 * GET /
 * Simple health check endpoint
 */
app.get('/', (req, res) => {
    res.json({
        message: 'OCR Backend Server is running',
        status: 'OK',
        endpoints: {
            ocr: 'POST /ocr'
        }
    });
});

// ==========================================
// ERROR HANDLING MIDDLEWARE
// ==========================================

// Handle Multer errors
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File size is too large. Maximum size is 10MB.' });
        }
        return res.status(400).json({ error: error.message });
    }
    
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    
    next();
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`✅ OCR Backend Server started successfully`);
    console.log(`🌐 Server running at: http://localhost:${PORT}`);
    console.log(`📁 Uploads directory: ${uploadsDir}`);
    console.log(`🔑 API Key configured: ${process.env.MISTRAL_API_KEY ? 'Yes' : 'No'}`);
    console.log('='.repeat(50));
});
