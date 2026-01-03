import React, { useState } from 'react';
import { useAnnouncements } from '../../context/AnnouncementContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { Megaphone, Trash2, Clock } from 'lucide-react';

const Announcements = () => {
    const { announcements, addAnnouncement, deleteAnnouncement, loading } = useAnnouncements();
    const { user } = useAuth();
    const [text, setText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isTeacher = user?.role === 'teacher';

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setIsSubmitting(true);
        await addAnnouncement(text);
        setText('');
        setIsSubmitting(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this announcement?")) {
            await deleteAnnouncement(id);
        }
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
                    <p className="text-sm text-gray-500">
                        {isTeacher ? 'Share updates with your students' : 'Latest updates from your teachers'}
                    </p>
                </div>
            </div>

            {isTeacher && (
                <Card>
                    <form onSubmit={handleSubmit}>
                        <label htmlFor="announcement" className="block text-sm font-medium text-gray-700 mb-2">Create New Announcement</label>
                        <textarea
                            id="announcement"
                            rows={3}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm mb-4"
                            placeholder="What's happening?"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                        />
                        <div className="flex justify-end">
                            <Button type="submit" isLoading={isSubmitting} disabled={!text.trim()}>
                                <Megaphone className="h-4 w-4 mr-2" /> Post Announcement
                            </Button>
                        </div>
                    </form>
                </Card>
            )}

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-10">Loading...</div>
                ) : announcements.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 italic">No announcements yet.</div>
                ) : (
                    announcements.map((ann) => (
                        <Card key={ann.id} className="hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <p className="text-gray-800 whitespace-pre-wrap">{ann.text}</p>
                                    <div className="flex items-center mt-3 text-xs text-gray-400 space-x-3">
                                        <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {formatDate(ann.createdAt)}</span>
                                        <span>by {ann.teacherName}</span>
                                    </div>
                                </div>
                                {isTeacher && (
                                    <button onClick={() => handleDelete(ann.id)} className="text-gray-400 hover:text-red-500 ml-4">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

export default Announcements;
