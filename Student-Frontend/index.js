 
        document.addEventListener('DOMContentLoaded', () => {
            const API_URL = 'http://localhost:3000/api';

            // --- Form Elements ---
            const addStudentForm = document.getElementById('addStudentForm');
            const addCourseForm = document.getElementById('addCourseForm');
            const addEnrollmentForm = document.getElementById('addEnrollmentForm');

            // --- List Elements ---
            const studentList = document.getElementById('studentList');
            const courseList = document.getElementById('courseList');
            const enrollmentList = document.getElementById('enrollmentList');

            // --- Dropdown Select Elements ---
            const enrollStudentSelect = document.getElementById('enrollStudent');
            const enrollCourseSelect = document.getElementById('enrollCourse');

            // --- Generic Fetch Function ---
            async function fetchData(endpoint) {
                try {
                    const response = await fetch(`${API_URL}/${endpoint}`);
                    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                    return await response.json();
                } catch (error) {
                    console.error(`Error fetching ${endpoint}:`, error);
                    return [];
                }
            }

            // --- Generic Post Function ---
            async function postData(endpoint, data) {
                 try {
                    const response = await fetch(`${API_URL}/${endpoint}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data),
                    });
                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
                    }
                    return await response.json();
                } catch (error) {
                    console.error(`Error posting to ${endpoint}:`, error);
                    alert(`Error: ${error.message}`); // Show user-friendly error
                    return null;
                }
            }

            // --- Render Functions ---
            function renderStudents(students) {
                studentList.innerHTML = '';
                enrollStudentSelect.innerHTML = '<option value="">Select a student</option>';
                if (students.length === 0) {
                    studentList.innerHTML = '<p class="text-gray-500">No students found.</p>';
                } else {
                    students.forEach(s => {
                        const studentDiv = document.createElement('div');
                        studentDiv.className = 'list-item';
                        studentDiv.innerHTML = `
                            <p class="font-semibold">${s.first_name} ${s.last_name}</p>
                            <p class="text-sm text-gray-600">${s.email}</p>
                        `;
                        studentList.appendChild(studentDiv);

                        const option = document.createElement('option');
                        option.value = s.student_id;
                        option.textContent = `${s.first_name} ${s.last_name}`;
                        enrollStudentSelect.appendChild(option);
                    });
                }
            }

            function renderCourses(courses) {
                courseList.innerHTML = '';
                enrollCourseSelect.innerHTML = '<option value="">Select a course</option>';
                 if (courses.length === 0) {
                    courseList.innerHTML = '<p class="text-gray-500">No courses found.</p>';
                } else {
                    courses.forEach(c => {
                        const courseDiv = document.createElement('div');
                        courseDiv.className = 'list-item';
                        courseDiv.innerHTML = `
                            <p class="font-semibold">${c.course_name} (${c.course_code})</p>
                            <p class="text-sm text-gray-600">${c.credits} Credits</p>
                        `;
                        courseList.appendChild(courseDiv);

                        const option = document.createElement('option');
                        option.value = c.course_id;
                        option.textContent = `${c.course_name} (${c.course_code})`;
                        enrollCourseSelect.appendChild(option);
                    });
                }
            }

            function renderEnrollments(enrollments) {
                enrollmentList.innerHTML = '';
                 if (enrollments.length === 0) {
                    enrollmentList.innerHTML = '<p class="text-gray-500">No enrollments found.</p>';
                } else {
                    enrollments.forEach(e => {
                        const enrollmentDiv = document.createElement('div');
                        enrollmentDiv.className = 'list-item';
                        enrollmentDiv.innerHTML = `
                            <p class="font-semibold">${e.first_name} ${e.last_name}</p>
                            <p class="text-sm text-gray-600">Enrolled in: <span class="font-medium">${e.course_name}</span></p>
                        `;
                        enrollmentList.appendChild(enrollmentDiv);
                    });
                }
            }
            
            // --- Initial Data Loading Function ---
            async function loadAllData() {
                const [students, courses, enrollments] = await Promise.all([
                    fetchData('students'),
                    fetchData('courses'),
                    fetchData('enrollments')
                ]);
                renderStudents(students);
                renderCourses(courses);
                renderEnrollments(enrollments);
            }

            // --- Event Listeners for Forms ---
            addStudentForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(addStudentForm);
                const data = Object.fromEntries(formData.entries());
                const result = await postData('students', data);
                if (result) {
                    addStudentForm.reset();
                    loadAllData(); // Refresh all data
                }
            });

            addCourseForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(addCourseForm);
                const data = Object.fromEntries(formData.entries());
                data.credits = parseInt(data.credits, 10); // Ensure credits is a number
                const result = await postData('courses', data);
                if (result) {
                    addCourseForm.reset();
                    loadAllData(); // Refresh all data
                }
            });

            addEnrollmentForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(addEnrollmentForm);
                const data = Object.fromEntries(formData.entries());
                data.student_id = parseInt(data.student_id, 10);
                data.course_id = parseInt(data.course_id, 10);
                const result = await postData('enrollments', data);
                 if (result) {
                    addEnrollmentForm.reset();
                    loadAllData(); // Refresh all data
                }
            });

            // --- Load data on page start ---
            loadAllData();
        });
    