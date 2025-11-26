// Global array to store all Course objects
let allCourses = [];
// Global array to store the currently displayed courses (after filter/sort)
let currentCourses = [];
// Variable to store the currently focused/selected course ID
let selectedCourseId = null; 

// Utility function to display errors in the designated area
function displayError(message) {
    const errorElement = document.getElementById('error-message');
    errorElement.textContent = message;
    errorElement.style.display = message ? 'block' : 'none';
    document.getElementById('sort-filter-section').style.display = 'none';
    document.getElementById('course-list').innerHTML = '';
}

// Helper to normalize Semester string to a sortable number
function normalizeSemester(semester) {
    if (!semester) return 0;
    
    // Pattern: "Season YYYY" (e.g., "Fall 2026")
    const parts = semester.split(' ');
    if (parts.length !== 2) return 0;
    
    const year = parseInt(parts[1], 10);
    const season = parts[0];
    
    // Assign numerical values to seasons for chronological sorting
    let seasonValue;
    switch (season) {
        case 'Winter': seasonValue = 1; break; // January
        case 'Spring': seasonValue = 2; break; // May
        case 'Summer': seasonValue = 3; break; // July
        case 'Fall':   seasonValue = 4; break; // September
        default: seasonValue = 0;
    }
    
    // Create a sortable number: Year * 10 + SeasonValue
    return year * 10 + seasonValue;
}


/**
 * 3. Course Class Definition (1 Point)
 * Encapsulates course details and provides formatted retrieval methods.
 */
class Course {
    constructor(data) {
        // Handle potentially missing fields gracefully (Edge Case/Error Handling)
        this.id = data.id || 'N/A';
        this.title = data.title || 'No Title';
        this.department = data.department || 'Unknown';
        this.level = data.level || 0;
        this.credits = data.credits || 0;
        // Use '|| "N/A"' to handle cases where instructor is null (see ART310)
        this.instructor = data.instructor || 'N/A'; 
        this.description = data.description || 'No description available.';
        this.semester = data.semester || 'TBD';
    }

    // Method to get formatted details for the details panel
    getDetailsHTML() {
        return `
            <h2>${this.id}</h2>
            <p><strong>Title:</strong> ${this.title}</p>
            <p><strong>Department:</strong> ${this.department}</p>
            <p><strong>Level:</strong> ${this.level}</p>
            <p><strong>Credits:</strong> ${this.credits}</p>
            <p><strong>Instructor:</strong> ${this.instructor}</p>
            <p><strong>Semester:</strong> ${this.semester}</p>
            <p>${this.description}</p>
        `;
    }
}


// --- Rendering Functions ---

/**
 * Renders the course list items (left panel) and attaches click handlers (7. Interactive Course Details)
 */
function renderCourseList(courses) {
    const listElement = document.getElementById('course-list');
    listElement.innerHTML = '';
    
    if (courses.length === 0) {
        listElement.innerHTML = '<p>No courses match the current filters.</p>';
        return;
    }

    courses.forEach(course => {
        const item = document.createElement('div');
        item.className = 'course-list-item';
        item.id = `course-item-${course.id}`;
        item.textContent = course.id;
        
        // Highlight if this is the currently selected course
        if (course.id === selectedCourseId) {
            item.classList.add('active');
            document.getElementById('course-details').innerHTML = course.getDetailsHTML();
        }

        // Attach click listener for details
        item.addEventListener('click', () => {
            // Update the active class styling
            document.querySelectorAll('.course-list-item').forEach(el => el.classList.remove('active'));
            item.classList.add('active');
            
            // Update the details panel
            document.getElementById('course-details').innerHTML = course.getDetailsHTML();
            
            // Set global tracking variable
            selectedCourseId = course.id;
        });

        listElement.appendChild(item);
    });
}

/**
 * 4. Dropdown Generation (1 Point - Uses Set)
 * Populates the filter dropdowns with unique values from all courses.
 */
function populateFilterDropdowns() {
    const filters = {
        'department': new Set(['All']),
        'level': new Set(['All']),
        'credits': new Set(['All']),
        'instructor': new Set(['All'])
    };
    
    // Collect unique values from all courses
    allCourses.forEach(course => {
        filters.department.add(course.department);
        filters.level.add(course.level.toString()); // Convert number to string for consistency
        filters.credits.add(course.credits.toString());
        filters.instructor.add(course.instructor);
    });

    // Loop through filter categories and populate the DOM selects
    for (const key in filters) {
        const selectElement = document.getElementById(`filter-${key}`);
        selectElement.innerHTML = ''; // Clear existing options

        // Sort levels and credits numerically for a better UI experience
        let values = Array.from(filters[key]);
        if (key === 'level' || key === 'credits') {
             // Separate 'All' and sort the rest numerically
            const allOption = values.shift(); 
            values.sort((a, b) => parseInt(a) - parseInt(b));
            values.unshift(allOption);
        } else {
             // Sort alphabetically, keeping 'All' at the top
            const allOption = values.shift(); 
            values.sort();
            values.unshift(allOption);
        }

        values.forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            selectElement.appendChild(option);
        });
    }
}


