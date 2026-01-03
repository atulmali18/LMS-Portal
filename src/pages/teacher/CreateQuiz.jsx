import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCourses } from '../../context/CourseContext';
import { useQuizzes } from '../../context/QuizContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';

const CreateQuiz = () => {
    const navigate = useNavigate();
    const { courses } = useCourses();
    const { createQuiz } = useQuizzes();

    // Quiz Metadata
    const [title, setTitle] = useState('');
    const [courseId, setCourseId] = useState('');
    const [duration, setDuration] = useState(15);

    // Questions
    const [questions, setQuestions] = useState([
        { id: 1, text: '', options: ['', '', '', ''], correctOption: 0 }
    ]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const addQuestion = () => {
        setQuestions([
            ...questions,
            { id: Date.now(), text: '', options: ['', '', '', ''], correctOption: 0 }
        ]);
    };

    const updateQuestion = (id, field, value) => {
        setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
    };

    const updateOption = (qId, optionIndex, value) => {
        setQuestions(questions.map(q => {
            if (q.id === qId) {
                const newOptions = [...q.options];
                newOptions[optionIndex] = value;
                return { ...q, options: newOptions };
            }
            return q;
        }));
    };

    const removeQuestion = (id) => {
        if (questions.length > 1) {
            setQuestions(questions.filter(q => q.id !== id));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title || !courseId) return alert("Please fill all quiz details");

        setIsSubmitting(true);
        const result = await createQuiz({
            title,
            courseId,
            duration: parseInt(duration),
            questions,
            createdAt: new Date().toISOString()
        });
        setIsSubmitting(false);

        if (result.success) {
            navigate('/teacher/quizzes');
        } else {
            alert("Failed to create quiz");
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-20">
            <div className="flex items-center space-x-4">
                <Button variant="ghost" onClick={() => navigate('/teacher/quizzes')}>
                    <ArrowLeft className="h-5 w-5 mr-2" /> Back
                </Button>
                <h1 className="text-2xl font-bold text-gray-900">Create New Quiz</h1>
            </div>

            <Card className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-800">Quiz Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Quiz Title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. React Basics Quiz" />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Course</label>
                        <select
                            className="block w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                            value={courseId}
                            onChange={(e) => setCourseId(e.target.value)}
                        >
                            <option value="">Select a Course</option>
                            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                        </select>
                    </div>
                    <Input label="Duration (minutes)" type="number" value={duration} onChange={e => setDuration(e.target.value)} placeholder="15" />
                </div>
            </Card>

            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">Questions ({questions.length})</h2>
                    <Button variant="secondary" onClick={addQuestion}>
                        <Plus className="h-4 w-4 mr-2" /> Add Question
                    </Button>
                </div>

                {questions.map((q, index) => (
                    <Card key={q.id} className="relative group">
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => removeQuestion(q.id)} className="text-gray-400 hover:text-red-500">
                                <Trash2 className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-2">
                                <span className="font-bold text-indigo-600">Q{index + 1}.</span>
                                <div className="flex-1">
                                    <Input
                                        value={q.text}
                                        onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                                        placeholder="Enter question text here..."
                                        className="font-medium"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-8">
                                {q.options.map((option, optIndex) => (
                                    <div key={optIndex} className="flex items-center space-x-3">
                                        <div className="flex flex-col items-center justify-center">
                                            <input
                                                type="radio"
                                                name={`correct-${q.id}`}
                                                checked={q.correctOption === optIndex}
                                                onChange={() => updateQuestion(q.id, 'correctOption', optIndex)}
                                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                                title="Mark as correct answer"
                                            />
                                            <span className="text-[10px] text-gray-500 mt-1 uppercase tracking-wide font-bold">Correct</span>
                                        </div>
                                        <Input
                                            value={option}
                                            onChange={(e) => updateOption(q.id, optIndex, e.target.value)}
                                            placeholder={`Option ${optIndex + 1}`}
                                            className={`text-sm flex-1 ${q.correctOption === optIndex ? 'border-green-500 ring-1 ring-green-500 bg-green-50' : ''}`}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="flex justify-end pt-4">
                <Button size="lg" onClick={handleSubmit} isLoading={isSubmitting}>
                    <Save className="h-5 w-5 mr-2" /> Save Quiz
                </Button>
            </div>
        </div >
    );
};

export default CreateQuiz;
