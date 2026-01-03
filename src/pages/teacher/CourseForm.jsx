import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCourses } from '../../context/CourseContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { ArrowLeft, Save } from 'lucide-react';

const CourseForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addCourse, updateCourse, courses } = useCourses();
    const isEditing = !!id;

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        thumbnail: '',
        duration: '',
        published: false,
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEditing) {
            const course = courses.find(c => c.id === id);
            if (course) {
                setFormData(course);
            }
        }
    }, [id, courses, isEditing]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        let result;
        if (isEditing) {
            result = await updateCourse(id, formData);
        } else {
            result = await addCourse(formData);
        }

        setLoading(false);

        if (result.success) {
            navigate('/teacher/courses');
        } else {
            alert(result.message);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center space-x-4">
                <Button variant="ghost" onClick={() => navigate('/teacher/courses')}>
                    <ArrowLeft className="h-5 w-5 mr-2" /> Back
                </Button>
                <h1 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit Course' : 'Create New Course'}</h1>
            </div>

            <Card>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Input
                        label="Course Title"
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        placeholder="e.g. Advanced React Patterns"
                    />

                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            rows={4}
                            value={formData.description}
                            onChange={handleChange}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            placeholder="What will students learn?"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                            label="Category"
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            placeholder="e.g. Web Development"
                        />
                        <Input
                            label="Duration (Approx)"
                            id="duration"
                            name="duration"
                            value={formData.duration}
                            onChange={handleChange}
                            placeholder="e.g. 10h 30m"
                        />
                    </div>

                    <Input
                        label="Thumbnail URL"
                        id="thumbnail"
                        name="thumbnail"
                        value={formData.thumbnail}
                        onChange={handleChange}
                        placeholder="https://..."
                    />

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center">
                            <input
                                id="published"
                                name="published"
                                type="checkbox"
                                checked={formData.published}
                                onChange={handleChange}
                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                            />
                            <label htmlFor="published" className="ml-2 block text-sm text-gray-900">
                                Publish Course Immediately
                            </label>
                        </div>

                        <div className="flex space-x-3">
                            <Button variant="secondary" onClick={() => navigate('/teacher/courses')}>Cancel</Button>
                            <Button type="submit" isLoading={loading}>
                                <Save className="h-4 w-4 mr-2" />
                                {isEditing ? 'Update Course' : 'Create Course'}
                            </Button>
                        </div>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default CourseForm;
