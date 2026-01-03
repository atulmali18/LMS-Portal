import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';

const QuizContext = createContext(null);

export const QuizProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const API_URL = 'http://localhost:3000';

    const getQuizzes = async (courseId) => {
        try {
            const response = await fetch(`${API_URL}/quizzes?courseId=${courseId}`);
            return await response.json();
        } catch (error) {
            console.error("Failed to fetch quizzes", error);
            return [];
        }
    };

    const getQuiz = async (quizId) => {
        try {
            const response = await fetch(`${API_URL}/quizzes/${quizId}`);
            return await response.json();
        } catch (error) { return null; }
    };

    const createQuiz = async (quizData) => {
        try {
            const response = await fetch(`${API_URL}/quizzes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(quizData)
            });
            return { success: true, data: await response.json() };
        } catch (error) { return { success: false, message: error.message }; }
    };

    const deleteQuiz = async (quizId) => {
        try {
            await fetch(`${API_URL}/quizzes/${quizId}`, { method: 'DELETE' });
            return { success: true };
        } catch (error) { return { success: false, message: error.message }; }
    };

    const submitAttempt = async (attemptData) => {
        try {
            const response = await fetch(`${API_URL}/attempts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(attemptData)
            });
            return { success: true, data: await response.json() };
        } catch (error) { return { success: false, message: error.message }; }
    };

    const getAttempts = async (studentId, quizId) => {
        try {
            let url = `${API_URL}/attempts?studentId=${studentId}`;
            if (quizId) url += `&quizId=${quizId}`;
            const response = await fetch(url);
            return await response.json();
        } catch (error) { return []; }
    };

    return (
        <QuizContext.Provider value={{
            loading,
            getQuizzes, getQuiz, createQuiz, deleteQuiz,
            submitAttempt, getAttempts
        }}>
            {children}
        </QuizContext.Provider>
    );
};

export const useQuizzes = () => useContext(QuizContext);
