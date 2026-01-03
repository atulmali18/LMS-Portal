const API_URL = 'http://localhost:3000';

export const fetchCourses = async () => {
    const response = await fetch(`${API_URL}/courses`);
    return response.json();
};
