// // Dynamic API URL detection
// function getApiBaseUrl() {
//     // If we're on a mobile device accessing via ngrok or IP, use the current domain
//     if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
//         return window.location.origin + '/api';
//     }
//     // Otherwise use localhost for development
//     return 'http://localhost:3000/api';
// }

// const API_BASE_URL = getApiBaseUrl();
// console.log('API Base URL:', API_BASE_URL);

// // Global variables for admin functionality
// let currentPage = 1;
// const itemsPerPage = 10;
// let allVisitors = [];
// let filteredVisitors = [];
// let visitorToDelete = null;

// // Main DOMContentLoaded event listener
// document.addEventListener('DOMContentLoaded', function() {
//     initializeApplication();
// });

// function initializeApplication() {
//     console.log('Initializing application...');
    
//     // Setup tab navigation first
//     setupTabNavigation();
    
//     // Check if URL has #manual hash and open manual tab
//     if (window.location.hash === '#manual') {
//         const manualTabBtn = document.querySelector('[data-tab="manual"]');
//         if (manualTabBtn) {
//             setTimeout(() => {
//                 manualTabBtn.click();
//             }, 100);
//         }
//     }
    
//     // Setup other functionality
//     setupPurposeDropdown();
//     setupFormSubmission();
//     setupVisitorFetching();
//     setupPrintFunctionality();
//     setupAdminDashboard();
//     setupModalListeners();
//     setupDeleteModalListeners();
    
//     console.log('Application initialized successfully');
// }

// // Tab switching functionality - FIXED (moved outside other functions)
// function setupTabNavigation() {
//     console.log('Setting up tab navigation...');
    
//     const tabButtons = document.querySelectorAll('.tab-btn');
//     const tabPanes = document.querySelectorAll('.tab-pane');
    
//     if (tabButtons.length === 0 || tabPanes.length === 0) {
//         console.error('Tab buttons or panes not found!');
//         return;
//     }
    
//     tabButtons.forEach(button => {
//         button.addEventListener('click', function() {
//             console.log('Tab clicked:', this.getAttribute('data-tab'));
            
//             const tabId = this.getAttribute('data-tab');
//             if (!tabId) return;
            
//             // Remove active class from all buttons
//             tabButtons.forEach(btn => {
//                 btn.classList.remove('active');
//             });
            
//             // Add active class to clicked button
//             this.classList.add('active');
            
//             // Hide all tab panes
//             tabPanes.forEach(pane => {
//                 pane.classList.remove('active');
//             });
            
//             // Show the selected tab pane
//             const selectedPane = document.getElementById(tabId);
//             if (selectedPane) {
//                 selectedPane.classList.add('active');
                
//                 // Load visitors when admin tab is clicked
//                 if (tabId === 'admin') {
//                     console.log('Loading visitors for admin tab...');
//                     loadVisitors();
//                 }
//             } else {
//                 console.error('Tab pane not found:', tabId);
//             }
//         });
//     });
    
//     console.log('Tab navigation setup complete');
// }

// // Modal functionality
// function setupModalListeners() {
//     // Close modal when clicking close button (X)
//     const modalCloseBtn = document.querySelector('.modal-close');
//     if (modalCloseBtn) {
//         modalCloseBtn.addEventListener('click', closeModal);
//     }
    
//     // Close modal when clicking close button at bottom
//     const modalCloseBtnBottom = document.getElementById('modal-close-btn-bottom');
//     if (modalCloseBtnBottom) {
//         modalCloseBtnBottom.addEventListener('click', closeModal);
//     }
    
//     // Close modal when clicking outside the modal content
//     const modal = document.getElementById('visitor-modal');
//     if (modal) {
//         modal.addEventListener('click', function(event) {
//             if (event.target === modal) {
//                 closeModal();
//             }
//         });
//     }
    
//     // Close modal with Escape key
//     document.addEventListener('keydown', function(event) {
//         if (event.key === 'Escape') {
//             closeModal();
//         }
//     });
    
//     // Print button in modal
//     const modalPrintBtn = document.getElementById('modal-print');
//     if (modalPrintBtn) {
//         modalPrintBtn.addEventListener('click', printVisitorPass);
//     }
// }

// function closeModal() {
//     const modal = document.getElementById('visitor-modal');
//     if (modal) {
//         modal.classList.add('hidden');
//     }
//     window.currentVisitor = null;
// }

// function openModal() {
//     const modal = document.getElementById('visitor-modal');
//     if (modal) {
//         modal.classList.remove('hidden');
//     }
// }

// function setupPurposeDropdown() {
//     const purposeSelect = document.getElementById('purpose');
//     const customPurposeContainer = document.getElementById('custom-purpose-container');
//     const customPurposeInput = document.getElementById('custom-purpose');
    
//     if (purposeSelect && customPurposeContainer && customPurposeInput) {
//         purposeSelect.addEventListener('change', function() {
//             if (this.value === 'Other') {
//                 customPurposeContainer.style.display = 'block';
//                 customPurposeInput.setAttribute('required', 'required');
//             } else {
//                 customPurposeContainer.style.display = 'none';
//                 customPurposeInput.removeAttribute('required');
//             }
//         });
//     }
// }

// function setupFormSubmission() {
//     const visitorForm = document.getElementById('visitor-form');
//     if (visitorForm) {
//         visitorForm.addEventListener('submit', async function(e) {
//             e.preventDefault();
            
//             const purposeSelect = document.getElementById('purpose');
//             const customPurposeInput = document.getElementById('custom-purpose');
            
