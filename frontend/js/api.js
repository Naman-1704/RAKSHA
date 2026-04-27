/**
 * API Client for NGO Resource Allocation System
 * Centralized fetch wrappers for backend communication
 */

const API_BASE_URL = 'http://localhost:8000';

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            const errorMsg = data.detail || data.message || `Request failed (${response.status})`;
            throw new Error(errorMsg);
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ==================== Issues API ====================

/**
 * Get all issues with optional filters
 */
async function getIssues(filters = {}) {
    const params = new URLSearchParams(filters);
    return fetchAPI(`/issues/list?${params}`);
}

/**
 * Get a single issue by ID
 */
async function getIssue(issueId) {
    return fetchAPI(`/issues/${issueId}`);
}

/**
 * Get issues formatted for map markers
 */
async function getMapMarkers() {
    return fetchAPI('/issues/map/markers');
}

/**
 * Get issues summary statistics
 */
async function getIssuesSummary() {
    return fetchAPI('/issues/stats/summary');
}

// ==================== Upload API ====================

/**
 * Upload a single issue via form data
 */
async function uploadIssue(formData) {
    const url = `${API_BASE_URL}/upload/form`;

    const form = new FormData();
    form.append('location', formData.location);
    form.append('issue', formData.issue);
    form.append('people_count', formData.people_count);
    form.append('latitude', formData.latitude);
    form.append('longitude', formData.longitude);
    if (formData.contact_info) {
        form.append('contact_info', formData.contact_info);
    }

    try {
        const response = await fetch(url, {
            method: 'POST',
            body: form
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Upload failed');
        }

        return data;
    } catch (error) {
        console.error('Upload Error:', error);
        throw error;
    }
}

/**
 * Upload multiple issues via CSV file
 */
async function uploadCSV(file) {
    const url = `${API_BASE_URL}/upload/csv`;

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(url, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'CSV upload failed');
        }

        return data;
    } catch (error) {
        console.error('CSV Upload Error:', error);
        throw error;
    }
}

// ==================== AI Processing API ====================

/**
 * Classify an issue text
 */
async function classifyIssue(text, peopleCount = 100) {
    const params = new URLSearchParams({ text, people_count: peopleCount.toString() });
    return fetchAPI(`/ai/classify?${params}`);
}

/**
 * Get AI statistics
 */
async function getAIStats() {
    return fetchAPI('/ai/stats');
}

// ==================== Volunteer API ====================

/**
 * Register a new volunteer
 */
async function registerVolunteer(volunteerData) {
    return fetchAPI('/volunteer/register', {
        method: 'POST',
        body: JSON.stringify(volunteerData)
    });
}

/**
 * Get all volunteers
 */
async function getVolunteers() {
    return fetchAPI('/volunteer/list');
}

/**
 * Get available volunteers
 */
async function getAvailableVolunteers() {
    return fetchAPI('/volunteer/available');
}

/**
 * Get best volunteer match for an issue
 */
async function getVolunteerMatch(issueId) {
    return fetchAPI(`/volunteer/match/${issueId}`);
}

/**
 * Get matches for all pending issues
 */
async function getAllMatches() {
    return fetchAPI('/volunteer/match-all');
}

/**
 * Assign a task to a volunteer
 */
async function assignTask(issueId, volunteerId) {
    const params = new URLSearchParams({ issue_id: issueId, volunteer_id: volunteerId });
    return fetchAPI(`/volunteer/assign?${params}`, { method: 'POST' });
}

/**
 * Get tasks assigned to a volunteer
 */
async function getVolunteerTasks(volunteerId) {
    return fetchAPI(`/volunteer/tasks/${volunteerId}`);
}

/**
 * Mark a task as completed
 */
async function completeTask(taskId) {
    return fetchAPI(`/volunteer/task/${taskId}/complete`, { method: 'PUT' });
}

// ==================== Utility Functions ====================

/**
 * Get urgency badge class
 */
function getUrgencyBadgeClass(urgency) {
    if (urgency >= 0.7) return 'badge-high';
    if (urgency >= 0.4) return 'badge-medium';
    return 'badge-low';
}

/**
 * Get priority badge class
 */
function getPriorityBadgeClass(priority) {
    switch (priority?.toLowerCase()) {
        case 'high': return 'badge-high';
        case 'medium': return 'badge-medium';
        case 'low': return 'badge-low';
        default: return 'badge-pending';
    }
}

/**
 * Get status badge class
 */
function getStatusBadgeClass(status) {
    switch (status?.toLowerCase()) {
        case 'pending': return 'badge-pending';
        case 'assigned': return 'badge-assigned';
        case 'completed': return 'badge-success';
        default: return 'badge-pending';
    }
}

/**
 * Get marker color based on urgency
 */
function getMarkerColor(urgency) {
    if (urgency >= 0.7) return '#ef4444'; // Red
    if (urgency >= 0.4) return '#f59e0b'; // Orange
    return '#10b981'; // Green
}

// Export for use in other files
window.API = {
    // Issues
    getIssues,
    getIssue,
    getMapMarkers,
    getIssuesSummary,
    // Upload
    uploadIssue,
    uploadCSV,
    // AI
    classifyIssue,
    getAIStats,
    // Volunteers
    registerVolunteer,
    getVolunteers,
    getAvailableVolunteers,
    getVolunteerMatch,
    getAllMatches,
    assignTask,
    getVolunteerTasks,
    completeTask,
    // Utilities
    getUrgencyBadgeClass,
    getPriorityBadgeClass,
    getStatusBadgeClass,
    getMarkerColor
};
