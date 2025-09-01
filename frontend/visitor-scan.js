document.addEventListener('DOMContentLoaded', function() {
    // Initialize QR Scanner
    let html5QrcodeScanner = null;
    const qrReader = document.getElementById('qr-reader');
    
    if (qrReader) {
        html5QrcodeScanner = new Html5QrcodeScanner(
            "qr-reader", 
            { fps: 10, qrbox: 250 },
            false
        );
        
        html5QrcodeScanner.render(onQRScanSuccess, onQRScanFailure);
    }

    // File upload for QR codes
    const processFileBtn = document.getElementById('process-file');
    if (processFileBtn) {
        processFileBtn.addEventListener('click', processQRFile);
    }

    function processQRFile() {
        const fileInput = document.getElementById('qr-file');
        if (!fileInput.files.length) {
            showNotification('Please select a QR code image', 'error');
            return;
        }

        const file = fileInput.files[0];
        Html5Qrcode.getScanInfoFromImageFile(file)
            .then(decodedText => {
                onQRScanSuccess(decodedText);
            })
            .catch(err => {
                showNotification('Could not read QR code from image', 'error');
            });
    }

    function onQRScanSuccess(decodedText) {
        try {
            const visitorData = JSON.parse(decodedText);
            
            // Auto-fill the form with scanned data
            if (visitorData.name) document.getElementById('name').value = visitorData.name;
            if (visitorData.email) document.getElementById('email').value = visitorData.email;
            if (visitorData.phone) document.getElementById('phone').value = visitorData.phone;
            
            // Hide scanner and show form
            document.querySelector('.scan-section').classList.add('hidden');
            document.getElementById('visitor-form-section').classList.remove('hidden');
            
            showNotification('Your information has been loaded. Please complete the form.', 'success');
        } catch (e) {
            showNotification('Invalid QR code data', 'error');
        }
    }

    function onQRScanFailure(error) {
        // console.warn(`QR scan failed: ${error}`);
    }

    // Form submission
    const visitorForm = document.getElementById('visitor-form');
    if (visitorForm) {
        visitorForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                host: document.getElementById('host').value,
                hostEmail: document.getElementById('host-email').value,
                purpose: document.getElementById('purpose').value
            };
            
            fetch(`${API_BASE_URL}/visitors`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            })
            .then(response => response.json())
            .then(data => {
                showNotification('Check-in completed successfully!', 'success');
                // Redirect to success page or show confirmation
                setTimeout(() => {
                    alert('Check-in successful! Please proceed to reception.');
                    visitorForm.reset();
                    document.querySelector('.scan-section').classList.remove('hidden');
                    document.getElementById('visitor-form-section').classList.add('hidden');
                }, 1500);
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Failed to complete check-in', 'error');
            });
        });
    }

    function showNotification(message, type) {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.remove('hidden');
        
        setTimeout(() => {
            notification.classList.add('hidden');
        }, 3000);
    }
});

// Update this with your backend URL
const API_BASE_URL = 'http://localhost:3000/api';