//             // If "Other" is selected, require custom purpose
//             if (purposeSelect && purposeSelect.value === 'Other' && !customPurposeInput.value.trim()) {
//                 showNotification('Please specify the purpose of visit', 'error');
//                 customPurposeInput.focus();
//                 return;
//             }
            
//             const submitBtn = this.querySelector('button[type="submit"]');
//             const originalText = submitBtn.textContent;
            
//             // Show loading state
//             submitBtn.disabled = true;
//             submitBtn.textContent = 'Submitting...';
            
//             // Use custom purpose if "Other" is selected
//             const purpose = purposeSelect.value === 'Other' ? customPurposeInput.value : purposeSelect.value;
            
//             const formData = {
//                 name: document.getElementById('name').value,
//                 email: document.getElementById('email').value,
//                 phone: document.getElementById('phone').value,
//                 host: document.getElementById('host').value,
//                 hostEmail: document.getElementById('host-email').value,
//                 purpose: purpose
//             };
            
//             try {
//                 const response = await fetch(`${API_BASE_URL}/visitors`, {
//                     method: 'POST',
//                     headers: {
//                         'Content-Type': 'application/json'
//                     },
//                     body: JSON.stringify(formData)
//                 });
                
//                 if (!response.ok) {
//                     const errorData = await response.json().catch(() => ({}));
//                     throw new Error(errorData.error || `Server error: ${response.status}`);
//                 }
                
//                 const data = await response.json();
//                 showNotification('Visitor registered successfully!', 'success');
//                 visitorForm.reset();
                
//                 // Switch to pass tab and display the pass
//                 const passTabBtn = document.querySelector('[data-tab="pass"]');
//                 if (passTabBtn) {
//                     passTabBtn.click();
//                 }
//                 displayVisitorPass(data.visitor);
                
//             } catch (error) {
//                 console.error('Error:', error);
//                 showNotification('Failed to register visitor: ' + error.message, 'error');
//             } finally {
//                 // Reset button state
//                 submitBtn.disabled = false;
//                 submitBtn.textContent = originalText;
//             }
//         });
//     }
// }

// function setupVisitorFetching() {
//     const fetchVisitorBtn = document.getElementById('fetch-visitor');
//     if (fetchVisitorBtn) {
//         fetchVisitorBtn.addEventListener('click', async function() {
//             const visitorId = document.getElementById('visitor-id').value;
            
//             if (!visitorId) {
//                 showNotification('Please enter a visitor ID', 'error');
//                 return;
//             }
            
//             this.disabled = true;
//             const originalText = this.textContent;
//             this.textContent = 'Loading...';
            
//             try {
//                 const response = await fetch(`${API_BASE_URL}/visitors/${visitorId}`);
                
//                 if (!response.ok) {
//                     throw new Error('Visitor not found');
//                 }
                
//                 const data = await response.json();
//                 displayVisitorPass(data.visitor);
//             } catch (error) {
//                 console.error('Error:', error);
//                 showNotification('Visitor not found', 'error');
//             } finally {
//                 this.disabled = false;
//                 this.textContent = originalText;
//             }
//         });
//     }
// }

// function setupPrintFunctionality() {
//     const printPassBtn = document.getElementById('print-pass');
//     if (printPassBtn) {
//         printPassBtn.addEventListener('click', function() {
//             window.print();
//         });
//     }
// }

// function setupAdminDashboard() {
//     // Admin controls event listeners
//     document.getElementById('visitor-search')?.addEventListener('input', filterVisitors);
//     document.getElementById('filter-date')?.addEventListener('change', filterVisitors);
//     document.getElementById('filter-type')?.addEventListener('change', filterVisitors);
//     document.getElementById('refresh-btn')?.addEventListener('click', loadVisitors);
//     document.getElementById('export-btn')?.addEventListener('click', exportToCSV);
//     document.getElementById('prev-page')?.addEventListener('click', goToPrevPage);
//     document.getElementById('next-page')?.addEventListener('click', goToNextPage);
// }

// function setupDeleteModalListeners() {
//     // Confirm delete button
//     document.getElementById('confirm-delete')?.addEventListener('click', function() {
//         if (visitorToDelete) {
//             deleteVisitor(visitorToDelete);
//             hideDeleteConfirmation();
//         }
//     });
    
//     // Cancel delete button
//     document.getElementById('cancel-delete')?.addEventListener('click', hideDeleteConfirmation);
    
//     // Close modal when clicking outside
//     document.getElementById('delete-confirm-modal')?.addEventListener('click', function(e) {
//         if (e.target === this) {
//             hideDeleteConfirmation();
//         }
//     });
// }

// // Delete functionality
// function showDeleteConfirmation(visitorId) {
//     visitorToDelete = visitorId;
//     document.getElementById('delete-confirm-modal').classList.remove('hidden');
// }

// function hideDeleteConfirmation() {
//     visitorToDelete = null;
//     document.getElementById('delete-confirm-modal').classList.add('hidden');
// }

// async function deleteVisitor(visitorId) {
//     try {
//         const response = await fetch(`${API_BASE_URL}/visitors/${visitorId}`, {
//             method: 'DELETE'
//         });

//         if (!response.ok) {
//             throw new Error('Failed to delete visitor');
//         }

//         showNotification('Visitor record deleted successfully', 'success');
//         loadVisitors();
        
//     } catch (error) {
//         console.error('Error deleting visitor:', error);
//         showNotification('Failed to delete visitor record', 'error');
//     }
// }

