import React, { useState, useEffect } from 'react';
import { useQuizzes } from '../../context/QuizContext';
import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { Clock, CheckSquare, PlayCircle } from 'lucide-react';

const StudentQuizList = () => {
    const { getQuizzes } = useQuizzes();
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchQuizzes = async () => {
            setLoading(true);
            const data = await getQuizzes(''); // Fetch all
            setQuizzes(data);
            setLoading(false);
        };
        fetchQuizzes();
    }, []);

    if (loading) return <div className="flex justify-center p-10"><Loader size="lg" /></div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Available Quizzes</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {quizzes.length > 0 ? quizzes.map(quiz => (
                    <Card key={quiz.id} className="hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-gray-900 mb-1">{quiz.title}</h3>
                            <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded">Quiz</span>
                        </div>

                        <div className="flex items-center text-xs text-gray-500 space-x-4 mb-4">
                            <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {quiz.duration} mins</span>
                            <span className="flex items-center"><CheckSquare className="h-3 w-3 mr-1" /> {quiz.questions?.length} Qs</span>
                        </div>

                        <Link to={`/student/quiz/${quiz.id}`}>
                            <Button className="w-full">
                                <PlayCircle className="h-4 w-4 mr-2" /> Start Quiz
                            </Button>
                        </Link>
                    </Card>
                )) : (
                    <div className="col-span-3 text-center py-10 text-gray-500">No quizzes available at the moment.</div>
                )}
            </div>
        </div>
    );
};

export default StudentQuizList;
