import React, { useState, useEffect } from 'react';
import { useStudents } from '../../context/StudentContext';
import { useCourses } from '../../context/CourseContext';
import { useQuizzes } from '../../context/QuizContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Loader from '../../components/common/Loader';
import { Plus, Trash2, User, Mail, Search, X, BookOpen, Eye, Trophy } from 'lucide-react';

const StudentList = () => {
    const { students, loading, addStudent, deleteStudent } = useStudents();
    const { getAllEnrollments } = useCourses();
    const { getAttempts } = useQuizzes();
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [enrollments, setEnrollments] = useState([]);
    const [loadingEnrollments, setLoadingEnrollments] = useState(true);

    // Activity View State
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentActivity, setStudentActivity] = useState({ courses: [], quizzes: [] });
    const [loadingActivity, setLoadingActivity] = useState(false);

    // Form State
    const [newStudent, setNewStudent] = useState({ name: '', email: '', password: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchEnrollments = async () => {
            const data = await getAllEnrollments();
            setEnrollments(data);
            setLoadingEnrollments(false);
        };
        fetchEnrollments();
    }, []);

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStudentCourses = (studentId) => {
        return enrollments
            .filter(e => e.studentId === studentId)
            .map(e => e.course?.title)
            .filter(Boolean); // Remote undefined titles
    };

    const handleViewActivity = async (student) => {
        setSelectedStudent(student);
        setLoadingActivity(true);

        try {
            // Get Enrollments
            const studentEnrollments = enrollments.filter(e => e.studentId === student.id);

            // Get Quiz Attempts
            const attempts = await getAttempts(student.id);

            // We need quiz titles. Fetch all quizzes to map IDs.
            // Ideally backend does this, but we are using json-server mock.
            const quizzesRes = await fetch('http://localhost:3000/quizzes');
            const allQuizzes = await quizzesRes.json();

            const enrichedAttempts = attempts.map(attempt => {
                const quiz = allQuizzes.find(q => q.id === attempt.quizId);
                return {
                    ...attempt,
                    quizTitle: quiz ? quiz.title : 'Unknown Quiz'
                };
            });

            // Sort by date (newest first)
            enrichedAttempts.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

            setStudentActivity({
                courses: studentEnrollments,
                quizzes: enrichedAttempts
            });
        } catch (error) {
            console.error("Failed to fetch activity", error);
        } finally {
            setLoadingActivity(false);
        }
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        if (!newStudent.name || !newStudent.email || !newStudent.password) return alert("All fields required");

        setIsSubmitting(true);
        const res = await addStudent(newStudent);
        setIsSubmitting(false);

        if (res.success) {
            setNewStudent({ name: '', email: '', password: '' });
            setShowAddModal(false);
        } else {
            alert(res.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to remove this student?")) {
            await deleteStudent(id);
        }
    };

    if (loading) return <div className="flex justify-center p-10"><Loader size="lg" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Student Management</h1>
                    <p className="text-sm text-gray-500">Manage access for your students</p>
                </div>
                <Button onClick={() => setShowAddModal(true)}>
                    <Plus className="h-5 w-5 mr-2" /> Add Student
                </Button>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by name or email..."
                    className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Student Table */}
            <Card padding="p-0" className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Enrolled Courses</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredStudents.length > 0 ? (
                                filteredStudents.map((student) => {
                                    const studentCourses = getStudentCourses(student.id);
                                    return (
                                        <tr key={student.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold mr-3">
                                                        {student.name.charAt(0)}
                                                    </div>
                                                    <div className="text-sm font-medium text-gray-900">{student.name}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center text-sm text-gray-500">
                                                    <Mail className="h-4 w-4 mr-2" /> {student.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">
                                                    {loadingEnrollments ? (
                                                        <span className="text-gray-400">Loading...</span>
                                                    ) : studentCourses.length > 0 ? (
                                                        <div className="flex flex-wrap gap-2">
                                                            {studentCourses.map((course, idx) => (
                                                                <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                                                    <BookOpen className="h-3 w-3 mr-1" />{course}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400 italic">None</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {student.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => handleViewActivity(student)} className="text-indigo-600 hover:text-indigo-900 mr-3" title="View Activity">
                                                    <Eye className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleDelete(student.id)} className="text-red-400 hover:text-red-900" title="Delete Student">
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-10 text-center text-gray-500 italic">
                                        No students found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Add Student Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <Card className="w-full max-w-md relative animate-in zoom-in-95 duration-200">
                        <button
                            onClick={() => setShowAddModal(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                        >
                            <X className="h-5 w-5" />
                        </button>
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Add New Student</h2>
                        <form onSubmit={handleAddSubmit} className="space-y-4">
                            <Input
                                label="Full Name"
                                value={newStudent.name}
                                onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                                placeholder="John Doe"
                                icon={User}
                            />
                            <Input
                                label="Email Address"
                                type="email"
                                value={newStudent.email}
                                onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                                placeholder="john@example.com"
                                icon={Mail}
                            />
                            <Input
                                label="Default Password"
                                type="password"
                                value={newStudent.password}
                                onChange={(e) => setNewStudent({ ...newStudent, password: e.target.value })}
                                placeholder="******"
                            />
                            <div className="flex justify-end space-x-3 pt-4">
                                <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
                                <Button type="submit" isLoading={isSubmitting}>Add Student</Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* Student Activity Modal */}
            {selectedStudent && (
                <div className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">{selectedStudent.name}</h2>
                                <p className="text-sm text-gray-500">{selectedStudent.email}</p>
                            </div>
                            <button
                                onClick={() => setSelectedStudent(null)}
                                className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-200 rounded-full transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 overflow-y-auto space-y-8">
                            {/* Course Progress Section */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                                    <BookOpen className="h-5 w-5 mr-2 text-indigo-600" />
                                    Course Progress
                                </h3>
                                {loadingActivity ? (
                                    <div className="text-center py-4"><Loader size="sm" /></div>
                                ) : studentActivity.courses.length > 0 ? (
                                    <div className="space-y-4">
                                        {studentActivity.courses.map((enrollment, idx) => (
                                            <div key={idx} className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="font-semibold text-gray-800">{enrollment.course?.title || 'Unknown Course'}</span>
                                                    <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                                                        {enrollment.progress}% Complete
                                                    </span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${enrollment.progress}%` }}></div>
                                                </div>
                                                <p className="text-xs text-gray-400 mt-2">Enrolled on: {new Date(enrollment.enrolledAt).toLocaleDateString()}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500 italic text-sm">Not enrolled in any courses.</p>
                                )}
                            </div>

                            {/* Quiz Performance Section */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                                    <Trophy className="h-5 w-5 mr-2 text-yellow-600" />
                                    Quiz Performance
                                </h3>
                                {loadingActivity ? (
                                    <div className="text-center py-4"><Loader size="sm" /></div>
                                ) : studentActivity.quizzes.length > 0 ? (
                                    <div className="overflow-hidden bg-white border border-gray-200 rounded-lg">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quiz</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {studentActivity.quizzes.map((attempt, idx) => (
                                                    <tr key={idx} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{attempt.quizTitle}</td>
                                                        <td className="px-4 py-3 text-sm">
                                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${attempt.score >= 80 ? 'bg-green-100 text-green-800' :
                                                                attempt.score >= 50 ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-red-100 text-red-800'
                                                                }`}>
                                                                {attempt.score}%
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-sm text-gray-500">
                                                            {new Date(attempt.completedAt).toLocaleDateString()}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="text-gray-500 italic text-sm">No quizzes attempted yet.</p>
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
                            <Button onClick={() => setSelectedStudent(null)}>Close</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentList;