// // Admin Dashboard Functions
// async function loadVisitors() {
//     try {
//         showLoadingState();
//         const response = await fetch(`${API_BASE_URL}/visitors`);
        
//         if (!response.ok) {
//             throw new Error('Failed to fetch visitors');
//         }
        
//         const data = await response.json();
//         allVisitors = data.visitors || [];
        
//         updateStats(allVisitors);
//         filterVisitors();
        
//     } catch (error) {
//         console.error('Error loading visitors:', error);
//         showNotification('Failed to load visitor data', 'error');
//         document.getElementById('visitors-table-body').innerHTML = `
//             <tr>
//                 <td colspan="9" class="loading-text">Error loading data. Please try again.</td>
//             </tr>
//         `;
//     }
// }

// function showLoadingState() {
//     document.getElementById('visitors-table-body').innerHTML = `
//         <tr>
//             <td colspan="9" class="loading-text">Loading visitor data...</td>
//         </tr>
//     `;
// }

// function updateStats(visitors) {
//     const today = new Date().toDateString();
    
//     const total = visitors.length;
//     const qrVisitors = visitors.filter(v => v.purpose === 'QR Check-in').length;
//     const manualVisitors = total - qrVisitors;
//     const todayVisitors = visitors.filter(v => 
//         new Date(v.checkInTime).toDateString() === today
//     ).length;
    
//     document.getElementById('total-visitors').textContent = total;
//     document.getElementById('qr-visitors').textContent = qrVisitors;
//     document.getElementById('manual-visitors').textContent = manualVisitors;
//     document.getElementById('today-visitors').textContent = todayVisitors;
// }

// function filterVisitors() {
//     const searchTerm = document.getElementById('visitor-search').value.toLowerCase();
//     const dateFilter = document.getElementById('filter-date').value;
//     const typeFilter = document.getElementById('filter-type').value;
    
//     filteredVisitors = allVisitors.filter(visitor => {
//         // Search filter
//         const matchesSearch = 
//             visitor.name.toLowerCase().includes(searchTerm) ||
//             visitor.email.toLowerCase().includes(searchTerm) ||
//             visitor.host.toLowerCase().includes(searchTerm) ||
//             visitor.purpose.toLowerCase().includes(searchTerm);
        
//         if (!matchesSearch) return false;
        
//         // Date filter
//         if (dateFilter) {
//             const visitDate = new Date(visitor.checkInTime);
//             const today = new Date();
            
//             switch (dateFilter) {
//                 case 'today':
//                     if (visitDate.toDateString() !== today.toDateString()) return false;
//                     break;
//                 case 'yesterday':
//                     const yesterday = new Date(today);
//                     yesterday.setDate(yesterday.getDate() - 1);
//                     if (visitDate.toDateString() !== yesterday.toDateString()) return false;
//                     break;
//                 case 'week':
//                     const weekStart = new Date(today);
//                     weekStart.setDate(weekStart.getDate() - weekStart.getDay());
//                     if (visitDate < weekStart) return false;
//                     break;
//                 case 'month':
//                     if (visitDate.getMonth() !== today.getMonth() || 
//                         visitDate.getFullYear() !== today.getFullYear()) return false;
//                     break;
//             }
//         }
        
//         // Type filter
//         if (typeFilter) {
//             const isQR = visitor.purpose === 'QR Check-in';
//             if (typeFilter === 'qr' && !isQR) return false;
//             if (typeFilter === 'manual' && isQR) return false;
//         }
        
//         return true;
//     });
    
//     currentPage = 1;
//     renderVisitorsTable();
// }

// function renderVisitorsTable() {
//     const tableBody = document.getElementById('visitors-table-body');
//     const startIndex = (currentPage - 1) * itemsPerPage;
//     const endIndex = startIndex + itemsPerPage;
//     const pageVisitors = filteredVisitors.slice(startIndex, endIndex);
    
//     if (pageVisitors.length === 0) {
//         tableBody.innerHTML = `
//             <tr>
//                 <td colspan="9" class="loading-text">No visitors found matching your criteria</td>
//             </tr>
//         `;
//     } else {
//         tableBody.innerHTML = pageVisitors.map(visitor => {
//             // Detect if it's a QR entry (more accurate detection)
//             const isQREntry = visitor.purpose === 'QR Check-in' || 
//                               (visitor.host === '' && visitor.hostEmail === '') ||
//                               visitor.id.includes('qr') ||
//                               visitor.purpose.includes('QR');
            
//             return `
//             <tr>
//                 <td>${visitor.id.substring(0, 8)}...</td>
//                 <td>${visitor.name}</td>
//                 <td>${visitor.email || 'N/A'}</td>
//                 <td>${visitor.phone || 'N/A'}</td>
//                 <td>${visitor.host || 'N/A'}</td>
//                 <td>${visitor.purpose}</td>
//                 <td>${new Date(visitor.checkInTime).toLocaleString()}</td>
//                 <td>${isQREntry ? 'QR' : 'Manual'}</td>
//                 <td>
//                     <button class="action-btn view-btn" onclick="viewVisitorDetails('${visitor.id}')">
//                         <i class="fas fa-eye"></i> View
//                     </button>
//                     <button class="action-btn delete-btn" onclick="showDeleteConfirmation('${visitor.id}')">
//                         <i class="fas fa-trash"></i> Delete
//                     </button>
//                 </td>
//             </tr>
//             `;
//         }).join('');
//     }
    
//     updatePagination();
// }

