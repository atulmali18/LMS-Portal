import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourses } from '../../context/CourseContext';
import { useQuizzes } from '../../context/QuizContext';
import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { BookOpen, PlayCircle, Clock, Trophy, CheckCircle, BarChart } from 'lucide-react';

const StudentDashboard = () => {
    const { user } = useAuth();
    const { getStudentEnrollments } = useCourses();
    const { getAttempts } = useQuizzes();
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [stats, setStats] = useState({ totalCourses: 0, completedQuizzes: 0, avgScore: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (user) {
                setLoading(true);
                const [courses, attempts] = await Promise.all([
                    getStudentEnrollments(user.id),
                    getAttempts(user.id)
                ]);

                setEnrolledCourses(courses);

                // Calculate Stats
                const totalCourses = courses.length;
                const completedQuizzes = attempts.length;
                const totalScore = attempts.reduce((sum, a) => sum + a.score, 0);
                const avgScore = completedQuizzes > 0 ? (totalScore / completedQuizzes) : 0;

                setStats({ totalCourses, completedQuizzes, avgScore });
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    if (loading) return <div className="flex h-64 items-center justify-center"><Loader size="lg" /></div>;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}!</h1>
                <p className="text-sm text-gray-500">Here's your learning progress</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                        <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Enrolled Courses</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalCourses}</p>
                    </div>
                </Card>
                <Card className="flex items-center space-x-4">
                    <div className="p-3 bg-green-100 rounded-full text-green-600">
                        <CheckCircle className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Quizzes Taken</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.completedQuizzes}</p>
                    </div>
                </Card>
                <Card className="flex items-center space-x-4">
                    <div className="p-3 bg-yellow-100 rounded-full text-yellow-600">
                        <Trophy className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Average Score</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.avgScore.toFixed(0)}%</p>
                    </div>
                </Card>
            </div>

            <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">My Learnings</h2>
                {enrolledCourses.length === 0 ? (
                    <Card className="flex flex-col items-center justify-center h-64 text-center">
                        <div className="p-3 bg-indigo-50 rounded-full mb-4">
                            <BookOpen className="h-8 w-8 text-indigo-600" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">You haven't enrolled in any courses yet.</h3>
                        <p className="mt-1 text-gray-500 max-w-sm mb-6">Explore our catalog and start learning today.</p>
                        <Link to="/student/courses">
                            <Button>Browse Courses</Button>
                        </Link>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {enrolledCourses.map((enrollment) => {
                            const course = enrollment.course;
                            if (!course) return null; // Handle potential missing data
                            return (
                                <Card key={enrollment.id} padding="p-0" className="overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow">
                                    <div className="h-40 w-full bg-gray-200 relative">
                                        <img
                                            src={course.thumbnail || 'https://via.placeholder.com/400x200'}
                                            alt={course.title}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black bg-opacity-10 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                            <PlayCircle className="h-12 w-12 text-white" />
                                        </div>
                                    </div>
                                    <div className="p-5 flex-1 flex flex-col">
                                        <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-1">{course.category}</span>
                                        <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>
                                        <div className="mt-auto">
                                            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                                                <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${enrollment.progress}%` }}></div>
                                            </div>
                                            <div className="flex justify-between text-xs text-gray-500">
                                                <span>{enrollment.progress}% Complete</span>
                                                <span>{course.duration}</span>
                                            </div>
                                            <Link to={`/student/course/${course.id}`} className="block mt-4">
                                                <Button className="w-full text-center" variant="primary">Continue Learning</Button>
                                            </Link>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
