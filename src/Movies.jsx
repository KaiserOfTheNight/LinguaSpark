import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { useEffect, useState } from 'react';
import icon from "./assets/icon.png";
import { motion } from 'framer-motion';

function Movies() {
    const { mood } = useParams();
    const [movies, setMovies] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [trailerKey, setTrailerKey] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showFullOverview, setShowFullOverview] = useState(false);
    const apiKey = import.meta.env.VITE_TMDB_API_KEY;

    // Enhanced mood to genre mapping with better matching
    const moodToGenres = {
        cheerful: [35, 10749, 10402],    // Comedy, Romance, Music
        gloomy: [18, 9648, 80],          // Drama, Mystery, Crime
        humorous: [35, 10751],            // Comedy, Family
        romantic: [10749, 18, 10402],     // Romance, Drama, Music
        lonely: [18, 10751, 10770],       // Drama, Family, TV Movie
        fearful: [27, 53, 9648],          // Horror, Thriller, Mystery
        angry: [28, 53, 80],              // Action, Thriller, Crime
        sleepy: [16, 10402, 18],          // Animation, Music, Drama
        thrillseeking: [28, 12, 10752],    // Action, Adventure, War
        reflective: [18, 10402, 9648],     // Drama, Music, Mystery
        melancholic: [18, 9648, 10751],    // Drama, Mystery, Family
        chill: [35, 10402, 10751],         // Comedy, Music, Family
        weird: [14, 35, 878],             // Fantasy, Comedy, Sci-Fi
        horny: [10749, 53, 18],            // Romance, Thriller, Drama
        tense: [53, 9648, 80],             // Thriller, Mystery, Crime
        thoughtful: [18, 9648, 10402],     // Drama, Mystery, Music
        playful: [35, 10751, 16]           // Comedy, Family, Animation
    };

    // Weighted scoring for better mood matching
    const getMoodScore = (movie, genres) => {
        let score = 0;
        
        // Higher score for better matching genres
        movie.genre_ids.forEach(genreId => {
            if (genres.includes(genreId)) {
                score += 10;
            }
        });
        
        // Bonus for popularity and vote average
        score += movie.popularity / 100;
        score += movie.vote_average * 2;
        
        // Bonus for movies with trailers
        return score;
    };

    useEffect(() => {
        const genres = moodToGenres[mood.toLowerCase()];
        if (genres) {
            const genreIds = genres.join(',');
            const url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&with_genres=${genreIds}&sort_by=popularity.desc&vote_count.gte=100`;
            
            axios.get(url)
                .then((response) => {
                    const results = response.data.results || [];
                    
                    // Enhance results with mood scores
                    const scoredMovies = results.map(movie => ({
                        ...movie,
                        moodScore: getMoodScore(movie, genres)
                    }));
                    
                    // Sort by mood score then popularity
                    const sortedMovies = scoredMovies.sort((a, b) => 
                        b.moodScore - a.moodScore || b.popularity - a.popularity
                    );
                    
                    setMovies(sortedMovies);
                    setCurrentIndex(0);
                    setError(null);
                })
                .catch((error) => {
                    console.error("Error fetching data: ", error);
                    setError("Failed to fetch movies. Please try again later.");
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
            setError("Invalid mood specified.");
        }
    }, [mood, apiKey]);

    // Rest of your component remains the same...
    useEffect(() => {
        if (movies.length > 0) {
            const fetchTrailer = async () => {
                const movieId = movies[currentIndex].id;
                const trailerUrl = `https://api.themoviedb.org/3/movie/${movieId}/videos?api_key=${apiKey}`;
                try {
                    const response = await axios.get(trailerUrl);
                    const trailers = response.data.results;
                    // Prefer official trailers or teasers first
                    const trailer = trailers.find(t => 
                        t.type === "Trailer" && 
                        (t.official || t.name.includes("Official"))
                    ) || trailers[0];
                    setTrailerKey(trailer?.key || null);
                } catch (error) {
                    console.error("Error fetching trailer: ", error);
                    setTrailerKey(null);
                }
            };
            fetchTrailer();
            setShowFullOverview(false);
        }
    }, [movies, currentIndex, apiKey]);

    const handleNext = () => {
        const nextIndex = (currentIndex + 1) % movies.length;
        setCurrentIndex(nextIndex);
    };

    const handlePrevious = () => {
        const prevIndex = (currentIndex - 1 + movies.length) % movies.length;
        setCurrentIndex(prevIndex);
    };

    const toggleOverview = () => {
        setShowFullOverview(!showFullOverview);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4">
            {/* Header */}
            <motion.div 
                className="w-full max-w-4xl bg-white rounded-xl shadow-sm p-4 mt-4 mb-6 flex items-center"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <Link to="/" className="flex-shrink-0">
                    <img src={icon} alt="icon" className="w-10 h-10" />
                </Link>
                <div className="flex-grow text-center">
                    <h1 className="text-xl font-semibold text-gray-800">
                        Feeling {mood.charAt(0).toUpperCase() + mood.slice(1)}
                    </h1>
                </div>
            </motion.div>

            {/* Main Content */}
            <div className="w-full max-w-4xl">
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-pulse flex flex-col items-center">
                            <div className="h-8 w-8 bg-gray-300 rounded-full mb-2"></div>
                            <p className="text-gray-600">Loading perfect movies for you...</p>
                        </div>
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                        {error}
                    </div>
                ) : movies.length > 0 ? (
                    <motion.div 
                        className="bg-white rounded-xl overflow-hidden shadow-md"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        {/* Trailer */}
                        <div className="w-full px-4 pt-4">
                            {trailerKey ? (
                                <div className="relative aspect-w-16 aspect-h-9 rounded-lg overflow-hidden">
                                    <iframe
                                        className="w-full h-64 sm:h-72 md:h-80"
                                        src={`https://www.youtube.com/embed/${trailerKey}?autoplay=0&mute=1`}
                                        title={movies[currentIndex].title}
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    ></iframe>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center bg-gray-100 h-64 sm:h-72 md:h-80 rounded-lg">
                                    <div className="text-center p-4">
                                        <p className="text-gray-500 mb-2">No trailer available</p>
                                        <img 
                                            src={`https://image.tmdb.org/t/p/w500${movies[currentIndex].poster_path}`} 
                                            alt={movies[currentIndex].title}
                                            className="max-h-64 mx-auto rounded"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Movie Info */}
                        <div className="p-5">
                            <div className="flex justify-between items-start mb-2">
                                <h2 className="text-xl font-bold text-gray-800">
                                    {movies[currentIndex].title}
                                </h2>
                                <div className="flex items-center">
                                    <span className="text-yellow-500 mr-2">★</span>
                                    <span className="text-gray-700 font-medium">
                                        {movies[currentIndex].vote_average?.toFixed(1)}
                                    </span>
                                    <span className="text-gray-500 text-sm ml-3">
                                        {movies[currentIndex].release_date?.substring(0, 4)}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="text-gray-600 mb-4">
                                {showFullOverview ? (
                                    <>
                                        <p className="mb-2">{movies[currentIndex].overview || "No overview available."}</p>
                                        <button 
                                            onClick={toggleOverview}
                                            className="text-blue-500 hover:text-blue-600 text-sm font-medium"
                                        >
                                            Show less
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <p className="line-clamp-2 mb-1">
                                            {movies[currentIndex].overview || "No overview available."}
                                        </p>
                                        {movies[currentIndex].overview && (
                                            <button 
                                                onClick={toggleOverview}
                                                className="text-blue-500 hover:text-blue-600 text-sm font-medium"
                                            >
                                                Read more
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Navigation Buttons */}
                            <div className="flex justify-between mt-4">
                                <motion.button
                                    onClick={handlePrevious}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="px-5 py-2.5 rounded-lg font-medium bg-gray-800 hover:bg-gray-700 text-white transition-colors shadow-sm"
                                >
                                    ← Previous
                                </motion.button>
                                <motion.button
                                    onClick={handleNext}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="px-5 py-2.5 rounded-lg font-medium bg-gray-800 hover:bg-gray-700 text-white transition-colors shadow-sm"
                                >
                                    Next →
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="bg-white rounded-lg p-6 text-center shadow-sm">
                        <p className="text-gray-600">No movies found for this mood.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Movies;