// function updatePagination() {
//     const totalPages = Math.ceil(filteredVisitors.length / itemsPerPage);
//     const pageInfo = document.getElementById('page-info');
//     const prevBtn = document.getElementById('prev-page');
//     const nextBtn = document.getElementById('next-page');
    
//     pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
//     prevBtn.disabled = currentPage === 1;
//     nextBtn.disabled = currentPage === totalPages || totalPages === 0;
// }

// function goToPrevPage() {
//     if (currentPage > 1) {
//         currentPage--;
//         renderVisitorsTable();
//     }
// }

// function goToNextPage() {
//     const totalPages = Math.ceil(filteredVisitors.length / itemsPerPage);
//     if (currentPage < totalPages) {
//         currentPage++;
//         renderVisitorsTable();
//     }
// }

// async function viewVisitorDetails(visitorId) {
//     try {
//         const response = await fetch(`${API_BASE_URL}/visitors/${visitorId}`);
        
//         if (!response.ok) {
//             throw new Error('Visitor not found');
//         }
        
//         const data = await response.json();
//         const visitor = data.visitor;
        
//         // Fill modal with visitor details
//         document.getElementById('modal-id').textContent = visitor.id;
//         document.getElementById('modal-name').textContent = visitor.name;
//         document.getElementById('modal-email').textContent = visitor.email || 'N/A';
//         document.getElementById('modal-phone').textContent = visitor.phone || 'N/A';
//         document.getElementById('modal-host').textContent = visitor.host;
//         document.getElementById('modal-host-email').textContent = visitor.hostEmail || 'N/A';
//         document.getElementById('modal-purpose').textContent = visitor.purpose;
//         document.getElementById('modal-checkin-time').textContent = new Date(visitor.checkInTime).toLocaleString();
//         document.getElementById('modal-type').textContent = visitor.purpose === 'QR Check-in' ? 'QR Check-in' : 'Manual Entry';
        
//         // Store current visitor for printing
//         window.currentVisitor = visitor;
        
//         // Show modal
//         openModal();
        
//     } catch (error) {
//         console.error('Error loading visitor details:', error);
//         showNotification('Failed to load visitor details', 'error');
//     }
// }

// async function deleteVisitor(visitorId) {
//     try {
//         console.log('Attempting to delete visitor:', visitorId);
        
//         const response = await fetch(`${API_BASE_URL}/visitors/${visitorId}`, {
//             method: 'DELETE',
//             headers: {
//                 'Content-Type': 'application/json'
//             }
//         });

//         const responseData = await response.json();
        
//         if (!response.ok) {
//             console.error('Delete failed with status:', response.status);
//             console.error('Response data:', responseData);
//             throw new Error(responseData.error || `Failed to delete visitor: ${response.status}`);
//         }

//         console.log('Delete successful:', responseData);
//         showNotification('Visitor record deleted successfully', 'success');
//         loadVisitors();
        
//     } catch (error) {
//         console.error('Error deleting visitor:', error);
//         showNotification('Failed to delete visitor: ' + error.message, 'error');
//     }
// }

// function printVisitorPass() {
//     if (window.currentVisitor) {
//         // Create a print-friendly version of the pass
//         const printContent = `
//             <!DOCTYPE html>
//             <html>
//             <head>
//                 <title>Visitor Pass - ${window.currentVisitor.name}</title>
//                 <style>
//                     body { font-family: Arial, sans-serif; padding: 20px; }
//                     .pass-container { border: 2px solid #000; padding: 20px; max-width: 400px; margin: 0 auto; }
//                     .pass-header { text-align: center; margin-bottom: 20px; }
//                     .pass-details { margin-bottom: 20px; }
//                     .pass-details p { margin: 8px 0; }
//                     .pass-footer { text-align: center; margin-top: 20px; font-size: 12px; }
//                     @media print {
//                         body { margin: 0; padding: 15px; }
//                         .no-print { display: none; }
//                     }
//                 </style>
//             </head>
//             <body>
//                 <div class="pass-container">
//                     <div class="pass-header">
//                         <h2>VISITOR PASS</h2>
//                         <p>${new Date().toLocaleDateString()}</p>
//                     </div>
//                     <div class="pass-details">
//                         <p><strong>Name:</strong> ${window.currentVisitor.name}</p>
//                         <p><strong>Email:</strong> ${window.currentVisitor.email || 'N/A'}</p>
//                         <p><strong>Phone:</strong> ${window.currentVisitor.phone || 'N/A'}</p>
//                         <p><strong>Meeting:</strong> ${window.currentVisitor.host}</p>
//                         <p><strong>Purpose:</strong> ${window.currentVisitor.purpose}</p>
//                         <p><strong>Visitor ID:</strong> ${window.currentVisitor.id}</p>
//                         <p><strong>Check-in Time:</strong> ${new Date(window.currentVisitor.checkInTime).toLocaleString()}</p>
//                     </div>
//                     <div class="pass-footer">
//                         <p>Generated by Visitor Management System</p>
//                     </div>
//                 </div>
//                 <div class="no-print" style="text-align: center; margin-top: 20px;">
//                     <button onclick="window.close()">Close Window</button>
//                 </div>
//                 <script>
//                     // Auto-print when page loads
//                     window.onload = function() {
//                         window.print();
//                         // Close window after printing on mobile
//                         setTimeout(function() {
//                             window.close();
//                         }, 1000);
//                     };
//                 </script>
//             </body>
//             </html>
//         `;
        
//         // Open print window
//         const printWindow = window.open('', '_blank');
//         printWindow.document.write(printContent);
//         printWindow.document.close();
        
