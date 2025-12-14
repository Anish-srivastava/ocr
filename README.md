# 📄 OCR Web Application - Mistral AI

A complete web application that extracts text from PDF files and images using the Mistral AI OCR API.

## ✨ Features

- 📤 Upload PDF, JPG, or PNG files
- 🤖 Powered by Mistral AI OCR API
- 📝 Extract and display text instantly
- 📋 Copy extracted text to clipboard
- 🎨 Modern, responsive UI
- ⚡ Fast and efficient processing
- 🛡️ File type validation and error handling

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- Mistral API Key ([Get one here](https://console.mistral.ai/))

### 1️⃣ Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file from example
copy .env.example .env

# Edit .env file and add your Mistral API key
# MISTRAL_API_KEY=your_actual_api_key_here

# Start the server
npm start
```

The backend server will start at `http://localhost:3000`

### 2️⃣ Frontend Setup

```bash
# Navigate to frontend folder
cd frontend

# Open index.html in your browser
# Or use a simple HTTP server:
npx serve
```

If using `serve`, the frontend will be available at `http://localhost:3000` or another port.

**Alternative:** Simply open `frontend/index.html` directly in your web browser.

## 📁 Project Structure

```
ocr-project/
├── frontend/
│   ├── index.html      # Main HTML page
│   ├── style.css       # Styling and layout
│   └── script.js       # Frontend logic
└── backend/
    ├── server.js       # Express server & API integration
    ├── package.json    # Dependencies
    ├── .env.example    # Environment variables template
    └── uploads/        # Temporary file storage (auto-created)
```

## 🔧 Configuration

### Backend Environment Variables

Edit the `.env` file in the backend folder:

```env
MISTRAL_API_KEY=your_actual_mistral_api_key
PORT=3000
```

### Frontend API Endpoint

If your backend runs on a different port, update the URL in `frontend/script.js`:

```javascript
const response = await fetch('http://localhost:3000/ocr', {
    method: 'POST',
    body: formData
});
```

## 🎯 How to Use

1. **Start the Backend**: Run `npm start` in the backend folder
2. **Open the Frontend**: Open `index.html` in your browser
3. **Upload a File**: Click "Choose a file" and select a PDF or image
4. **Extract Text**: Click "Extract Text" button
5. **View Results**: The extracted text will appear below
6. **Copy Text**: Click "Copy Text" to copy to clipboard

## 📦 Dependencies

### Backend
- `express` - Web server framework
- `multer` - File upload handling
- `axios` - HTTP client for API requests
- `cors` - Enable cross-origin requests
- `dotenv` - Environment variable management

### Frontend
- Pure HTML, CSS, and JavaScript (no dependencies!)

## 🔐 API Details

**Mistral API Endpoint**: `https://api.mistral.ai/v1/chat/completions`

**Model Used**: `pixtral-12b-2409`

The application uses Mistral's vision model to extract text from images and PDFs.

## ⚠️ Important Notes

- Maximum file size: 10MB
- Supported formats: PDF, JPG, JPEG, PNG
- Files are automatically deleted after processing
- Ensure your Mistral API key has sufficient credits

## 🐛 Troubleshooting

### Backend won't start
- Check if port 3000 is already in use
- Verify Node.js is installed: `node --version`
- Make sure all dependencies are installed: `npm install`

### API Key Error
- Verify your API key is correct in the `.env` file
- Check API key has necessary permissions
- Visit [Mistral Console](https://console.mistral.ai/) to verify

### CORS Errors
- Make sure backend server is running
- Check the frontend is making requests to the correct URL
- Verify CORS is enabled in backend (it's included by default)

### No Text Extracted
- Ensure the image/PDF has clear, readable text
- Try with a different file
- Check Mistral API status

## 📝 License

ISC

## 👨‍💻 Author

Built as a learning project for OCR integration with Mistral AI.

---

**Happy Extracting! 🚀**
