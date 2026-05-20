/**
 * Security utilities to prevent DOM manipulation and enhance client-side validation
 */

// Prevent users from changing hidden form fields via browser console
// defense-in-depth measure - true protection comes from server-side validation
document.addEventListener('DOMContentLoaded', function() {
    // Make CSRF tokens read-only
    const csrfInputs = document.querySelectorAll('input[name="_csrf"]');
    csrfInputs.forEach(input => {
        // Store original value
        const originalValue = input.value;
        Object.defineProperty(input, 'value', {
            get: function() { return originalValue; },
            set: function() { 
                console.warn('Attempt to modify CSRF token blocked');
                return false; 
            }
        });
    });

    // Add confirmation dialogs to all delete forms
    const deleteForms = document.querySelectorAll('form[data-confirm-delete]');
    deleteForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const message = form.dataset.confirmDelete;
            if (!confirm(message)) {
                e.preventDefault();
            }
        });
    });

    // Prevent modification of critical hidden fields
    const criticalFields = document.querySelectorAll('input[data-protected]');
    criticalFields.forEach(field => {
        const originalValue = field.value;
        Object.defineProperty(field, 'value', {
            get: function() { return originalValue; },
            set: function() { 
                console.warn(`Attempt to modify protected field "${field.name}" blocked`);
                return false; 
            }
        });
    });
});

// Helper function to prevent form submission unless properly signed
function submitForm(formElement) {
    // Check for CSRF token
    const csrfToken = formElement.querySelector('input[name="_csrf"]');
    if (!csrfToken || !csrfToken.value) {
        alert('Security token missing. Please refresh the page and try again.');
        return false;
    }
    return true;
}