//     } else {
//         showNotification('No visitor data available for printing', 'error');
//     }
// }

// function exportToCSV() {
//     if (filteredVisitors.length === 0) {
//         showNotification('No data to export', 'error');
//         return;
//     }
    
//     const headers = ['ID', 'Name', 'Email', 'Phone', 'Host', 'Host Email', 'Purpose', 'Check-in Time', 'Type'];
//     const csvData = filteredVisitors.map(visitor => [
//         visitor.id,
//         visitor.name,
//         visitor.email || '',
//         visitor.phone || '',
//         visitor.host,
//         visitor.hostEmail || '',
//         visitor.purpose,
//         new Date(visitor.checkInTime).toLocaleString(),
//         visitor.purpose === 'QR Check-in' ? 'QR' : 'Manual'
//     ]);
    
//     const csvContent = [headers, ...csvData]
//         .map(row => row.map(field => `"${field}"`).join(','))
//         .join('\n');
    
//     const blob = new Blob([csvContent], { type: 'text/csv' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `visitors-export-${new Date().toISOString().split('T')[0]}.csv`;
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
    
//     showNotification('CSV export completed', 'success');
// }

// function displayVisitorPass(visitor) {
//     if (!visitor) {
//         showNotification('No visitor data to display', 'error');
//         return;
//     }
    
//     document.getElementById('pass-name').textContent = visitor.name || 'N/A';
//     document.getElementById('pass-email').textContent = visitor.email || 'N/A';
//     document.getElementById('pass-phone').textContent = visitor.phone || 'N/A';
//     document.getElementById('pass-host').textContent = visitor.host || 'N/A';
//     document.getElementById('pass-purpose').textContent = visitor.purpose || 'N/A';
//     document.getElementById('pass-id').textContent = visitor.id || 'N/A';
    
//     if (visitor.checkInTime) {
//         document.getElementById('pass-time').textContent = new Date(visitor.checkInTime).toLocaleString();
//     } else {
//         document.getElementById('pass-time').textContent = 'N/A';
//     }
    
//     document.getElementById('visitor-pass').classList.remove('hidden');
// }

// function showNotification(message, type) {
//     const notification = document.getElementById('notification');
//     if (!notification) return;
    
//     notification.textContent = message;
//     notification.className = `notification ${type}`;
//     notification.classList.remove('hidden');
    
//     setTimeout(() => {
//         notification.classList.add('hidden');
//     }, 5000);
// }

// // Make functions available globally for onclick attributes
// window.viewVisitorDetails = viewVisitorDetails;
// window.showDeleteConfirmation = showDeleteConfirmation;



// Dynamic API URL detection
function getApiBaseUrl() {
    // If we're on a mobile device accessing via ngrok or IP, use the current domain
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        return window.location.origin + '/api';
    }
    // Otherwise use localhost for development
    return 'http://localhost:3000/api';
}

const API_BASE_URL = getApiBaseUrl();
console.log('API Base URL:', API_BASE_URL);

// Global variables for admin functionality
let currentPage = 1;
const itemsPerPage = 10;
let allVisitors = [];
let filteredVisitors = [];
let visitorToDelete = null;

// Main DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    initializeApplication();
});

function initializeApplication() {
    console.log('Initializing application...');
    
    // Setup tab navigation first
    setupTabNavigation();
    
    // Check if URL has #manual hash and open manual tab
    if (window.location.hash === '#manual') {
        const manualTabBtn = document.querySelector('[data-tab="manual"]');
        if (manualTabBtn) {
            setTimeout(() => {
                manualTabBtn.click();
            }, 100);
        }
    }
    
    // Setup other functionality
    setupPurposeDropdown();
    setupFormSubmission();
    setupVisitorFetching();
    setupPrintFunctionality();
    setupAdminDashboard();
    setupModalListeners();
    setupDeleteModalListeners();
    
    console.log('Application initialized successfully');
}

// Tab switching functionality - FIXED (moved outside other functions)
function setupTabNavigation() {
    console.log('Setting up tab navigation...');
    
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    if (tabButtons.length === 0 || tabPanes.length === 0) {
        console.error('Tab buttons or panes not found!');
        return;
    }
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            console.log('Tab clicked:', this.getAttribute('data-tab'));
            
            const tabId = this.getAttribute('data-tab');
            if (!tabId) return;
            
            // Remove active class from all buttons
            tabButtons.forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Hide all tab panes
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
            });
            
            // Show the selected tab pane
            const selectedPane = document.getElementById(tabId);
            if (selectedPane) {
                selectedPane.classList.add('active');
                
                // Load visitors when admin tab is clicked
                if (tabId === 'admin') {
                    console.log('Loading visitors for admin tab...');
                    loadVisitors();
                }
            } else {
                console.error('Tab pane not found:', tabId);
            }
        });
    });
    
    console.log('Tab navigation setup complete');
}

// Modal functionality
function setupModalListeners() {
    // Close modal when clicking close button (X)
    const modalCloseBtn = document.querySelector('.modal-close');
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }
    
    // Close modal when clicking close button at bottom
    const modalCloseBtnBottom = document.getElementById('modal-close-btn-bottom');
    if (modalCloseBtnBottom) {
        modalCloseBtnBottom.addEventListener('click', closeModal);
    }
    
    // Close modal when clicking outside the modal content
    const modal = document.getElementById('visitor-modal');
    if (modal) {
        modal.addEventListener('click', function(event) {
            if (event.target === modal) {
                closeModal();
            }
        });
    }
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeModal();
        }
    });
    
    // Print button in modal
    const modalPrintBtn = document.getElementById('modal-print');
    if (modalPrintBtn) {
        modalPrintBtn.addEventListener('click', printVisitorPass);
    }
}

