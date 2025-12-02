// Task 7: Include comments to explain logic

document.addEventListener('DOMContentLoaded', () => {
    // DOM element selectors
    const form = document.getElementById('registration-form');
    const studentList = document.getElementById('student-list');
    const tableContainer = document.getElementById('student-table-container');
    const submitBtn = document.getElementById('submit-btn');

    // Input fields
    const nameInput = document.getElementById('student-name');
    const idInput = document.getElementById('student-id');
    const emailInput = document.getElementById('student-email');
    const contactInput = document.getElementById('student-contact');

    // Global variable to track the index of the record being edited
    let editingIndex = -1;
    const LOCAL_STORAGE_KEY = 'registeredStudents'; // Task 6: Local Storage key

    // --- Task 6: Data Persistence & Initial Load (Local Storage) ---

    /**
     * Retrieves student records from Local Storage.
     * @returns {Array<Object>} The array of student records, or an empty array if none exist.
     */
    const getStudents = () => {
        // Retrieve JSON string and parse it into a JavaScript array
        const data = localStorage.getItem(LOCAL_STORAGE_KEY);
        // Use JSON.parse() and handle null/empty case
        return data ? JSON.parse(data) : [];
    };

    /**
     * Saves the current array of student records to Local Storage.
     * @param {Array<Object>} students - The array of student records to save.
     */
    const saveStudents = (students) => {
        // Convert the JavaScript array to a JSON string before storing
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(students));
    };


    // --- Task 6: Input Validation ---

    /**
     * Custom validation function for all required fields.
     * @param {string} name - Student Name.
     * @param {string} id - Student ID.
     * @param {string} email - Email ID.
     * @param {string} contact - Contact Number.
     * @returns {boolean} True if all fields are valid, false otherwise.
     */
    const validateForm = (name, id, email, contact) => {
        let isValid = true;

        // Reset previous errors
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');

        // Check for empty rows (empty string validation)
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

        // Validate Student Name (Accepts only characters)
        const nameRegex = /^[A-Za-z\s]+$/;
        if (name.trim() && !nameRegex.test(name.trim())) {
            document.getElementById('name-error').textContent = 'Name must contain only characters.';
            isValid = false;
        }

        // Validate Student ID (Accepts only numbers)
        const idRegex = /^\d+$/;
        if (id.trim() && !idRegex.test(id.trim())) {
            document.getElementById('id-error').textContent = 'Student ID must be numeric.';
            isValid = false;
        }

        // Validate Email ID (Valid email format)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email.trim() && !emailRegex.test(email.trim())) {
            document.getElementById('email-error').textContent = 'Enter a valid email address.';
            isValid = false;
        }

        // Validate Contact Number (Accepts only numbers, at least 10 digits)
        const contactRegex = /^\d{10,}$/;
        if (contact.trim() && !contactRegex.test(contact.trim())) {
            document.getElementById('contact-error').textContent = 'Contact number must be at least 10 digits and numeric.';
            isValid = false;
        }

        return isValid;
    };


    // --- Task 4 & 6: Display/Rendering & Dynamic Scrollbar ---

    /**
     * Renders the student records into the display table.
     */
    const renderStudents = () => {
        const students = getStudents();
        studentList.innerHTML = ''; // Clear existing records

        if (students.length === 0) {
            const row = studentList.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 5;
            cell.textContent = 'No student records found.';
            cell.style.textAlign = 'center';
            cell.style.padding = '20px';
        } else {
            students.forEach((student, index) => {
                const row = studentList.insertRow();
                // Data cells
                row.insertCell().textContent = student.name;
                row.insertCell().textContent = student.id;
                row.insertCell().textContent = student.email;
                row.insertCell().textContent = student.contact;

                // Action buttons (Edit and Delete)
                const actionCell = row.insertCell();
                actionCell.innerHTML = `
                    <button class="action-btn edit-btn" data-index="${index}">Edit</button>
                    <button class="action-btn delete-btn" data-index="${index}">Delete</button>
                `;
            });
        }

        // Task 6: Add vertical scrollbar dynamically if many rows exist
        if (students.length >= 6) { // Arbitrary number to trigger scroll, adjust as needed
            tableContainer.classList.add('vertical-scroll');
        } else {
            tableContainer.classList.remove('vertical-scroll');
        }
    };


    // --- Task 6: Add/Update Functionality (CRUD) ---

    form.addEventListener('submit', (e) => {
        e.preventDefault(); // Prevent form submission and page reload

        const newStudent = {
            name: nameInput.value.trim(),
            id: idInput.value.trim(),
            email: emailInput.value.trim(),
            contact: contactInput.value.trim(),
        };

        // Perform validation
        if (!validateForm(newStudent.name, newStudent.id, newStudent.email, newStudent.contact)) {
            return; // Stop if validation fails
        }

        let students = getStudents();

        if (editingIndex === -1) {
            // Add New Student (CREATE)
            students.push(newStudent);
        } else {
            // Edit Existing Student (UPDATE)
            students[editingIndex] = newStudent;
            editingIndex = -1; // Reset editing state
            submitBtn.textContent = 'Register Student'; // Reset button text
        }

        saveStudents(students); // Save to Local Storage
        form.reset(); // Clear form inputs
        renderStudents(); // Re-render the list
    });


    // --- Task 6: Edit & Delete Functionality (CRUD) ---

    studentList.addEventListener('click', (e) => {
        const target = e.target;
        const index = target.dataset.index;

        if (target.classList.contains('edit-btn')) {
            // Handle Edit button click
            const students = getStudents();
            const studentToEdit = students[index];

            // Populate form fields with selected student's data
            nameInput.value = studentToEdit.name;
            idInput.value = studentToEdit.id;
            emailInput.value = studentToEdit.email;
            contactInput.value = studentToEdit.contact;

            // Set editing state and update button text
            editingIndex = parseInt(index);
            submitBtn.textContent = 'Update Record';

            // Scroll to the top of the form for better UX
            window.scrollTo({ top: 0, behavior: 'smooth' });

        } else if (target.classList.contains('delete-btn')) {
            // Handle Delete button click
            if (confirm('Are you sure you want to delete this record?')) {
                let students = getStudents();
                // Remove the student record using the index
                students.splice(parseInt(index), 1); 
                saveStudents(students);
                renderStudents();
            }
        }
    });

    // Initial call to display records on page load (Task 6: Data Persistence)
    renderStudents();
});