// Wait for the DOM to be fully loaded before executing the script
document.addEventListener('DOMContentLoaded', () => {
    // Get references to DOM elements
    const form = document.getElementById('registration-form');
    const studentList = document.getElementById('student-list');
    const tableContainer = document.getElementById('student-table-container');
    const submitBtn = document.getElementById('submit-btn');

    const nameInput = document.getElementById('student-name');
    const idInput = document.getElementById('student-id');
    const emailInput = document.getElementById('student-email');
    const contactInput = document.getElementById('student-contact');

    // Variable to track which student is being edited (-1 means no editing)
    let editingIndex = -1;
    const LOCAL_STORAGE_KEY = 'registeredStudents';

    // Function to retrieve students from local storage
    const getStudents = () => {
        const data = localStorage.getItem(LOCAL_STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    };

    // Function to save students to local storage
    const saveStudents = (students) => {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(students));
    };

    // Function to validate form inputs
    const validateForm = (name, id, email, contact) => {
        let isValid = true;

        // Clear previous error messages
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');

        // Check for required fields
        if (!name.trim()) {
            document.getElementById('name-error').textContent = 'Student name is required.';
            isValid = false;
        }
        if (!id.trim()) {
            document.getElementById('id-error').textContent = 'Student ID is required.';
            isValid = false;
        }
        if (!email.trim()) {
            document.getElementById('email-error').textContent = 'Email ID is required.';
            isValid = false;
        }
        if (!contact.trim()) {
            document.getElementById('contact-error').textContent = 'Contact number is required.';
            isValid = false;
        }

        // Validate name format (only letters and spaces)
        const nameRegex = /^[A-Za-z\s]+$/;
        if (name.trim() && !nameRegex.test(name.trim())) {
            document.getElementById('name-error').textContent = 'Name must contain only characters.';
            isValid = false;
        }

        // Validate ID format (only numbers)
        const idRegex = /^\d+$/;
        if (id.trim() && !idRegex.test(id.trim())) {
            document.getElementById('id-error').textContent = 'Student ID must be numeric.';
            isValid = false;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email.trim() && !emailRegex.test(email.trim())) {
            document.getElementById('email-error').textContent = 'Enter a valid email address.';
            isValid = false;
        }

        // Validate contact number (at least 10 digits)
        const contactRegex = /^\d{10,}$/;
        if (contact.trim() && !contactRegex.test(contact.trim())) {
            document.getElementById('contact-error').textContent = 'Contact number must be at least 10 digits and numeric.';
            isValid = false;
        }

        return isValid;
    };

    // Function to render the student table
    const renderStudents = () => {
        const students = getStudents();
        studentList.innerHTML = '';

        // Display message if no students
        if (students.length === 0) {
            const row = studentList.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 5;
            cell.textContent = 'No student records found.';
            cell.style.textAlign = 'center';
            cell.style.padding = '20px';
        } else {
            // Render each student row
            students.forEach((student, index) => {
                const row = studentList.insertRow();
                row.insertCell().textContent = student.name;
                row.insertCell().textContent = student.id;
                row.insertCell().textContent = student.email;
                row.insertCell().textContent = student.contact;

                const actionCell = row.insertCell();
                actionCell.innerHTML = `
                    <button class="action-btn edit-btn" data-index="${index}">Edit</button>
                    <button class="action-btn delete-btn" data-index="${index}">Delete</button>
                `;
            });
        }

        // Add vertical scroll if more than 6 students
        if (students.length >= 6) {
            tableContainer.classList.add('vertical-scroll');
        } else {
            tableContainer.classList.remove('vertical-scroll');
        }
    };

    // Event listener for form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Create a new student object from form inputs
        const newStudent = {
            name: nameInput.value.trim(),
            id: idInput.value.trim(),
            email: emailInput.value.trim(),
            contact: contactInput.value.trim(),
        };

        // Validate the form before proceeding
        if (!validateForm(newStudent.name, newStudent.id, newStudent.email, newStudent.contact)) {
            return;
        }

        let students = getStudents();

        // Add new student or update existing one
        if (editingIndex === -1) {
            students.push(newStudent);
        } else {
            students[editingIndex] = newStudent;
            editingIndex = -1;
            submitBtn.textContent = 'Register Student';
        }

        // Save to local storage and reset form
        saveStudents(students);
        form.reset();
        renderStudents();
    });

    // Event listener for edit and delete buttons in the table
    studentList.addEventListener('click', (e) => {
        const target = e.target;
        const index = target.dataset.index;

        if (target.classList.contains('edit-btn')) {
            // Handle edit button click
            const students = getStudents();
            const studentToEdit = students[index];

            // Populate form with student data
            nameInput.value = studentToEdit.name;
            idInput.value = studentToEdit.id;
            emailInput.value = studentToEdit.email;
            contactInput.value = studentToEdit.contact;

            editingIndex = parseInt(index);
            submitBtn.textContent = 'Update Record';

            // Scroll to top for better UX
            window.scrollTo({ top: 0, behavior: 'smooth' });

        } else if (target.classList.contains('delete-btn')) {
            // Handle delete button click with confirmation
            if (confirm('Are you sure you want to delete this record?')) {
                let students = getStudents();
                students.splice(parseInt(index), 1);
                saveStudents(students);
                renderStudents();
            }
        }
    });

    // Initial render of students
    renderStudents();
});