function closeModal() {
    const modal = document.getElementById('visitor-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
    window.currentVisitor = null;
}

function openModal() {
    const modal = document.getElementById('visitor-modal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function setupPurposeDropdown() {
    const purposeSelect = document.getElementById('purpose');
    const customPurposeContainer = document.getElementById('custom-purpose-container');
    const customPurposeInput = document.getElementById('custom-purpose');
    
    if (purposeSelect && customPurposeContainer && customPurposeInput) {
        purposeSelect.addEventListener('change', function() {
            if (this.value === 'Other') {
                customPurposeContainer.style.display = 'block';
                customPurposeInput.setAttribute('required', 'required');
            } else {
                customPurposeContainer.style.display = 'none';
                customPurposeInput.removeAttribute('required');
            }
        });
    }
}

function setupFormSubmission() {
    const visitorForm = document.getElementById('visitor-form');
    if (visitorForm) {
        visitorForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const purposeSelect = document.getElementById('purpose');
            const customPurposeInput = document.getElementById('custom-purpose');
            
            // If "Other" is selected, require custom purpose
            if (purposeSelect && purposeSelect.value === 'Other' && !customPurposeInput.value.trim()) {
                showNotification('Please specify the purpose of visit', 'error');
                customPurposeInput.focus();
                return;
            }
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            // Show loading state
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';
            
            // Use custom purpose if "Other" is selected
            const purpose = purposeSelect.value === 'Other' ? customPurposeInput.value : purposeSelect.value;
            
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                host: document.getElementById('host').value,
                hostEmail: document.getElementById('host-email').value,
                purpose: purpose
            };
            
            try {
                const response = await fetch(`${API_BASE_URL}/visitors`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
                
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.error || `Server error: ${response.status}`);
                }
                
                const data = await response.json();
                showNotification('Visitor registered successfully!', 'success');
                visitorForm.reset();
                
                // Switch to pass tab and display the pass
                const passTabBtn = document.querySelector('[data-tab="pass"]');
                if (passTabBtn) {
                    passTabBtn.click();
                }
                displayVisitorPass(data.visitor);
                
            } catch (error) {
                console.error('Error:', error);
                showNotification('Failed to register visitor: ' + error.message, 'error');
            } finally {
                // Reset button state
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }
}

function setupVisitorFetching() {
    const fetchVisitorBtn = document.getElementById('fetch-visitor');
    if (fetchVisitorBtn) {
        fetchVisitorBtn.addEventListener('click', async function() {
            const visitorId = document.getElementById('visitor-id').value;
            
            if (!visitorId) {
                showNotification('Please enter a visitor ID', 'error');
                return;
            }
            
            this.disabled = true;
            const originalText = this.textContent;
            this.textContent = 'Loading...';
            
            try {
                const response = await fetch(`${API_BASE_URL}/visitors/${visitorId}`);
                
                if (!response.ok) {
                    throw new Error('Visitor not found');
                }
                
                const data = await response.json();
                displayVisitorPass(data.visitor);
            } catch (error) {
                console.error('Error:', error);
                showNotification('Visitor not found', 'error');
            } finally {
                this.disabled = false;
                this.textContent = originalText;
            }
        });
    }
}

function setupPrintFunctionality() {
    const printPassBtn = document.getElementById('print-pass');
    if (printPassBtn) {
        printPassBtn.addEventListener('click', function() {
            window.print();
        });
    }
}

function setupAdminDashboard() {
    // Admin controls event listeners
    document.getElementById('visitor-search')?.addEventListener('input', filterVisitors);
    document.getElementById('filter-date')?.addEventListener('change', filterVisitors);
    document.getElementById('filter-type')?.addEventListener('change', filterVisitors);
    document.getElementById('refresh-btn')?.addEventListener('click', loadVisitors);
    document.getElementById('export-btn')?.addEventListener('click', exportToCSV);
    document.getElementById('prev-page')?.addEventListener('click', goToPrevPage);
    document.getElementById('next-page')?.addEventListener('click', goToNextPage);
}

function setupDeleteModalListeners() {
    // Confirm delete button
    document.getElementById('confirm-delete')?.addEventListener('click', function() {
        if (visitorToDelete) {
            deleteVisitor(visitorToDelete);
            hideDeleteConfirmation();
        }
    });
    
    // Cancel delete button
    document.getElementById('cancel-delete')?.addEventListener('click', hideDeleteConfirmation);
    
    // Close modal when clicking outside
    document.getElementById('delete-confirm-modal')?.addEventListener('click', function(e) {
        if (e.target === this) {
            hideDeleteConfirmation();
        }
    });
}

// Delete functionality
function showDeleteConfirmation(visitorId) {
    visitorToDelete = visitorId;
    document.getElementById('delete-confirm-modal').classList.remove('hidden');
}

function hideDeleteConfirmation() {
    visitorToDelete = null;
    document.getElementById('delete-confirm-modal').classList.add('hidden');
}

// Admin Dashboard Functions
async function loadVisitors() {
    try {
        showLoadingState();
        const response = await fetch(`${API_BASE_URL}/visitors`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch visitors');
        }
        
        const data = await response.json();
        allVisitors = data.visitors || [];
        
        updateStats(allVisitors);
        filterVisitors();
        
    } catch (error) {
        console.error('Error loading visitors:', error);
        showNotification('Failed to load visitor data', 'error');
        document.getElementById('visitors-table-body').innerHTML = `
            <tr>
                <td colspan="9" class="loading-text">Error loading data. Please try again.</td>
            </tr>
        `;
    }
}

function showLoadingState() {
    document.getElementById('visitors-table-body').innerHTML = `
        <tr>
            <td colspan="9" class="loading-text">Loading visitor data...</td>
        </tr>
    `;
}

function updateStats(visitors) {
    const today = new Date().toDateString();
    
    const total = visitors.length;
    const qrVisitors = visitors.filter(v => v.purpose === 'QR Check-in').length;
    const manualVisitors = total - qrVisitors;
    const todayVisitors = visitors.filter(v => 
        new Date(v.checkInTime).toDateString() === today
    ).length;
    
    document.getElementById('total-visitors').textContent = total;
    document.getElementById('qr-visitors').textContent = qrVisitors;
    document.getElementById('manual-visitors').textContent = manualVisitors;
    document.getElementById('today-visitors').textContent = todayVisitors;
}

function filterVisitors() {
    const searchTerm = document.getElementById('visitor-search').value.toLowerCase();
    const dateFilter = document.getElementById('filter-date').value;
    const typeFilter = document.getElementById('filter-type').value;
    
    filteredVisitors = allVisitors.filter(visitor => {
        // Search filter
        const matchesSearch = 
            visitor.name.toLowerCase().includes(searchTerm) ||
            visitor.email.toLowerCase().includes(searchTerm) ||
            visitor.host.toLowerCase().includes(searchTerm) ||
            visitor.purpose.toLowerCase().includes(searchTerm);
        
        if (!matchesSearch) return false;
        
        // Date filter
        if (dateFilter) {
            const visitDate = new Date(visitor.checkInTime);
            const today = new Date();
            
            switch (dateFilter) {
                case 'today':
                    if (visitDate.toDateString() !== today.toDateString()) return false;
                    break;
                case 'yesterday':
                    const yesterday = new Date(today);
                    yesterday.setDate(yesterday.getDate() - 1);
                    if (visitDate.toDateString() !== yesterday.toDateString()) return false;
                    break;
                case 'week':
                    const weekStart = new Date(today);
                    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
                    if (visitDate < weekStart) return false;
                    break;
                case 'month':
                    if (visitDate.getMonth() !== today.getMonth() || 
                        visitDate.getFullYear() !== today.getFullYear()) return false;
                    break;
            }
        }
        
        // Type filter
        if (typeFilter) {
            const isQR = visitor.purpose === 'QR Check-in';
            if (typeFilter === 'qr' && !isQR) return false;
            if (typeFilter === 'manual' && isQR) return false;
        }
        
        return true;
    });
    
    currentPage = 1;
    renderVisitorsTable();
}

function renderVisitorsTable() {
    const tableBody = document.getElementById('visitors-table-body');
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageVisitors = filteredVisitors.slice(startIndex, endIndex);
    
    if (pageVisitors.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="loading-text">No visitors found matching your criteria</td>
            </tr>
        `;
    } else {
        tableBody.innerHTML = pageVisitors.map(visitor => {
            // Detect if it's a QR entry (more accurate detection)
            const isQREntry = visitor.purpose === 'QR Check-in' || 
                              (visitor.host === '' && visitor.hostEmail === '') ||
                              (visitor.id && visitor.id.includes('qr')) ||
                              visitor.purpose.includes('QR');
            
            return `
            <tr>
                <td>${visitor.id ? visitor.id.substring(0, 8) + '...' : 'N/A'}</td>
                <td>${visitor.name}</td>
                <td>${visitor.email || 'N/A'}</td>
                <td>${visitor.phone || 'N/A'}</td>
                <td>${visitor.host || 'N/A'}</td>
                <td>${visitor.purpose}</td>
                <td>${visitor.checkInTime ? new Date(visitor.checkInTime).toLocaleString() : 'N/A'}</td>
                <td>${isQREntry ? 'QR' : 'Manual'}</td>
                <td>
                    <button class="action-btn view-btn" onclick="viewVisitorDetails('${visitor.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="action-btn delete-btn" onclick="showDeleteConfirmation('${visitor.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            </tr>
            `;
        }).join('');
    }
    
    updatePagination();
}

function updatePagination() {
    const totalPages = Math.ceil(filteredVisitors.length / itemsPerPage);
    const pageInfo = document.getElementById('page-info');
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    
    pageInfo.textContent = `Page ${currentPage} of ${totalPages || 1}`;
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages || totalPages === 0;
}

function goToPrevPage() {
    if (currentPage > 1) {
        currentPage--;
        renderVisitorsTable();
    }
}

function goToNextPage() {
    const totalPages = Math.ceil(filteredVisitors.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        renderVisitorsTable();
    }
}

async function viewVisitorDetails(visitorId) {
    try {
        const response = await fetch(`${API_BASE_URL}/visitors/${visitorId}`);
        
        if (!response.ok) {
            throw new Error('Visitor not found');
        }
        
        const data = await response.json();
        const visitor = data.visitor;
        
        // Fill modal with visitor details
        document.getElementById('modal-id').textContent = visitor.id;
        document.getElementById('modal-name').textContent = visitor.name;
        document.getElementById('modal-email').textContent = visitor.email || 'N/A';
        document.getElementById('modal-phone').textContent = visitor.phone || 'N/A';
        document.getElementById('modal-host').textContent = visitor.host;
        document.getElementById('modal-host-email').textContent = visitor.hostEmail || 'N/A';
        document.getElementById('modal-purpose').textContent = visitor.purpose;
        document.getElementById('modal-checkin-time').textContent = visitor.checkInTime ? new Date(visitor.checkInTime).toLocaleString() : 'N/A';
        document.getElementById('modal-type').textContent = visitor.purpose === 'QR Check-in' ? 'QR Check-in' : 'Manual Entry';
        
        // Store current visitor for printing
        window.currentVisitor = visitor;
        
        // Show modal
        openModal();
        
    } catch (error) {
        console.error('Error loading visitor details:', error);
        showNotification('Failed to load visitor details', 'error');
    }
}

async function deleteVisitor(visitorId) {
    try {
        console.log('Attempting to delete visitor:', visitorId);
        
        const response = await fetch(`${API_BASE_URL}/visitors/${visitorId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const responseData = await response.json();
        
        if (!response.ok) {
            console.error('Delete failed with status:', response.status);
            console.error('Response data:', responseData);
            throw new Error(responseData.error || `Failed to delete visitor: ${response.status}`);
        }

        console.log('Delete successful:', responseData);
        showNotification('Visitor record deleted successfully', 'success');
        loadVisitors();
        
    } catch (error) {
        console.error('Error deleting visitor:', error);
        showNotification('Failed to delete visitor: ' + error.message, 'error');
    }
}

function printVisitorPass() {
    if (window.currentVisitor) {
        // Create a print-friendly version of the pass
        const printContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Visitor Pass - ${window.currentVisitor.name}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    .pass-container { border: 2px solid #000; padding: 20px; max-width: 400px; margin: 0 auto; }
                    .pass-header { text-align: center; margin-bottom: 20px; }
                    .pass-details { margin-bottom: 20px; }
                    .pass-details p { margin: 8px 0; }
                    .pass-footer { text-align: center; margin-top: 20px; font-size: 12px; }
                    @media print {
                        body { margin: 0; padding: 15px; }
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="pass-container">
                    <div class="pass-header">
                        <h2>VISITOR PASS</h2>
                        <p>${new Date().toLocaleDateString()}</p>
                    </div>
                    <div class="pass-details">
                        <p><strong>Name:</strong> ${window.currentVisitor.name}</p>
                        <p><strong>Email:</strong> ${window.currentVisitor.email || 'N/A'}</p>
                        <p><strong>Phone:</strong> ${window.currentVisitor.phone || 'N/A'}</p>
                        <p><strong>Meeting:</strong> ${window.currentVisitor.host}</p>
                        <p><strong>Purpose:</strong> ${window.currentVisitor.purpose}</p>
                        <p><strong>Visitor ID:</strong> ${window.currentVisitor.id}</p>
                        <p><strong>Check-in Time:</strong> ${window.currentVisitor.checkInTime ? new Date(window.currentVisitor.checkInTime).toLocaleString() : 'N/A'}</p>
                    </div>
                    <div class="pass-footer">
                        <p>Generated by Visitor Management System</p>
                    </div>
                </div>
                <div class="no-print" style="text-align: center; margin-top: 20px;">
                    <button onclick="window.close()">Close Window</button>
                </div>
                <script>
                    // Auto-print when page loads
                    window.onload = function() {
                        window.print();
                        // Close window after printing on mobile
                        setTimeout(function() {
                            window.close();
                        }, 1000);
                    };
                </script>
            </body>
            </html>
        `;
        
        // Open print window
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        
    } else {
        showNotification('No visitor data available for printing', 'error');
    }
}

function exportToCSV() {
    if (filteredVisitors.length === 0) {
        showNotification('No data to export', 'error');
        return;
    }
    
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Host', 'Host Email', 'Purpose', 'Check-in Time', 'Type'];
    const csvData = filteredVisitors.map(visitor => [
        visitor.id,
        visitor.name,
        visitor.email || '',
        visitor.phone || '',
        visitor.host,
        visitor.hostEmail || '',
        visitor.purpose,
        visitor.checkInTime ? new Date(visitor.checkInTime).toLocaleString() : '',
        visitor.purpose === 'QR Check-in' ? 'QR' : 'Manual'
    ]);
    
    const csvContent = [headers, ...csvData]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visitors-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('CSV export completed', 'success');
}

function displayVisitorPass(visitor) {
    if (!visitor) {
        showNotification('No visitor data to display', 'error');
        return;
    }
    
    document.getElementById('pass-name').textContent = visitor.name || 'N/A';
    document.getElementById('pass-email').textContent = visitor.email || 'N/A';
    document.getElementById('pass-phone').textContent = visitor.phone || 'N/A';
    document.getElementById('pass-host').textContent = visitor.host || 'N/A';
    document.getElementById('pass-purpose').textContent = visitor.purpose || 'N/A';
    document.getElementById('pass-id').textContent = visitor.id || 'N/A';
    
    if (visitor.checkInTime) {
        document.getElementById('pass-time').textContent = new Date(visitor.checkInTime).toLocaleString();
    } else {
        document.getElementById('pass-time').textContent = 'N/A';
    }
    
    document.getElementById('visitor-pass').classList.remove('hidden');
}

function showNotification(message, type) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.remove('hidden');
    
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 5000);
}

// Make functions available globally for onclick attributes
window.viewVisitorDetails = viewVisitorDetails;
window.showDeleteConfirmation = showDeleteConfirmation;