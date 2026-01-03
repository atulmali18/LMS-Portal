import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCourses } from '../../context/CourseContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import { Clock, Users, BookOpen, CheckCircle, Lock, PlayCircle } from 'lucide-react';

const StudentCourseDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { courses, getCourseModules, getModuleLessons, enrollInCourse, getStudentEnrollments } = useCourses();

    const [course, setCourse] = useState(null);
    const [modules, setModules] = useState([]);
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(false);
    const [activeLesson, setActiveLesson] = useState(null);

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            // Find course from list (or fetch individual if needed, but context has all)
            // Wait for courses to be loaded if they are empty? 
            // Assuming courses context is populated. If direct link refresh, courses might be empty initially.
            // We should probably rely on component mounting re-check or separate fetch if context is empty.
            // For now, assuming context loads.

            const foundCourse = courses.find(c => c.id === id);
            if (foundCourse) {
                setCourse(foundCourse);

                // Fetch Content
                const mods = await getCourseModules(id);
                const modulesWithLessons = await Promise.all(mods.map(async (m) => {
                    const lessons = await getModuleLessons(m.id);
                    return { ...m, lessons };
                }));
                setModules(modulesWithLessons);

                // Check Enrollment
                const enrollments = await getStudentEnrollments(user.id);
                const enrolled = enrollments.some(e => e.courseId === id);
                setIsEnrolled(enrolled);
            }
            setLoading(false);
        };

        if (courses.length > 0) {
            init();
        } else {
            // If courses not loaded yet, wait or just let the main context loader handle it?
            // But here we are inside the component. context 'loading' prop might be useful.
        }
    }, [id, courses, user.id]);

    const handleEnroll = async () => {
        setEnrolling(true);
        const result = await enrollInCourse(id, user.id);
        setEnrolling(false);
        if (result.success) {
            setIsEnrolled(true);
            alert("Successfully enrolled!");
        } else {
            alert("Enrollment failed: " + result.message);
        }
    };

    if (loading) return <div className="flex justify-center p-10"><Loader size="lg" /></div>;
    if (!course) return <div className="text-center p-10">Course not found</div>;

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Video Player & Active Lesson Section */}
            {modules.some(m => m.lessons?.length > 0) && (
                <div className="bg-black rounded-2xl overflow-hidden shadow-lg mb-8">
                    <div className="aspect-video bg-gray-900 w-full relative">
                        {activeLesson ? (
                            activeLesson.type === 'video' ? (
                                activeLesson.contentUrl.includes('youtube.com') || activeLesson.contentUrl.includes('youtu.be') ? (
                                    <iframe
                                        src={activeLesson.contentUrl.replace('watch?v=', 'embed/').split('&')[0]}
                                        title={activeLesson.title}
                                        className="w-full h-full"
                                        allowFullScreen
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    ></iframe>
                                ) : (
                                    <video controls className="w-full h-full" src={activeLesson.contentUrl} key={activeLesson.id}>
                                        Your browser does not support the video tag.
                                    </video>
                                )
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-white">
                                    <FileText className="h-16 w-16 text-gray-500 mb-4" />
                                    <h2 className="text-xl font-semibold mb-2">{activeLesson.title}</h2>
                                    <p className="text-gray-400">This is a reading lesson.</p>
                                    {activeLesson.contentUrl && (
                                        <a href={activeLesson.contentUrl} target="_blank" rel="noopener noreferrer" className="mt-4 text-indigo-400 hover:text-indigo-300 hover:underline">
                                            Read Content
                                        </a>
                                    )}
                                </div>
                            )
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                <PlayCircle className="h-16 w-16 mb-4 opacity-50" />
                                <p>Select a lesson to start watching</p>
                            </div>
                        )}
                    </div>
                    {activeLesson && (
                        <div className="p-4 bg-gray-800 text-white">
                            <h2 className="text-lg font-bold">{activeLesson.title}</h2>
                        </div>
                    )}
                </div>
            )}

            {/* Hero Section (Condensed if watching) */}
            {!activeLesson && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="md:flex">
                        <div className="md:w-2/3 p-8">
                            <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{course.category}</span>
                            <h1 className="mt-4 text-3xl font-bold text-gray-900">{course.title}</h1>
                            <p className="mt-4 text-gray-600 text-lg leading-relaxed">{course.description}</p>

                            <div className="flex items-center space-x-6 mt-6 text-gray-500">
                                <div className="flex items-center"><Users className="h-5 w-5 mr-2" /> {course.studentsEnrolled || 0} Enrolled</div>
                                <div className="flex items-center"><Clock className="h-5 w-5 mr-2" /> {course.duration}</div>
                                <div className="flex items-center"><BookOpen className="h-5 w-5 mr-2" /> {modules.length} Modules</div>
                            </div>

                            <div className="mt-8">
                                {isEnrolled ? (
                                    <Button className="bg-green-600 hover:bg-green-700 pointer-events-none">
                                        <CheckCircle className="h-5 w-5 mr-2" /> Enrolled
                                    </Button>
                                ) : (
                                    <Button size="lg" onClick={handleEnroll} isLoading={enrolling}>
                                        Enroll Now
                                    </Button>
                                )}
                            </div>
                        </div>
                        <div className="md:w-1/3 bg-gray-50">
                            <img src={course.thumbnail} alt="" className="w-full h-full object-cover min-h-[200px]" />
                        </div>
                    </div>
                </div>
            )}

            {/* Course Content */}
            <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-800">Course Content</h2>
                {modules.map((module) => (
                    <Card key={module.id} padding="p-0" className="overflow-hidden">
                        <div className="bg-gray-50 p-4 border-b border-gray-100 font-semibold text-gray-800">
                            {module.title}
                        </div>
                        <ul className="divide-y divide-gray-100">
                            {module.lessons?.map((lesson) => (
                                <li
                                    key={lesson.id}
                                    className={`p-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer ${activeLesson?.id === lesson.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}
                                    onClick={() => {
                                        if (isEnrolled) {
                                            setActiveLesson(lesson);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }
                                    }}
                                >
                                    <div className="flex items-center space-x-3">
                                        <PlayCircle className={`h-5 w-5 ${isEnrolled ? (activeLesson?.id === lesson.id ? 'text-indigo-600' : 'text-gray-500') : 'text-gray-400'}`} />
                                        <span className={`${isEnrolled ? 'text-gray-900' : 'text-gray-500'} ${activeLesson?.id === lesson.id ? 'font-semibold' : ''}`}>{lesson.title}</span>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-400">
                                        <span>{lesson.duration}</span>
                                        {!isEnrolled && <Lock className="h-4 w-4 ml-3" />}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default StudentCourseDetail;