// --- Logic Functions ---

/**
 * 4. Filtering Functionality (1 Point - Uses filter method)
 * Applies the currently selected filters to the course list.
 */
function applyFiltersAndSort() {
    let filteredCourses = [...allCourses]; // Start with a copy of all courses
    
    // Get current filter selections
    const departmentFilter = document.getElementById('filter-department').value;
    const levelFilter = document.getElementById('filter-level').value;
    const creditsFilter = document.getElementById('filter-credits').value;
    const instructorFilter = document.getElementById('filter-instructor').value;
    
    // Apply filters using Array.prototype.filter()
    filteredCourses = filteredCourses.filter(course => {
        // Filter by Department
        if (departmentFilter !== 'All' && course.department !== departmentFilter) {
            return false;
        }
        
        // Filter by Level
        if (levelFilter !== 'All' && course.level.toString() !== levelFilter) {
            return false;
        }

        // Filter by Credits
        if (creditsFilter !== 'All' && course.credits.toString() !== creditsFilter) {
            return false;
        }

        // Filter by Instructor
        if (instructorFilter !== 'All' && course.instructor !== instructorFilter) {
            return false;
        }
        
        return true;
    });

    // Apply sorting
    const sortValue = document.getElementById('sort-by').value;
    currentCourses = applySort(filteredCourses, sortValue);

    // Re-render the filtered and sorted list
    renderCourseList(currentCourses);
}

/**
 * 5. Sorting Functionality (2 Points - Uses sort method and normalization)
 * Applies sorting based on the selected criteria.
 */
function applySort(courses, sortValue) {
    if (sortValue === 'None') {
        return courses;
    }

    return courses.sort((a, b) => {
        let result = 0;
        
        // Sorting by ID (A-Z or Z-A)
        if (sortValue.startsWith('id')) {
            result = a.id.localeCompare(b.id);
        } 
        
        // Sorting by Title (A-Z or Z-A)
        else if (sortValue.startsWith('title')) {
            result = a.title.localeCompare(b.title);
        } 
        
        // Sorting by Semester (Earliest or Latest first)
        else if (sortValue.startsWith('semester')) {
            // Normalize semester strings to comparable numbers (1 Point - Normalization)
            const aTime = normalizeSemester(a.semester);
            const bTime = normalizeSemester(b.semester);
            result = aTime - bTime;
        }

        // Reverse if sorting descending (Z-A or Latest first)
        if (sortValue.endsWith('desc')) {
            result *= -1;
        }
        
        return result;
    });
}


// --- Initialization and Event Handlers ---

/**
 * 2. File Input Handling and Data Loading (1 Point)
 * Handles the file input change event.
 */
document.getElementById('json-file-input').addEventListener('change', function(event) {
    displayError(''); // Clear previous errors
    
    const file = event.target.files[0];
    if (!file) return;

    // 6. Error Handling: Check file extension
    if (!file.name.endsWith('.json')) {
         displayError('Invalid file type selected. Please select a .json file.');
         return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            // 2. Data Loading: Parse the JSON string
            const data = JSON.parse(e.target.result);
            
            if (!Array.isArray(data)) {
                 // 6. Error Handling: Check if the parsed data is an array
                throw new Error("File content is not a JSON array.");
            }
            
            // Convert raw objects into Course instances (3. Use a Course Class)
            allCourses = data.map(item => new Course(item));
            
            if (allCourses.length === 0) {
                 displayError('The JSON file contains no course entries.');
                 return;
            }

            // Successfully loaded: populate filters, apply initial display
            populateFilterDropdowns();
            document.getElementById('sort-filter-section').style.display = 'block';
            
            // Set initial course details message
            document.getElementById('course-details').innerHTML = '<p>Select a course from the list to view details.</p>';
            selectedCourseId = null;

            // Apply initial filter/sort (which is 'None' and 'All')
            applyFiltersAndSort();

        } catch (error) {
            // 6. Error Handling: Catch JSON parsing errors or custom errors
            console.error(error);
            displayError('Invalid JSON file format. Check console for details.'); 
        }
    };

    // 6. Error Handling: Handle file read errors
    reader.onerror = function() {
        displayError('Error reading file.');
    };

    reader.readAsText(file);
});


// Attach the main processing function to all filter and sort controls
document.querySelectorAll('.filter-dropdown').forEach(select => {
    select.addEventListener('change', applyFiltersAndSort);
});

document.getElementById('sort-by').addEventListener('change', applyFiltersAndSort);