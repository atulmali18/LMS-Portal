import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CourseContext = createContext(null);

export const CourseProvider = ({ children }) => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const API_URL = 'http://localhost:3000';

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/courses`);
            const data = await response.json();
            setCourses(data);
        } catch (error) {
            console.error("Failed to fetch courses", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    const addCourse = async (courseData) => {
        try {
            // Add metadata
            const newCourse = {
                ...courseData,
                teacherId: user.id,
                createdAt: new Date().toISOString(),
                studentsEnrolled: 0,
                rating: 0,
            };

            const response = await fetch(`${API_URL}/courses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newCourse),
            });
            const data = await response.json();
            setCourses([...courses, data]);
            return { success: true, data };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const updateCourse = async (id, updates) => {
        try {
            const response = await fetch(`${API_URL}/courses/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            const data = await response.json();
            setCourses(courses.map(c => c.id === id ? data : c));
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const deleteCourse = async (id) => {
        try {
            await fetch(`${API_URL}/courses/${id}`, {
                method: 'DELETE',
            });
            setCourses(courses.filter(c => c.id !== id));
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const getCourseModules = async (courseId) => {
        try {
            const response = await fetch(`${API_URL}/modules?courseId=${courseId}`);
            return await response.json();
        } catch (error) {
            console.error("Failed to fetch modules", error);
            return [];
        }
    };

    const addModule = async (moduleData) => {
        try {
            const response = await fetch(`${API_URL}/modules`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(moduleData),
            });
            return { success: true, data: await response.json() };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const deleteModule = async (moduleId) => {
        try {
            await fetch(`${API_URL}/modules/${moduleId}`, { method: 'DELETE' });
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const getModuleLessons = async (moduleId) => {
        try {
            const response = await fetch(`${API_URL}/lessons?moduleId=${moduleId}`);
            return await response.json();
        } catch (error) {
            console.error("Failed to fetch lessons", error);
            return [];
        }
    };

    const addLesson = async (lessonData) => {
        try {
            const response = await fetch(`${API_URL}/lessons`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(lessonData),
            });
            return { success: true, data: await response.json() };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const deleteLesson = async (lessonId) => {
        try {
            await fetch(`${API_URL}/lessons/${lessonId}`, { method: 'DELETE' });
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const enrollInCourse = async (courseId, studentId) => {
        try {
            // Check if already enrolled (mock check, ideally backend does this)
            const check = await fetch(`${API_URL}/enrollments?studentId=${studentId}&courseId=${courseId}`);
            const existing = await check.json();
            if (existing.length > 0) return { success: false, message: 'Already enrolled' };

            const payload = {
                courseId,
                studentId,
                enrolledAt: new Date().toISOString(),
                progress: 0
            };

            await fetch(`${API_URL}/enrollments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            // Update course enrolled count (mock)
            // We would fetch course, increment, update. Skipping for simplicity or do it:
            const courseRes = await fetch(`${API_URL}/courses/${courseId}`);
            const course = await courseRes.json();
            await fetch(`${API_URL}/courses/${courseId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentsEnrolled: (course.studentsEnrolled || 0) + 1 })
            });

            // update local courses state
            setCourses(courses.map(c => c.id === courseId ? { ...c, studentsEnrolled: (c.studentsEnrolled || 0) + 1 } : c));

            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const getStudentEnrollments = async (studentId) => {
        try {
            // First fetch enrollments
            const response = await fetch(`${API_URL}/enrollments?studentId=${studentId}`);
            const enrollments = await response.json();

            // If json-server expansion worked, we would be done.
            // Since it might not, we manually check and fetch courses if needed.
            // We fetch all courses to link them.
            const coursesRes = await fetch(`${API_URL}/courses`);
            const allCourses = await coursesRes.json();

            // Map enrollments to include course data
            const enrichedEnrollments = enrollments.map(enrollment => {
                const course = allCourses.find(c => c.id === enrollment.courseId);
                return {
                    ...enrollment,
                    course: course
                };
            });

            return enrichedEnrollments;
        } catch (error) {
            console.error("Failed to fetch enrollments", error);
            return [];
        }
    };

    const getAllEnrollments = async () => {
        try {
            const response = await fetch(`${API_URL}/enrollments`);
            const enrollments = await response.json();

            const coursesRes = await fetch(`${API_URL}/courses`);
            const allCourses = await coursesRes.json();

            const enrichedEnrollments = enrollments.map(enrollment => {
                const course = allCourses.find(c => c.id === enrollment.courseId);
                return {
                    ...enrollment,
                    course: course
                };
            });

            return enrichedEnrollments;
        } catch (error) {
            console.error("Failed to fetch all enrollments", error);
            return [];
        }
    };

    return (
        <CourseContext.Provider value={{
            courses, loading,
            fetchCourses, addCourse, updateCourse, deleteCourse,
            getCourseModules, addModule, deleteModule,
            getModuleLessons, addLesson, deleteLesson,
            enrollInCourse, getStudentEnrollments, getAllEnrollments
        }}>
            {children}
        </CourseContext.Provider>
    );
};

export const useCourses = () => useContext(CourseContext);
