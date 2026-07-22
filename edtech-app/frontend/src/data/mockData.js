export const studentStats = [
  { id: 1, label: 'Chapters Completed', value: 12, total: 20, color: 'from-blue-500 to-cyan-400', icon: '📚', trend: '+2 this week' },
  { id: 2, label: 'Quiz Score Avg', value: 78, total: 100, color: 'from-purple-500 to-pink-400', icon: '🎯', trend: '+5% improvement' },
  { id: 3, label: 'Study Hours', value: 34, total: 50, color: 'from-orange-400 to-yellow-300', icon: '⏱️', trend: '3h this week' },
  { id: 4, label: 'Rank', value: 5, total: 100, color: 'from-green-400 to-emerald-300', icon: '🏆', trend: 'Top 5%' }
];

export const recentActivity = [
  { id: 1, action: 'Completed Quiz', subject: 'English - The Last Lesson', score: '85%', time: '2 hours ago', color: 'bg-green-100 text-green-700' },
  { id: 2, action: 'Watched Video', subject: 'Science - Photosynthesis', time: '5 hours ago', color: 'bg-blue-100 text-blue-700' },
  { id: 3, action: 'Downloaded Notes', subject: 'Maths - Algebra', time: '1 day ago', color: 'bg-purple-100 text-purple-700' },
  { id: 4, action: 'Completed Quiz', subject: 'Social Science - History', score: '92%', time: '2 days ago', color: 'bg-green-100 text-green-700' },
  { id: 5, action: 'Viewed PYQ', subject: 'English - Grammar', time: '3 days ago', color: 'bg-orange-100 text-orange-700' }
];

export const weeklyProgress = [
  { day: 'Mon', hours: 2, quizzes: 1 },
  { day: 'Tue', hours: 3, quizzes: 2 },
  { day: 'Wed', hours: 1.5, quizzes: 0 },
  { day: 'Thu', hours: 4, quizzes: 3 },
  { day: 'Fri', hours: 2.5, quizzes: 1 },
  { day: 'Sat', hours: 5, quizzes: 2 },
  { day: 'Sun', hours: 3.5, quizzes: 1 }
];

export const adminStats = [
  { id: 1, label: 'Total Students', value: 1248, change: '+12%', color: 'from-blue-500 to-cyan-400', icon: '👥' },
  { id: 2, label: 'Active Today', value: 342, change: '+8%', color: 'from-green-400 to-emerald-300', icon: '🟢' },
  { id: 3, label: 'Avg Quiz Score', value: 74, change: '+3%', color: 'from-purple-500 to-pink-400', icon: '📊' },
  { id: 4, label: 'System Alerts', value: 3, change: '-2', color: 'from-red-400 to-orange-300', icon: '⚠️' }
];

export const mockStudents = [
  { id: 1, name: 'Aarav Sharma', class: '10', subject: 'English', status: 'Active', score: 92, lastActive: '2 min ago', avatar: '🧑‍🎓' },
  { id: 2, name: 'Priya Patel', class: '10', subject: 'Science', status: 'Active', score: 88, lastActive: '5 min ago', avatar: '👩‍🎓' },
  { id: 3, name: 'Rohit Kumar', class: '11', subject: 'Maths', status: 'Inactive', score: 76, lastActive: '3 days ago', avatar: '🧑‍🎓' },
  { id: 4, name: 'Sneha Reddy', class: '12', subject: 'English', status: 'Active', score: 95, lastActive: '1 min ago', avatar: '👩‍🎓' },
  { id: 5, name: 'Aditya Singh', class: '10', subject: 'Social Science', status: 'Active', score: 81, lastActive: '10 min ago', avatar: '🧑‍🎓' },
  { id: 6, name: 'Kavya Nair', class: '11', subject: 'Science', status: 'Inactive', score: 69, lastActive: '1 week ago', avatar: '👩‍🎓' },
  { id: 7, name: 'Arjun Mehta', class: '12', subject: 'Maths', status: 'Active', score: 90, lastActive: '30 min ago', avatar: '🧑‍🎓' },
  { id: 8, name: 'Isha Gupta', class: '10', subject: 'English', status: 'Active', score: 85, lastActive: '15 min ago', avatar: '👩‍🎓' }
];

export const subjectDistribution = [
  { name: 'English', value: 420, fill: '#748ffc' },
  { name: 'Science', value: 380, fill: '#51cf66' },
  { name: 'Maths', value: 290, fill: '#ff922b' },
  { name: 'Social Science', value: 158, fill: '#cc5de8' }
];

export const visualNotes = [
  {
    id: 1,
    image: '/Gemini_Generated_Image_la340dla340dla34.png',
    title: 'Chapter 1: The Last Lesson',
    description: 'A 4-panel comic strip summarizing "The Last Lesson" by Alphonse Daudet, featuring young Franz arriving to a quiet classroom and M. Hamel writing "Vive La France" on the chalkboard.',
    subject: 'English',
    alt: 'A 4-panel comic strip summarizing Chapter 1: The Last Lesson, featuring young Franz arriving to a quiet classroom and M. Hamel writing Vive La France on the chalkboard.'
  }
];
