// Sample initial jobs data
let jobs = JSON.parse(localStorage.getItem('jobs')) || [
    {
        id: 1,
        title: "Frontend Developer",
        company: "TechCorp",
        category: "Technology",
        type: "Full-time",
        location: "Lagos, Nigeria",
        salary: 50000,
        description: "Looking for a React expert to build amazing user interfaces."
    },
    {
        id: 2,
        title: "Digital Marketing Manager",
        company: "GrowthHub",
        category: "Marketing",
        type: "Remote",
        location: "Remote",
        salary: 45000,
        description: "Lead our digital marketing campaigns and SEO strategy."
    }
];

let currentJobId = null;

// Save to localStorage
function saveJobs() {
    localStorage.setItem('jobs', JSON.stringify(jobs));
}

// Display jobs
function displayJobs(jobsToShow, containerId, showDelete = false) {
    const container = document.getElementById(containerId);
    if (!jobsToShow.length) {
        container.innerHTML = '<div class="empty-state">No jobs found</div>';
        return;
    }

    container.innerHTML = jobsToShow.map(job => `
        <div class="job-card">
            <h3>${escapeHtml(job.title)}</h3>
            <div class="company">${escapeHtml(job.company)}</div>
            <div class="details">
                <span>${job.category}</span>
                <span>${job.type}</span>
                <span>${job.location}</span>
            </div>
            <div class="salary">$${job.salary.toLocaleString()}/year</div>
            <p style="color:#64748b; margin-top:0.5rem; font-size:0.875rem;">
                ${job.description.substring(0, 100)}${job.description.length > 100 ? '...' : ''}
            </p>
            ${showDelete ? 
                `<button class="delete-btn" onclick="deleteJob(${job.id})">Delete Job</button>` : 
                `<button class="apply-btn" onclick="openApplyModal(${job.id})">Apply Now</button>`
            }
        </div>
    `).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Filter and search jobs
function filterJobs() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const type = document.getElementById('typeFilter').value;

    const filtered = jobs.filter(job => {
        const matchesSearch = job.title.toLowerCase().includes(searchTerm) || 
                              job.company.toLowerCase().includes(searchTerm);
        const matchesCategory = !category || job.category === category;
        const matchesType = !type || job.type === type;
        return matchesSearch && matchesCategory && matchesType;
    });

    displayJobs(filtered, 'jobsList', false);
}

// Post new job
document.getElementById('postJobForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newJob = {
        id: Date.now(),
        title: document.getElementById('jobTitle').value,
        company: document.getElementById('company').value,
        category: document.getElementById('category').value,
        type: document.getElementById('type').value,
        location: document.getElementById('location').value,
        salary: parseInt(document.getElementById('salary').value),
        description: document.getElementById('description').value
    };
    
    jobs.push(newJob);
    saveJobs();
    alert('Job posted successfully!');
    e.target.reset();
    document.getElementById('homeLink').click();
    filterJobs();
});

// Delete job
function deleteJob(id) {
    if (confirm('Are you sure you want to delete this job?')) {
        jobs = jobs.filter(job => job.id !== id);
        saveJobs();
        displayUserJobs();
        filterJobs();
        alert('Job deleted');
    }
}

// Display user's posted jobs
function displayUserJobs() {
    displayJobs(jobs, 'dashboardList', true);
}

// Apply modal
function openApplyModal(jobId) {
    currentJobId = jobId;
    document.getElementById('applyModal').classList.remove('hidden-modal');
}

document.querySelector('.close-modal').addEventListener('click', () => {
    document.getElementById('applyModal').classList.add('hidden-modal');
});

document.getElementById('applyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const job = jobs.find(j => j.id === currentJobId);
    const application = {
        jobId: currentJobId,
        jobTitle: job.title,
        company: job.company,
        name: document.getElementById('applicantName').value,
        email: document.getElementById('applicantEmail').value,
        message: document.getElementById('applicantMessage').value,
        appliedAt: new Date().toISOString()
    };
    
    // Save applications
    let applications = JSON.parse(localStorage.getItem('applications')) || [];
    applications.push(application);
    localStorage.setItem('applications', JSON.stringify(applications));
    
    alert(`Application submitted for ${job.title} at ${job.company}!`);
    e.target.reset();
    document.getElementById('applyModal').classList.add('hidden-modal');
});

// Navigation
document.getElementById('homeLink').addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('section').forEach(section => {
        section.classList.add('hidden-section');
        section.classList.remove('active-section');
    });
    document.getElementById('browseSection').classList.add('active-section');
    filterJobs();
});

document.getElementById('postLink').addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('section').forEach(section => {
        section.classList.add('hidden-section');
        section.classList.remove('active-section');
    });
    document.getElementById('postSection').classList.add('active-section');
});

document.getElementById('dashboardLink').addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('section').forEach(section => {
        section.classList.add('hidden-section');
        section.classList.remove('active-section');
    });
    document.getElementById('dashboardSection').classList.add('active-section');
    displayUserJobs();
});

// Event listeners for filters
document.getElementById('searchInput').addEventListener('input', filterJobs);
document.getElementById('categoryFilter').addEventListener('change', filterJobs);
document.getElementById('typeFilter').addEventListener('change', filterJobs);

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const modal = document.getElementById('applyModal');
    if (e.target === modal) {
        modal.classList.add('hidden-modal');
    }
});

// Initial load
filterJobs();