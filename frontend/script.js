const API_URL = 'http://localhost:8080/students';

// DOM Elements
const studentsTbody = document.getElementById('students-tbody');
const skeletonTemplate = document.getElementById('skeleton-template');
const searchInput = document.getElementById('search-input');
const emptyState = document.getElementById('empty-state');
const themeToggle = document.getElementById('theme-toggle');

// Modals & Backdrops
const modalBackdrop = document.getElementById('modal-backdrop');
const studentModal = document.getElementById('student-modal');
const deleteModal = document.getElementById('delete-modal');
const viewModal = document.getElementById('view-modal');

// Form Elements
const studentForm = document.getElementById('student-form');
const modalTitle = document.getElementById('modal-title');
const inputId = document.getElementById('student-id');
const inputName = document.getElementById('name');
const inputEmail = document.getElementById('email');
const inputCourse = document.getElementById('course');
const emailError = document.getElementById('email-error');
const btnSave = document.getElementById('btn-save');

// Metrics
const statTotal = document.getElementById('stat-total');
const statCourses = document.getElementById('stat-courses');

// Actions
const deleteStudentId = document.getElementById('delete-student-id');
const btnConfirmDelete = document.getElementById('btn-confirm-delete');

let studentsList = [];
let isEditMode = false;

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    checkTheme();
    setupEventListeners();
    fetchStudents();
});

function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = studentsList.filter(s => 
            s.name.toLowerCase().includes(query) || 
            s.email.toLowerCase().includes(query) || 
            s.course.toLowerCase().includes(query)
        );
        renderTable(filtered);
    });

    // Theme Toggle
    themeToggle.addEventListener('click', () => {
        const html = document.documentElement;
        if (html.classList.contains('dark')) {
            html.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            html.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
    });

    // Close Modals
    document.querySelectorAll('[data-close]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = e.currentTarget.getAttribute('data-close');
            closeModal(document.getElementById(modalId));
        });
    });

    // Submit Form
    studentForm.addEventListener('submit', handleFormSubmit);

    // Confirm Delete
    btnConfirmDelete.addEventListener('click', handleDelete);

    // Ripple Effect for buttons
    document.addEventListener('click', function (e) {
        const target = e.target.closest('.ripple-btn');
        if (target) {
            const circle = document.createElement('span');
            const diameter = Math.max(target.clientWidth, target.clientHeight);
            const radius = diameter / 2;
            circle.style.width = circle.style.height = `${diameter}px`;
            circle.style.left = `${e.clientX - target.getBoundingClientRect().left - radius}px`;
            circle.style.top = `${e.clientY - target.getBoundingClientRect().top - radius}px`;
            circle.classList.add('ripple');
            
            const existing = target.querySelector('.ripple');
            if (existing) existing.remove();
            
            target.appendChild(circle);
        }
    });
}

function checkTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    }
}

// Fetch Data
async function fetchStudents() {
    renderSkeletons();
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('API Error');
        studentsList = await response.json();
        updateMetrics();
        renderTable(studentsList);
    } catch (error) {
        showToast('Connection failed. Is the server running?', 'error');
        studentsTbody.innerHTML = '';
        emptyState.classList.remove('hidden');
    }
}

function updateMetrics() {
    statTotal.textContent = studentsList.length;
    const uniqueCourses = new Set(studentsList.map(s => s.course)).size;
    statCourses.textContent = uniqueCourses;
}

function renderSkeletons() {
    studentsTbody.innerHTML = '';
    emptyState.classList.add('hidden');
    for(let i = 0; i < 3; i++) {
        studentsTbody.appendChild(skeletonTemplate.content.cloneNode(true));
    }
}

