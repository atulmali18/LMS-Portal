import React, { useState, useEffect } from 'react';
import { useCourses } from '../../context/CourseContext';
import { useQuizzes } from '../../context/QuizContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import { Plus, Trash2, FileText, CheckSquare, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const QuizList = () => {
    const { courses } = useCourses();
    const { getQuizzes, deleteQuiz } = useQuizzes();
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [quizzes, setQuizzes] = useState([]);

    // Create Mode
    const [showCreate, setShowCreate] = useState(false);
    const [newQuiz, setNewQuiz] = useState({ title: '', courseId: '', duration: 15, questions: [] });

    useEffect(() => {
        if (selectedCourseId) {
            loadQuizzes(selectedCourseId);
        } else {
            setQuizzes([]);
        }
    }, [selectedCourseId]);

    const loadQuizzes = async (courseId) => {
        const data = await getQuizzes(courseId);
        setQuizzes(data);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this quiz?')) {
            await deleteQuiz(id);
            loadQuizzes(selectedCourseId);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Quizzes & Assessments</h1>
                <Link to="/teacher/create-quiz">
                    <Button>
                        <Plus className="h-5 w-5 mr-2" /> Create New Quiz
                    </Button>
                </Link>
            </div>

            <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700">Filter by Course:</span>
                <select
                    className="border border-gray-300 rounded-lg px-3 py-2"
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                >
                    <option value="">Select a Course</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {quizzes.length > 0 ? quizzes.map(quiz => (
                    <Card key={quiz.id} className="hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-indigo-50 rounded-lg">
                                <FileText className="h-6 w-6 text-indigo-600" />
                            </div>
                            <button onClick={() => handleDelete(quiz.id)} className="text-gray-400 hover:text-red-500">
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                        <h3 className="font-bold text-gray-900 mb-1">{quiz.title}</h3>
                        <p className="text-sm text-gray-500 mb-4">{quiz.questions?.length || 0} Questions</p>

                        <div className="flex items-center text-xs text-gray-500 space-x-4">
                            <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {quiz.duration} mins</span>
                            <span className="flex items-center"><CheckSquare className="h-3 w-3 mr-1" /> {quiz.questions?.length * 10} pts</span>
                        </div>
                    </Card>
                )) : (
                    selectedCourseId && <div className="col-span-3 text-center py-10 text-gray-500">No quizzes found for this course.</div>
                )}
            </div>
        </div>
    );
};

export default QuizList;
