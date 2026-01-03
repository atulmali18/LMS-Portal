import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuizzes } from '../../context/QuizContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import { CheckCircle, AlertCircle, Clock } from 'lucide-react';

const QuizAttempt = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { getQuiz, submitAttempt } = useQuizzes();

    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [answers, setAnswers] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        const fetchQuiz = async () => {
            setLoading(true);
            const data = await getQuiz(id);
            setQuiz(data);
            setLoading(false);
        };
        fetchQuiz();
    }, [id]);

    const handleOptionSelect = (qId, optionIndex) => {
        setAnswers(prev => ({ ...prev, [qId]: optionIndex }));
    };

    const handleSubmit = async () => {
        if (!quiz) return;

        // Calculate Score
        let correctCount = 0;
        quiz.questions.forEach(q => {
            if (answers[q.id] === q.correctOption) {
                correctCount++;
            }
        });

        const score = (correctCount / quiz.questions.length) * 100;

        setIsSubmitting(true);
        const attemptData = {
            quizId: id,
            studentId: user.id,
            score,
            answers: answers, // Store answers for review
            completedAt: new Date().toISOString()
        };

        const res = await submitAttempt(attemptData);
        setIsSubmitting(false);

        if (res.success) {
            setResult({ score, correctCount, total: quiz.questions.length });
        } else {
            alert("Failed to submit quiz");
        }
    };

    if (loading) return <div className="flex justify-center p-10"><Loader size="lg" /></div>;
    if (!quiz) return <div className="text-center p-10">Quiz not found</div>;

    if (result) {
        return (
            <div className="max-w-3xl mx-auto pt-10">
                <Card className="text-center p-10 mb-8">
                    <div className="flex justify-center mb-4">
                        {result.score >= 70 ? (
                            <CheckCircle className="h-16 w-16 text-green-500" />
                        ) : (
                            <AlertCircle className="h-16 w-16 text-yellow-500" />
                        )}
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Quiz Completed!</h2>
                    <p className="text-xl text-gray-600 mb-6">
                        You scored <span className="font-bold text-indigo-600">{result.score.toFixed(0)}%</span>
                        ({result.correctCount}/{result.total})
                    </p>
                    <div className="flex justify-center space-x-4">
                        <Button onClick={() => navigate('/student/results')}>View All Results</Button>
                        <Button variant="secondary" onClick={() => navigate('/student/dashboard')}>Back to Dashboard</Button>
                    </div>
                </Card>

                <div className="space-y-6">
                    <h3 className="text-2xl font-bold text-gray-800">Review Answers</h3>
                    {quiz.questions.map((q, index) => {
                        const isCorrect = answers[q.id] === q.correctOption;
                        const userAnswer = q.options[answers[q.id]];
                        const correctAnswer = q.options[q.correctOption];

                        return (
                            <Card key={q.id} className={`border-l-4 ${isCorrect ? 'border-green-500' : 'border-red-500'}`}>
                                <h4 className="text-lg font-medium text-gray-900 mb-3">
                                    <span className="mr-2 text-gray-500">Q{index + 1}.</span>
                                    {q.text}
                                </h4>
                                <div className="space-y-2 text-sm pl-8">
                                    <div className={`p-3 rounded-lg ${isCorrect ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                                        <span className="font-semibold">Your Answer:</span> {userAnswer || 'Skipped'}
                                    </div>
                                    {!isCorrect && (
                                        <div className="p-3 rounded-lg bg-indigo-50 text-indigo-800">
                                            <span className="font-semibold">Correct Answer:</span> {correctAnswer}
                                        </div>
                                    )}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6 pb-20">
            <div className="bg-indigo-600 text-white p-6 rounded-2xl shadow-lg">
                <h1 className="text-2xl font-bold">{quiz.title}</h1>
                <div className="flex items-center mt-2 space-x-4 text-indigo-100">
                    <span className="flex items-center"><Clock className="h-4 w-4 mr-1" /> {quiz.duration} mins</span>
                    <span>{quiz.questions.length} Questions</span>
                </div>
            </div>

            <div className="space-y-6">
                {quiz.questions.map((q, index) => (
                    <Card key={q.id}>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">
                            <span className="text-indigo-600 mr-2">{index + 1}.</span>
                            {q.text}
                        </h3>
                        <div className="space-y-3 pl-6">
                            {q.options.map((option, optIndex) => (
                                <label key={optIndex} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${answers[q.id] === optIndex
                                    ? 'bg-indigo-50 border-indigo-200 ring-1 ring-indigo-500'
                                    : 'border-gray-200 hover:bg-gray-50'
                                    }`}>
                                    <input
                                        type="radio"
                                        name={`q-${q.id}`}
                                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                                        checked={answers[q.id] === optIndex}
                                        onChange={() => handleOptionSelect(q.id, optIndex)}
                                    />
                                    <span className="ml-3 text-gray-700">{option}</span>
                                </label>
                            ))}
                        </div>
                    </Card>
                ))}
            </div>

            <div className="flex justify-end">
                <Button size="lg" onClick={handleSubmit} isLoading={isSubmitting} disabled={Object.keys(answers).length < quiz.questions.length}>
                    Submit Quiz
                </Button>
            </div>
        </div>
    );
};

export default QuizAttempt;
