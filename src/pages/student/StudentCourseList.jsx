import React, { useState } from 'react';
import { useCourses } from '../../context/CourseContext';
import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import Input from '../../components/common/Input';
import { Search, Users, Clock } from 'lucide-react';

const StudentCourseList = () => {
    const { courses, loading } = useCourses();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const categories = ['All', ...new Set(courses.map(c => c.category).filter(Boolean))];

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            course.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
        return matchesSearch && matchesCategory && course.published; // Only show published
    });

    if (loading) return <div className="flex justify-center p-10"><Loader size="lg" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Browse Courses</h1>
                    <p className="text-sm text-gray-500">Find the perfect course to upgrade your skills</p>
                </div>
                <div className="w-full md:w-auto flex flex-col sm:flex-row gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search courses..."
                            className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm w-full sm:w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map(course => (
                    <Card key={course.id} padding="p-0" className="flex flex-col h-full hover:shadow-lg transition-shadow">
                        <img
                            src={course.thumbnail || 'https://via.placeholder.com/400x200'}
                            alt={course.title}
                            className="w-full h-48 object-cover rounded-t-xl"
                        />
                        <div className="p-5 flex-1 flex flex-col">
                            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded w-fit mb-2">{course.category}</span>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>
                            <p className="text-sm text-gray-600 line-clamp-2 mb-4">{course.description}</p>

                            <div className="mt-auto pt-4 border-t border-gray-100">
                                <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                                    <div className="flex items-center"><Users className="h-4 w-4 mr-1" /> {course.studentsEnrolled || 0}</div>
                                    <div className="flex items-center"><Clock className="h-4 w-4 mr-1" /> {course.duration}</div>
                                </div>
                                <Link to={`/student/course/${course.id}`} className="block">
                                    <Button variant="secondary" className="w-full">View Details</Button>
                                </Link>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {filteredCourses.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                    No courses found matching your criteria.
                </div>
            )}
        </div>
    );
};

export default StudentCourseList;
