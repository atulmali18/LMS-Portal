import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCourses } from '../../context/CourseContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import { ArrowLeft, Plus, Trash2, Video, FileText, ChevronDown, ChevronRight, GripVertical } from 'lucide-react';

const CourseContent = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { courses, getCourseModules, addModule, deleteModule, getModuleLessons, addLesson, deleteLesson } = useCourses();

    const course = courses.find(c => c.id === id);
    const [modules, setModules] = useState([]);
    const [expandedModules, setExpandedModules] = useState({});
    const [loading, setLoading] = useState(true);

    // New Module State
    const [showAddModule, setShowAddModule] = useState(false);
    const [newModuleTitle, setNewModuleTitle] = useState('');

    // New Lesson State
    const [activeModuleId, setActiveModuleId] = useState(null);
    const [newLesson, setNewLesson] = useState({ title: '', duration: '', type: 'video', contentUrl: '' });
    const [uploadMode, setUploadMode] = useState('url'); // 'url' or 'upload'
    const [uploadProgress, setUploadProgress] = useState(0);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Simulate Upload
        setUploadProgress(0);
        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    // Set a sample video URL (e.g., Big Buck Bunny or a reliable tech talk)
                    // Or create a local blob URL for temporary preview: URL.createObjectURL(file)
                    // For persistence with json-server, we'll use a public URL.
                    setNewLesson(prevLesson => ({
                        ...prevLesson,
                        contentUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                        duration: '10m' // Mock duration
                    }));
                    return 100;
                }
                return prev + 10;
            });
        }, 300);
    };

    const fetchContent = async () => {
        setLoading(true);
        const mods = await getCourseModules(id);
        // Fetch lessons for each module
        const modulesWithLessons = await Promise.all(mods.map(async (m) => {
            const lessons = await getModuleLessons(m.id);
            return { ...m, lessons };
        }));
        setModules(modulesWithLessons);
        setLoading(false);
    };

    useEffect(() => {
        fetchContent();
    }, [id]);

    const toggleModule = (moduleId) => {
        setExpandedModules(prev => ({ ...prev, [moduleId]: !prev[moduleId] }));
    };

    const handleAddModule = async (e) => {
        e.preventDefault();
        if (!newModuleTitle.trim()) return;
        const res = await addModule({ title: newModuleTitle, courseId: id, order: modules.length + 1 });
        if (res.success) {
            setNewModuleTitle('');
            setShowAddModule(false);
            fetchContent();
        }
    };

    const handleDeleteModule = async (moduleId) => {
        if (window.confirm('Delete this module and all its lessons?')) {
            await deleteModule(moduleId);
            fetchContent();
        }
    };

    const handleAddLesson = async (e) => {
        e.preventDefault();
        if (!newLesson.title.trim()) return;
        const res = await addLesson({ ...newLesson, moduleId: activeModuleId, courseId: id });
        if (res.success) {
            setNewLesson({ title: '', duration: '', type: 'video', contentUrl: '' });
            setActiveModuleId(null);
            fetchContent();
        }
    };

    const handleDeleteLesson = async (lessonId) => {
        if (window.confirm('Delete this lesson?')) {
            await deleteLesson(lessonId);
            fetchContent();
        }
    };

    if (!course) return <div>Loading course...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Button variant="ghost" onClick={() => navigate('/teacher/courses')}>
                        <ArrowLeft className="h-5 w-5 mr-2" /> Back
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
                        <p className="text-sm text-gray-500">Manage Curriculum</p>
                    </div>
                </div>
                <Button onClick={() => setShowAddModule(true)}>
                    <Plus className="h-5 w-5 mr-2" /> Add Module
                </Button>
            </div>

            {showAddModule && (
                <Card className="bg-indigo-50 border-indigo-100">
                    <form onSubmit={handleAddModule} className="flex items-end space-x-4">
                        <div className="flex-1">
                            <Input
                                label="Module Title"
                                value={newModuleTitle}
                                onChange={(e) => setNewModuleTitle(e.target.value)}
                                placeholder="e.g. Introduction to React"
                                autoFocus
                            />
                        </div>
                        <div className="flex space-x-2 pb-0.5">
                            <Button variant="secondary" onClick={() => setShowAddModule(false)}>Cancel</Button>
                            <Button type="submit">Add Module</Button>
                        </div>
                    </form>
                </Card>
            )}

            <div className="space-y-4">
                {modules.map((module) => (
                    <Card key={module.id} padding="p-0" className="overflow-hidden">
                        <div className="bg-gray-50 p-4 flex items-center justify-between border-b border-gray-100">
                            <div className="flex items-center space-x-3 cursor-pointer select-none" onClick={() => toggleModule(module.id)}>
                                {expandedModules[module.id] ? <ChevronDown className="h-5 w-5 text-gray-400" /> : <ChevronRight className="h-5 w-5 text-gray-400" />}
                                <h3 className="font-semibold text-gray-800">{module.title}</h3>
                                <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border border-gray-200">{module.lessons?.length || 0} Lessons</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Button size="sm" variant="ghost" onClick={() => setActiveModuleId(module.id)}>
                                    <Plus className="h-4 w-4 mr-1" /> Add Lesson
                                </Button>
                                <button onClick={() => handleDeleteModule(module.id)} className="text-red-400 hover:text-red-600 p-1">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Add Lesson Form */}
                        {activeModuleId === module.id && (
                            <div className="p-4 bg-gray-50 border-b border-gray-100 animate-in fade-in slide-in-from-top-2">
                                <h4 className="text-sm font-medium text-gray-700 mb-3">Add Lesson to "{module.title}"</h4>
                                <div className="mb-4">
                                    <div className="flex space-x-4 mb-4">
                                        <button
                                            type="button"
                                            onClick={() => setUploadMode('url')}
                                            className={`text-sm font-medium pb-1 border-b-2 transition-colors ${uploadMode === 'url' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500'}`}
                                        >
                                            Video URL
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setUploadMode('upload')}
                                            className={`text-sm font-medium pb-1 border-b-2 transition-colors ${uploadMode === 'upload' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500'}`}
                                        >
                                            Upload Video
                                        </button>
                                    </div>

                                    <form onSubmit={handleAddLesson} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <Input label="Title" value={newLesson.title} onChange={e => setNewLesson({ ...newLesson, title: e.target.value })} placeholder="Lesson Title" />
                                        <Input label="Duration" value={newLesson.duration} onChange={e => setNewLesson({ ...newLesson, duration: e.target.value })} placeholder="e.g. 10m" />

                                        <div className="md:col-span-2">
                                            {uploadMode === 'url' ? (
                                                <Input
                                                    label="Content URL"
                                                    value={newLesson.contentUrl}
                                                    onChange={e => setNewLesson({ ...newLesson, contentUrl: e.target.value })}
                                                    placeholder="YouTube URL or direct video link"
                                                />
                                            ) : (
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-gray-700">Video File</label>
                                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-center bg-white hover:bg-gray-50 transition-colors cursor-pointer relative">
                                                        <Video className="h-8 w-8 text-gray-400 mb-2" />
                                                        <p className="text-sm text-gray-500">Click to upload video</p>
                                                        <input
                                                            type="file"
                                                            accept="video/*"
                                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                                            onChange={handleFileSelect}
                                                        />
                                                    </div>
                                                    {uploadProgress > 0 && (
                                                        <div className="space-y-1">
                                                            <div className="flex justify-between text-xs text-gray-500">
                                                                <span>Uploading...</span>
                                                                <span>{uploadProgress}%</span>
                                                            </div>
                                                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                                                                <div className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                                                            </div>
                                                        </div>
                                                    )}
                                                    {newLesson.contentUrl && uploadMode === 'upload' && (
                                                        <p className="text-xs text-green-600 flex items-center">
                                                            <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                                                            Video ready!
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="md:col-span-2 flex justify-end space-x-2">
                                            <Button size="sm" variant="secondary" onClick={() => setActiveModuleId(null)}>Cancel</Button>
                                            <Button size="sm" type="submit" disabled={uploadProgress > 0 && uploadProgress < 100}>
                                                {uploadProgress > 0 && uploadProgress < 100 ? 'Uploading...' : 'Save Lesson'}
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Lessons List */}
                        {expandedModules[module.id] && (
                            <div className="p-0">
                                {module.lessons && module.lessons.length > 0 ? (
                                    <ul className="divide-y divide-gray-100">
                                        {module.lessons.map((lesson) => (
                                            <li key={lesson.id} className="p-3 pl-10 flex items-center justify-between hover:bg-gray-50 transition-colors group">
                                                <div className="flex items-center space-x-3">
                                                    {lesson.type === 'video' ? <Video className="h-4 w-4 text-indigo-400" /> : <FileText className="h-4 w-4 text-green-400" />}
                                                    <span className="text-sm text-gray-700">{lesson.title}</span>
                                                    <span className="text-xs text-gray-400">({lesson.duration})</span>
                                                </div>
                                                <button onClick={() => handleDeleteLesson(lesson.id)} className="opacity-0 group-hover:opacity-100 text-red-300 hover:text-red-500 transition-opacity">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="p-6 text-center text-sm text-gray-400 italic">No lessons in this module yet.</div>
                                )}
                            </div>
                        )}
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default CourseContent;
