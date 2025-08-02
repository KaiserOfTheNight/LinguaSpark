import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

function Home() {
    const navigate = useNavigate();
    const [hoveredMood, setHoveredMood] = useState(null);

    const handleMoodClick = (mood) => {
        navigate(`/movies/${mood}`);
    };

    const moods = [
        { mood: 'cheerful', emoji: '😊', label: 'Happy', bg: 'bg-amber-100', text: 'text-amber-800' },
        { mood: 'reflective', emoji: '😌', label: 'Calm', bg: 'bg-blue-100', text: 'text-blue-800' },
        { mood: 'gloomy', emoji: '😔', label: 'Sad', bg: 'bg-indigo-100', text: 'text-indigo-800' },
        { mood: 'humorous', emoji: '😂', label: 'Funny', bg: 'bg-purple-100', text: 'text-purple-800' },
        { mood: 'melancholy', emoji: '😢', label: 'Blue', bg: 'bg-sky-100', text: 'text-sky-800' },
        { mood: 'idyllic', emoji: '😇', label: 'Peaceful', bg: 'bg-emerald-100', text: 'text-emerald-800' },
        { mood: 'chill', emoji: '😌', label: 'Relaxed', bg: 'bg-cyan-100', text: 'text-cyan-800' },
        { mood: 'romantic', emoji: '😍', label: 'Love', bg: 'bg-rose-100', text: 'text-rose-800' },
        { mood: 'weird', emoji: '😜', label: 'Quirky', bg: 'bg-lime-100', text: 'text-lime-800' },
        { mood: 'horny', emoji: '😏', label: 'Spicy', bg: 'bg-orange-100', text: 'text-orange-800' },
        { mood: 'sleepy', emoji: '😴', label: 'Tired', bg: 'bg-violet-100', text: 'text-violet-800' },
        { mood: 'angry', emoji: '😡', label: 'Mad', bg: 'bg-red-100', text: 'text-red-800' },
        { mood: 'fearful', emoji: '😱', label: 'Scared', bg: 'bg-gray-100', text: 'text-gray-800' },
        { mood: 'lonely', emoji: '😞', label: 'Alone', bg: 'bg-sky-100', text: 'text-sky-800' },
        { mood: 'tense', emoji: '😬', label: 'Stressed', bg: 'bg-amber-100', text: 'text-amber-800' },
        { mood: 'thoughtful', emoji: '🤔', label: 'Thinking', bg: 'bg-indigo-100', text: 'text-indigo-800' },
        { mood: 'thrillseeking', emoji: '😎', label: 'Excited', bg: 'bg-cyan-100', text: 'text-cyan-800' },
        { mood: 'playful', emoji: '😜', label: 'Fun', bg: 'bg-green-100', text: 'text-green-800' },
    ];
    
    return (
        <div className="min-h-screen bg-white px-4 py-8">
            {/* Header */}
            <motion.div 
                className="text-center mb-12"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                    How are you feeling?
                </h1>
                <p className="text-gray-600">
                    Select your mood to discover matching movies
                </p>
            </motion.div>
            
            {/* Mood Grid */}
            <div className="max-w-4xl mx-auto mb-12">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {moods.map(({ mood, emoji, label, bg, text }) => (
                        <motion.div
                            key={mood}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                        >
                            <button
                                className={`w-full h-full rounded-xl p-4 ${bg} hover:shadow-md transition-all duration-200 border border-white`}
                                onClick={() => handleMoodClick(mood)}
                                onMouseEnter={() => setHoveredMood(mood)}
                                onMouseLeave={() => setHoveredMood(null)}
                            >
                                <div className="flex flex-col items-center justify-center">
                                    <motion.div 
                                        className={`text-3xl mb-2 ${text}`}
                                        animate={{
                                            scale: hoveredMood === mood ? [1, 1.2, 1] : 1,
                                        }}
                                        transition={{ duration: 0.4 }}
                                    >
                                        {emoji}
                                    </motion.div>
                                    <div className={`font-medium text-sm ${text}`}>{label}</div>
                                </div>
                            </button>
                        </motion.div>
                    ))}
                </div>
            </div>
            
            {/* Footer */}
            <motion.div 
                className="text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                <p className="text-gray-500 text-sm">
                    Made by <span className="font-medium text-gray-700">KaiserOfTheNight</span>
                </p>
            </motion.div>
        </div>
    );
}

export default Home;