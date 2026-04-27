/**
 * Volunteer Page JavaScript - Volunteer management and task assignment
 */

let allVolunteers = [];
let allTasks = [];

/**
 * Mobile menu toggle
 */
function toggleMenu() {
    document.getElementById('navbarNav').classList.toggle('active');
}

/**
 * Show alert message
 */
function showAlert(message, type = 'success') {
    const container = document.getElementById('alertContainer');
    container.innerHTML = `
        <div class="alert alert-${type}">
            ${escapeHtml(message)}
        </div>
    `;
    setTimeout(() => container.innerHTML = '', 5000);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Handle volunteer registration
 */
async function handleVolunteerRegister(event) {
    event.preventDefault();

    const volunteerData = {
        name: document.getElementById('volName').value,
        skills: document.getElementById('volSkills').value.split(',').map(s => s.trim()).filter(s => s),
        latitude: parseFloat(document.getElementById('volLat').value),
        longitude: parseFloat(document.getElementById('volLng').value),
        phone: document.getElementById('volPhone').value || null,
        email: document.getElementById('volEmail').value || null
    };

    try {
        const response = await API.registerVolunteer(volunteerData);

        if (response.success) {
            showAlert(`Volunteer registered successfully! ID: ${response.volunteer_id}`);
            document.getElementById('volunteerForm').reset();
            loadVolunteers();
        }
    } catch (error) {
        console.error('Registration error:', error);
        let errorMsg = error.message || 'Unknown error';
        if (typeof error.message === 'object') {
            errorMsg = JSON.stringify(error.message);
        }
        // Also check if error itself has detail
        if (error.detail) {
            errorMsg = error.detail;
        }
        showAlert('Error registering volunteer: ' + errorMsg, 'error');
    }
}

/**
 * Load all volunteers
 */
async function loadVolunteers() {
    const tbody = document.getElementById('volunteersTableBody');
    tbody.innerHTML = '<tr><td colspan="6" class="text-center"><div class="spinner"></div>Loading volunteers...</td></tr>';

    try {
        const response = await API.getVolunteers();

        if (response.success) {
            allVolunteers = response.volunteers;
            renderVolunteers(allVolunteers);
            updateVolunteerStats();
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">Failed to load volunteers</td></tr>';
        }
    } catch (error) {
        console.error('Error loading volunteers:', error);
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Error loading volunteers. Is the backend running?</td></tr>';

        // Load demo data
        loadDemoVolunteers();
    }
}

/**
 * Load demo volunteers when backend unavailable
 */
function loadDemoVolunteers() {
    allVolunteers = [
        {
            id: 'v1',
            name: 'Rajesh Kumar',
            skills: ['plumbing', 'water treatment', 'construction'],
            latitude: 28.6139,
            longitude: 77.2090,
            phone: '+91-9876543210',
            email: 'rajesh@volunteer.org',
            status: 'available'
        },
        {
            id: 'v2',
            name: 'Priya Sharma',
            skills: ['medical', 'nursing', 'first aid'],
            latitude: 28.5355,
            longitude: 77.3910,
            phone: '+91-9876543211',
            email: 'priya@volunteer.org',
            status: 'available'
        },
        {
            id: 'v3',
            name: 'Mohammed Ali',
            skills: ['cooking', 'food distribution', 'logistics'],
            latitude: 19.0760,
            longitude: 72.8777,
            phone: '+91-9876543212',
            email: 'ali@volunteer.org',
            status: 'assigned'
        },
        {
            id: 'v4',
            name: 'Sunita Devi',
            skills: ['teaching', 'education', 'childcare'],
            latitude: 18.9388,
            longitude: 72.8354,
            phone: '+91-9876543213',
            email: 'sunita@volunteer.org',
            status: 'available'
        }
    ];
    renderVolunteers(allVolunteers);
    updateVolunteerStats();
}

/**
 * Render volunteers to table
 */
function renderVolunteers(volunteers) {
    const tbody = document.getElementById('volunteersTableBody');

    if (volunteers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No volunteers found</td></tr>';
        return;
    }

    tbody.innerHTML = volunteers.map(vol => `
        <tr>
            <td><strong>${escapeHtml(vol.name)}</strong></td>
            <td>${vol.skills?.map(s => `<span class="badge badge-pending">${escapeHtml(s)}</span>`).join(' ') || '-'}</td>
            <td>${vol.latitude?.toFixed(2)}, ${vol.longitude?.toFixed(2)}</td>
            <td>
                ${vol.phone || '-'}<br>
                ${vol.email || ''}
            </td>
            <td>
                <span class="badge ${vol.status === 'available' ? 'badge-success' : 'badge-assigned'}">
                    ${escapeHtml(vol.status)}
                </span>
            </td>
            <td>
                ${vol.status === 'available' ? `
                    <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;"
                            onclick="viewVolunteerTasks('${vol.id}')">View Tasks</button>
                ` : '<span class="text-muted">On assignment</span>'}
            </td>
        </tr>
    `).join('');
}

/**
 * Update volunteer statistics
 */
async function updateVolunteerStats() {
    try {
        const [volunteersResponse, availableResponse] = await Promise.all([
            API.getVolunteers(),
            API.getAvailableVolunteers()
        ]);

        if (volunteersResponse.success) {
            document.getElementById('totalVolunteers').textContent = volunteersResponse.count || 0;
        }
        if (availableResponse.success) {
            document.getElementById('availableVolunteers').textContent = availableResponse.count || 0;
        }

        // Calculate assigned (total - available)
        const total = parseInt(document.getElementById('totalVolunteers').textContent) || 0;
        const available = parseInt(document.getElementById('availableVolunteers').textContent) || 0;
        document.getElementById('assignedTasks').textContent = total - available;

        // Completed would need a separate API call
        document.getElementById('completedTasks').textContent = '0';
    } catch (error) {
        // Use demo stats
        document.getElementById('totalVolunteers').textContent = allVolunteers.length;
        document.getElementById('availableVolunteers').textContent =
            allVolunteers.filter(v => v.status === 'available').length;
        document.getElementById('assignedTasks').textContent =
            allVolunteers.filter(v => v.status === 'assigned').length;
        document.getElementById('completedTasks').textContent = '0';
    }
}

/**
 * Load match recommendations
 */
async function loadMatchRecommendations() {
    const resultsDiv = document.getElementById('matchResults');
    resultsDiv.innerHTML = '<div class="spinner"></div>';

    try {
        const response = await API.getAllMatches();

        if (response.success && response.matches.length > 0) {
            resultsDiv.innerHTML = response.matches.map(match => `
                <div class="card mb-2" style="padding: 1rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                        <div>
                            <strong>${escapeHtml(match.location)}</strong>
                            <span class="badge badge-pending">${escapeHtml(match.category)}</span>
                        </div>
                        <button class="btn btn-primary" style="padding: 0.25rem 0.75rem; font-size: 0.875rem;"
                                onclick="assignBestMatch('${match.issue_id}', '${match.matches[0]?.volunteer_id}')">
                            Assign Top Match
                        </button>
                    </div>
                    <div style="margin-top: 0.75rem;">
                        <p style="margin: 0.25rem 0;"><strong>Best Match:</strong> ${escapeHtml(match.matches[0]?.volunteer_name || 'N/A')}
                            ${(match.matches[0]?.match_score * 100)?.toFixed(0)}% match,
                            ${match.matches[0]?.distance_km?.toFixed(1) || 0} km away
                        </p>
                        ${match.matches.length > 1 ? `
                            <p style="margin: 0.25rem 0; font-size: 0.875rem; color: #666;">
                                Other matches: ${match.matches.slice(1).map(m =>
                                    `${escapeHtml(m.volunteer_name)} (${(m.match_score * 100)?.toFixed(0)}%)`
                                ).join(', ')}
                            </p>
                        ` : ''}
                    </div>
                </div>
            `).join('');
        } else {
            resultsDiv.innerHTML = '<em class="text-muted">No pending issues or available volunteers</em>';
        }
    } catch (error) {
        resultsDiv.innerHTML = `<p class="text-danger">Error: ${error.message}</p>`;
    }
}

/**
 * Assign best match to an issue
 */
async function assignBestMatch(issueId, volunteerId) {
    if (!volunteerId) {
        showAlert('No volunteer available for this issue', 'error');
        return;
    }

    try {
        const response = await API.assignTask(issueId, volunteerId);

        if (response.success) {
            showAlert(`Task assigned to ${response.volunteer_id ? 'volunteer' : 'unknown'}`);
            loadMatchRecommendations();
            loadVolunteers();
        }
    } catch (error) {
        showAlert('Error assigning task: ' + error.message, 'error');
    }
}

/**
 * View tasks for a volunteer
 */
async function viewVolunteerTasks(volunteerId) {
    try {
        const response = await API.getVolunteerTasks(volunteerId);

        if (response.success) {
            if (response.tasks.length === 0) {
                showAlert('No tasks assigned to this volunteer', 'warning');
            } else {
                const taskList = response.tasks.map(t =>
                    `- ${t.issue_location || t.issue_id} (${t.status})`
                ).join('\n');
                alert(`Tasks for volunteer:\n\n${taskList}`);
            }
        }
    } catch (error) {
        showAlert('Error loading tasks: ' + error.message, 'error');
    }
}

/**
 * Load assigned tasks
 */
async function loadTasks() {
    const tbody = document.getElementById('tasksTableBody');

    try {
        // This would need a new API endpoint for all tasks
        // For now, show placeholder
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No tasks loaded. Assign volunteers to see tasks here.</td></tr>';
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Error loading tasks</td></tr>';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadVolunteers();
    loadTasks();
});
