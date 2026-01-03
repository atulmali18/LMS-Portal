import React, { createContext, useContext, useState, useEffect } from 'react';

const StudentContext = createContext(null);

export const StudentProvider = ({ children }) => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const API_URL = 'http://localhost:3000';

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/users?role=student`);
            const data = await response.json();
            setStudents(data);
        } catch (error) {
            console.error("Failed to fetch students", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const addStudent = async (studentData) => {
        try {
            // Simple check for existing email
            const check = await fetch(`${API_URL}/users?email=${studentData.email}`);
            const existing = await check.json();
            if (existing.length > 0) return { success: false, message: 'Email already exists' };

            const newStudent = {
                ...studentData,
                role: 'student',
                createdAt: new Date().toISOString()
            };

            const response = await fetch(`${API_URL}/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newStudent),
            });
            const data = await response.json();
            setStudents([...students, data]);
            return { success: true, data };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const deleteStudent = async (id) => {
        try {
            await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
            setStudents(students.filter(s => s.id !== id));
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    return (
        <StudentContext.Provider value={{ students, loading, fetchStudents, addStudent, deleteStudent }}>
            {children}
        </StudentContext.Provider>
    );
};

export const useStudents = () => useContext(StudentContext);
