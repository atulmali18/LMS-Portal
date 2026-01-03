import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourses } from '../../context/CourseContext';
import { useStudents } from '../../context/StudentContext';
import { useQuizzes } from '../../context/QuizContext';
import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import { BookOpen, Users, GraduationCap, Plus } from 'lucide-react';

const TeacherDashboard = () => {
    const { user } = useAuth();
    const { courses } = useCourses();
    const { students } = useStudents();
    const { getQuizzes } = useQuizzes();

    const [stats, setStats] = useState({
        totalCourses: 0,
        totalStudents: 0,
        totalQuizzes: 0
    });
    const [loading, setLoading] = useState(true);
    const [myCourses, setMyCourses] = useState([]);

    useEffect(() => {
        const fetchStats = async () => {
            // Filter courses for this teacher
            const teacherCourses = courses.filter(c => c.teacherId === user.id);
            setMyCourses(teacherCourses);

            let quizCount = 0;
            for (const course of teacherCourses) {
                const courseQuizzes = await getQuizzes(course.id);
                if (courseQuizzes) quizCount += courseQuizzes.length;
            }

            setStats({
                totalCourses: teacherCourses.length,
                totalStudents: students.length, // This is global students
                totalQuizzes: quizCount
            });
            setLoading(false);
        };

        if (courses.length > 0 || students.length > 0) {
            fetchStats();
        } else {
            setTimeout(() => fetchStats(), 500);
        }
    }, [courses, students, user.id]);

    if (loading) return <div className="flex justify-center p-10"><Loader size="lg" /></div>;

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Instructor Dashboard</h1>
                    <p className="text-sm text-gray-500">Welcome back, {user?.name}</p>
                </div>
                <Link to="/teacher/create-course">
                    <Button>
                        <Plus className="h-5 w-5 mr-2" /> Create New Course
                    </Button>
                </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex items-center space-x-4">
                    <div className="p-3 bg-indigo-100 rounded-full text-indigo-600">
                        <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">My Courses</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalCourses}</p>
                    </div>
                </Card>
                <Card className="flex items-center space-x-4">
                    <div className="p-3 bg-pink-100 rounded-full text-pink-600">
                        <Users className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Students</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
                    </div>
                </Card>
                <Card className="flex items-center space-x-4">
                    <div className="p-3 bg-purple-100 rounded-full text-purple-600">
                        <GraduationCap className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Quizzes</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalQuizzes}</p>
                    </div>
                </Card>
            </div>

            {/* My Courses Section */}
            <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">My Courses</h2>
                {myCourses.length === 0 ? (
                    <Card className="text-center py-12">
                        <div className="flex justify-center mb-4">
                            <div className="p-4 bg-indigo-50 rounded-full">
                                <BookOpen className="h-8 w-8 text-indigo-400" />
                            </div>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
                        <p className="text-gray-500 mb-6 max-w-sm mx-auto">Create your first course to start teaching and sharing your knowledge.</p>
                        <Link to="/teacher/create-course">
                            <Button>Create Course</Button>
                        </Link>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {myCourses.map(course => (
                            <Card key={course.id} padding="p-0" className="overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow group">
                                <div className="h-40 w-full bg-gray-200 relative">
                                    <img
                                        src={course.thumbnail || 'https://via.placeholder.com/400x200'}
                                        alt={course.title}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200" />
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-1">{course.category}</span>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>

                                    <div className="mt-auto pt-4 flex items-center justify-between text-sm text-gray-500">
                                        <span className="flex items-center">
                                            <Users className="h-4 w-4 mr-1" /> {course.studentsEnrolled || 0} Students
                                        </span>
                                        <span className="flex items-center">
                                            <GraduationCap className="h-4 w-4 mr-1" /> {course.rating || 0} Rating
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 mt-4">
                                        <Link to={`/teacher/edit-course/${course.id}`} className="block">
                                            <Button variant="secondary" className="w-full text-xs">Edit</Button>
                                        </Link>
                                        <Link to={`/teacher/course/${course.id}/content`} className="block">
                                            <Button className="w-full text-xs">Content</Button>
                                        </Link>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeacherDashboard;