function renderTable(students) {
    studentsTbody.innerHTML = '';
    
    if (students.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    emptyState.classList.add('hidden');

    students.forEach((student, index) => {
        const tr = document.createElement('tr');
        tr.className = 'border-b border-white/10 dark:border-white/5 hover:bg-white/40 dark:hover:bg-white/5 transition-colors group row-enter';
        tr.style.animationDelay = `${index * 0.05}s`;
        tr.setAttribute('data-id', student.id);
        
        // Random avatar color based on name length
        const colors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-emerald-500'];
        const colorClass = colors[student.name.length % colors.length];
        const initials = student.name.substring(0, 2).toUpperCase();

        tr.innerHTML = `
            <td class="px-6 py-4 text-gray-500 dark:text-gray-400 font-medium">#${student.id}</td>
            <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full ${colorClass} text-white flex items-center justify-center text-xs font-bold shadow-sm">
                        ${initials}
                    </div>
                    <span class="font-semibold text-gray-800 dark:text-gray-200">${student.name}</span>
                </div>
            </td>
            <td class="px-6 py-4 text-gray-600 dark:text-gray-400">${student.email}</td>
            <td class="px-6 py-4">
                <span class="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full border border-gray-200 dark:border-gray-700">
                    ${student.course}
                </span>
            </td>
            <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="viewStudent(${student.id})" class="w-8 h-8 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/30 dark:hover:bg-blue-800/40 text-blue-500 transition-colors flex items-center justify-center" title="View">
                        <i class="fa-regular fa-eye"></i>
                    </button>
                    <button onclick="editStudent(${student.id})" class="w-8 h-8 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/30 dark:hover:bg-amber-800/40 text-amber-500 transition-colors flex items-center justify-center" title="Edit">
                        <i class="fa-solid fa-pen text-xs"></i>
                    </button>
                    <button onclick="openDeleteModal(${student.id})" class="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-900/30 dark:hover:bg-red-800/40 text-red-500 transition-colors flex items-center justify-center" title="Delete">
                        <i class="fa-solid fa-trash-can text-xs"></i>
                    </button>
                </div>
            </td>
        `;
        studentsTbody.appendChild(tr);
    });
}

// Global modal opener for Add from HTML
window.openModal = function(modal) {
    if (modal === studentModal && !isEditMode) {
        modalTitle.textContent = 'Add New Student';
        studentForm.reset();
        inputId.value = '';
        emailError.textContent = '';
    }
    
    modalBackdrop.classList.remove('hidden');
    modal.classList.remove('hidden');
    
    // Animate in
    setTimeout(() => {
        modalBackdrop.classList.remove('opacity-0');
        modal.classList.remove('scale-95', 'opacity-0');
        modal.classList.add('scale-100', 'opacity-100');
    }, 10);
};

window.closeModal = function(modal) {
    modalBackdrop.classList.add('opacity-0');
    modal.classList.remove('scale-100', 'opacity-100');
    modal.classList.add('scale-95', 'opacity-0');
    
    setTimeout(() => {
        modalBackdrop.classList.add('hidden');
        modal.classList.add('hidden');
        if (modal === studentModal) isEditMode = false;
    }, 300);
};

// Handle Form Submission
async function handleFormSubmit(e) {
    e.preventDefault();
    emailError.textContent = '';
    
    const originalText = btnSave.innerHTML;
    btnSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
    btnSave.disabled = true;

    const data = {
        name: inputName.value.trim(),
        email: inputEmail.value.trim(),
        course: inputCourse.value.trim()
    };
    
    const id = inputId.value;
    const url = isEditMode ? `${API_URL}/${id}` : API_URL;
    
    try {
        const response = await fetch(url, {
            method: isEditMode ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showToast(isEditMode ? 'Student updated successfully!' : 'Student created successfully!', 'success');
            closeModal(studentModal);
            fetchStudents();
        } else {
            const err = await response.json();
            if (err.email) emailError.textContent = err.email;
            else showToast(err.name || err.course || 'Validation Failed', 'error');
        }
    } catch (e) {
        showToast('Network error occurred.', 'error');
    } finally {
        btnSave.innerHTML = originalText;
        btnSave.disabled = false;
    }
}

// Edit Flow
window.editStudent = function(id) {
    const student = studentsList.find(s => s.id === id);
    if (!student) return;

    isEditMode = true;
    modalTitle.textContent = 'Edit Student Details';
    inputId.value = student.id;
    inputName.value = student.name;
    inputEmail.value = student.email;
    inputCourse.value = student.course;
    emailError.textContent = '';

    openModal(studentModal);
};

// Delete Flow
window.openDeleteModal = function(id) {
    deleteStudentId.value = id;
    openModal(deleteModal);
};

async function handleDelete() {
    const id = deleteStudentId.value;
    const btn = btnConfirmDelete;
    const original = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
    btn.disabled = true;

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showToast('Student removed from system', 'success');
            closeModal(deleteModal);
            
            // Animate row removal before fetching
            const row = document.querySelector(`tr[data-id="${id}"]`);
            if (row) {
                row.classList.add('row-exiting');
                setTimeout(() => fetchStudents(), 400); // Wait for animation
            } else {
                fetchStudents();
            }
        } else {
            showToast('Failed to delete student', 'error');
        }
    } catch (e) {
        showToast('Network error', 'error');
    } finally {
        btn.innerHTML = original;
        btn.disabled = false;
    }
}

// View Flow
window.viewStudent = function(id) {
    const student = studentsList.find(s => s.id === id);
    if (!student) return;

    document.getElementById('view-id').textContent = `#ID-${String(student.id).padStart(3, '0')}`;
    document.getElementById('view-name').textContent = student.name;
    document.getElementById('view-email').textContent = student.email;
    document.getElementById('view-course').textContent = student.course;
    document.getElementById('view-avatar').textContent = student.name.substring(0, 2).toUpperCase();

    openModal(viewModal);
};

// Toast System
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    
    // Tailwind classes for Toast
    const baseClasses = "toast flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl backdrop-blur-md border text-sm font-medium min-w-[300px]";
    const typeClasses = type === 'success' 
        ? "bg-green-50/90 dark:bg-green-900/50 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200" 
        : "bg-red-50/90 dark:bg-red-900/50 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200";
    
    toast.className = `${baseClasses} ${typeClasses}`;
    
    const icon = type === 'success' 
        ? '<div class="w-8 h-8 rounded-full bg-green-100 dark:bg-green-800 flex items-center justify-center text-green-500"><i class="fa-solid fa-check"></i></div>'
        : '<div class="w-8 h-8 rounded-full bg-red-100 dark:bg-red-800 flex items-center justify-center text-red-500"><i class="fa-solid fa-triangle-exclamation"></i></div>';
    
    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}
