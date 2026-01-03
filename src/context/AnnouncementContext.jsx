import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const AnnouncementContext = createContext(null);

export const AnnouncementProvider = ({ children }) => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const API_URL = 'http://localhost:3000';

    const fetchAnnouncements = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/announcements?_sort=createdAt&_order=desc`);
            const data = await response.json();
            setAnnouncements(data);
        } catch (error) {
            console.error("Failed to fetch announcements", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const addAnnouncement = async (text, courseId = null) => {
        try {
            const newAnnouncement = {
                text,
                courseId,
                teacherId: user.id,
                teacherName: user.name,
                createdAt: new Date().toISOString(),
            };

            const response = await fetch(`${API_URL}/announcements`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAnnouncement),
            });
            const data = await response.json();
            setAnnouncements([data, ...announcements]);
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const deleteAnnouncement = async (id) => {
        try {
            await fetch(`${API_URL}/announcements/${id}`, {
                method: 'DELETE',
            });
            setAnnouncements(announcements.filter(a => a.id !== id));
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    return (
        <AnnouncementContext.Provider value={{ announcements, loading, addAnnouncement, deleteAnnouncement }}>
            {children}
        </AnnouncementContext.Provider>
    );
};

export const useAnnouncements = () => useContext(AnnouncementContext);
