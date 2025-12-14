// ==========================================
// DOM ELEMENTS
// ==========================================

// Get references to all the HTML elements we'll interact with
const fileInput = document.getElementById('fileInput');
const fileName = document.getElementById('fileName');
const extractBtn = document.getElementById('extractBtn');
const btnText = document.getElementById('btnText');
const loader = document.getElementById('loader');
const errorMsg = document.getElementById('errorMsg');
const outputSection = document.getElementById('outputSection');
const outputText = document.getElementById('outputText');
const copyBtn = document.getElementById('copyBtn');

// Store the selected file
let selectedFile = null;

// ==========================================
// EVENT LISTENERS
// ==========================================

// When user selects a file, update the UI
fileInput.addEventListener('change', function(event) {
    // Get the selected file
    selectedFile = event.target.files[0];
    
    if (selectedFile) {
        // Show the file name in the UI
        fileName.textContent = selectedFile.name;
        
        // Hide any previous errors or results
        hideError();
        hideOutput();
    }
});

// When user clicks "Scan Invoice" button
extractBtn.addEventListener('click', function() {
    // Check if user has selected a file
    if (!selectedFile) {
        showError('Please select an invoice file first!');
        return;
    }
    
    // Validate file type (PDF, JPG, JPEG, PNG)
    const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(selectedFile.type)) {
        showError('Please upload a valid invoice file (PDF, JPG, PNG)');
        return;
    }
    
    // Start the invoice OCR process
    performOCR();
});

// When user clicks "Copy Text" button
copyBtn.addEventListener('click', function() {
    // Copy the extracted text to clipboard
    const textToCopy = outputText.textContent;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
        // Show success feedback
        copyBtn.textContent = '✅ Copied!';
        
        // Reset button text after 2 seconds
        setTimeout(() => {
            copyBtn.textContent = '📋 Copy Text';
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy text:', err);
        showError('Failed to copy text to clipboard');
    });
});

// ==========================================
// MAIN OCR FUNCTION
// ==========================================

async function performOCR() {
    try {
        // Show loading state
        showLoading();
        
        // Create FormData to send the file to the backend
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        // Make POST request to the backend server
        const response = await fetch('http://localhost:3000/ocr', {
            method: 'POST',
            body: formData
        });
        
        // Parse the JSON response
        const data = await response.json();
        
        // Check if the request was successful
        if (response.ok) {
            // Display the extracted text
            showOutput(data.text);
        } else {
            // Show error message from server
            showError(data.error || 'Failed to extract text. Please try again.');
        }
        
    } catch (error) {
        // Handle network errors or other exceptions
        console.error('Error:', error);
        showError('Failed to connect to server. Please make sure the backend is running on port 3000.');
    } finally {
        // Hide loading state
        hideLoading();
    }
}

// ==========================================
// UI HELPER FUNCTIONS
// ==========================================

// Show loading spinner
function showLoading() {
    extractBtn.disabled = true;
    btnText.textContent = 'Scanning...';
    loader.style.display = 'block';
    hideError();
    hideOutput();
}

// Hide loading spinner
function hideLoading() {
    extractBtn.disabled = false;
    btnText.textContent = 'Scan Invoice';
    loader.style.display = 'none';
}

// Show error message
function showError(message) {
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';
    hideOutput();
}

// Hide error message
function hideError() {
    errorMsg.style.display = 'none';
}

// Show extracted text in output section
function showOutput(text) {
    outputText.textContent = text;
    outputSection.style.display = 'block';
    hideError();
}

// Hide output section
function hideOutput() {
    outputSection.style.display = 'none';
}
