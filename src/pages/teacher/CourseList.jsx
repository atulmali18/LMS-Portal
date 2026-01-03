import React from 'react';
import { Link } from 'react-router-dom';
import { useCourses } from '../../context/CourseContext';
import { Plus, Edit, Trash2, BookOpen, Clock, Users } from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';

const CourseList = () => {
    const { courses, loading, deleteCourse } = useCourses();

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this course?')) {
            await deleteCourse(id);
        }
    };

    if (loading) {
        return <div className="flex h-64 items-center justify-center"><Loader size="lg" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage your courses, modules, and lessons</p>
                </div>
                <Link to="/teacher/create-course">
                    <Button>
                        <Plus className="h-5 w-5 mr-2" />
                        Create New Course
                    </Button>
                </Link>
            </div>

            {courses.length === 0 ? (
                <Card className="flex flex-col items-center justify-center h-64 text-center">
                    <div className="p-3 bg-indigo-50 rounded-full mb-4">
                        <BookOpen className="h-8 w-8 text-indigo-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No courses yet</h3>
                    <p className="mt-1 text-gray-500 max-w-sm mb-6">Get started by creating your first course to share your knowledge.</p>
                    <Link to="/teacher/create-course">
                        <Button variant="secondary">Create Course</Button>
                    </Link>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((course) => (
                        <Card key={course.id} padding="p-0" className="overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow">
                            <div className="h-48 w-full bg-gray-200 relative">
                                <img
                                    src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'}
                                    alt={course.title}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-2 right-2 flex space-x-2">
                                    <span className={`px-2 py-1 rounded-md text-xs font-medium ${course.published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {course.published ? 'Published' : 'Draft'}
                                    </span>
                                </div>
                            </div>
                            <div className="p-5 flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">{course.category || 'General'}</span>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{course.title}</h3>
                                <p className="text-sm text-gray-600 line-clamp-2 mb-4 flex-1">{course.description}</p>

                                <div className="flex items-center text-sm text-gray-500 space-x-4 mb-4">
                                    <div className="flex items-center">
                                        <Users className="h-4 w-4 mr-1" />
                                        <span>{course.studentsEnrolled || 0} Students</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Clock className="h-4 w-4 mr-1" />
                                        <span>{course.duration || '0h'}</span>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-2">
                                    <Link to={`/teacher/course/${course.id}/content`}>
                                        <Button variant="secondary" size="sm">
                                            <BookOpen className="h-4 w-4 mr-1" /> Content
                                        </Button>
                                    </Link>
                                    <Link to={`/teacher/edit-course/${course.id}`}>
                                        <Button variant="ghost" size="sm">
                                            <Edit className="h-4 w-4 mr-1" /> Edit
                                        </Button>
                                    </Link>
                                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(course.id)}>
                                        <Trash2 className="h-4 w-4 mr-1" /> Delete
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CourseList;
