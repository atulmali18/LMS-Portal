import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard,
    BookOpen,
    Users,
    FileText,
    GraduationCap,
    Settings,
    LogOut,
    Megaphone,
    CheckSquare
} from 'lucide-react';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const isTeacher = user?.role === 'teacher';

    const teacherLinks = [
        { name: 'Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard },
        { name: 'Courses', path: '/teacher/courses', icon: BookOpen },
        { name: 'Students', path: '/teacher/students', icon: Users },
        { name: 'Announcements', path: '/teacher/announcements', icon: FileText },
        { name: 'Quizzes', path: '/teacher/quizzes', icon: GraduationCap },
    ];

    const studentLinks = [
        { name: 'My Learning', path: '/student/dashboard', icon: LayoutDashboard },
        { name: 'Browse Courses', path: '/student/courses', icon: BookOpen },
        { name: 'Quizzes', path: '/student/quizzes', icon: CheckSquare },
        { name: 'Announcements', path: '/student/announcements', icon: Megaphone },
        { name: 'My Results', path: '/student/results', icon: GraduationCap },
    ];

    const links = isTeacher ? teacherLinks : studentLinks;

    return (
        <div className="hidden md:flex flex-col w-64 bg-gray-900 border-r border-gray-800 h-screen fixed left-0 top-0">
            <div className="flex items-center justify-center h-16 border-b border-gray-800 bg-gray-900">
                <span className="text-xl font-bold text-white tracking-wider">LMS<span className="text-indigo-500">.</span></span>
            </div>

            <div className="flex flex-col flex-1 overflow-y-auto py-4">
                <nav className="flex-1 px-2 space-y-1">
                    {links.map((link) => {
                        const Icon = link.icon;
                        return (
                            <NavLink
                                key={link.name}
                                to={link.path}
                                className={({ isActive }) =>
                                    `group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${isActive
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                    }`
                                }
                            >
                                <Icon
                                    className="mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200"
                                    aria-hidden="true"
                                />
                                {link.name}
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            <div className="p-4 border-t border-gray-800">
                <button
                    onClick={logout}
                    className="flex items-center w-full px-4 py-2 text-sm font-medium text-red-400 rounded-lg hover:bg-red-500/10 hover:text-red-300 transition-colors"
                >
                    <LogOut className="mr-3 h-5 w-5" />
                    Sign Out
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
