import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useQuizzes } from '../../context/QuizContext';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import { CheckCircle, XCircle } from 'lucide-react';

const StudentResults = () => {
    const { user } = useAuth();
    const { getAttempts, getQuiz } = useQuizzes();
    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResults = async () => {
            if (user) {
                setLoading(true);
                const data = await getAttempts(user.id);
                // Enrich with quiz titles if needed (or assume expand works if relationship set, 
                // but json-server expand needs id matching. attempts has quizId)
                // We'll fetch quiz details for each attempt manually for now if expand not set up
                const enriched = await Promise.all(data.map(async (a) => {
                    const q = await getQuiz(a.quizId);
                    return { ...a, quizTitle: q?.title || 'Unknown Quiz' };
                }));
                setAttempts(enriched);
                setLoading(false);
            }
        };
        fetchResults();
    }, [user]);

    if (loading) return <div className="flex justify-center p-10"><Loader size="lg" /></div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">My Results</h1>

            <div className="space-y-4">
                {attempts.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">No attempts found.</div>
                ) : (
                    attempts.map((attempt) => (
                        <Card key={attempt.id} className="flex items-center justify-between">
                            <div>
                                <h3 className="font-bold text-gray-900">{attempt.quizTitle}</h3>
                                <p className="text-sm text-gray-500">Completed on {new Date(attempt.completedAt).toLocaleDateString()}</p>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-indigo-600">{attempt.score.toFixed(0)}%</div>
                                    <div className="text-xs text-gray-400">Score</div>
                                </div>
                                {attempt.score >= 70 ? (
                                    <CheckCircle className="h-8 w-8 text-green-500" />
                                ) : (
                                    <XCircle className="h-8 w-8 text-red-500" />
                                )}
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

export default StudentResults;
