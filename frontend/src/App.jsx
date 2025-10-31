import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, User, LogIn, Calendar, Star, Sun, Plus, Hotel, Globe } from 'lucide-react';
import axios from 'axios';
axios.defaults.baseURL = 'http://localhost:5000';
axios.defaults.headers.post['Content-Type'] = 'application/json';

// Authentication 
const useAuth = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const userInfo = localStorage.getItem('userInfo');
            if (userInfo) {
                setUser(JSON.parse(userInfo));
            }
        } catch (e) {
            console.error("Error parsing user info from storage:", e);
        } finally {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await axios.post('/api/users/login', { email, password });
            localStorage.setItem('userInfo', JSON.stringify(data));
            setUser(data);
            return data;
        } catch (err) {
            const msg = err.response?.data?.message || err.message || 'Login failed';
            throw new Error(msg);
        }
    };

    const register = async (name, email, password, role) => {
        try {
            console.log('📤 Sending registration data:', { name, email, role }); // Debug log
            const { data } = await axios.post('/api/users/register', {
                name,
                email,
                password,
                role
            });

            localStorage.setItem('userInfo', JSON.stringify(data));
            setUser(data);
            return data;
        } catch (err) {
            const msg = err.response?.data?.message || err.message || 'Signup failed';
            throw new Error(msg);
        }
    };

    const logout = () => {
        localStorage.removeItem('userInfo');
        setUser(null);
    };

    return { user, login, register, logout, loading };
};

// Nav bar
const Header = () => {
    const { user, logout, loading } = useAuth();
    return (
        <header className="navbar">
            { }
            <div className="flex items-center justify-between max-w-7xl mx-auto w-full px-6">
                <div className="flex-shrink-0">
                    <Link
                        to="/"
                        className="text-2xl font-black flex items-center text-white hover:text-indigo-300 transition tracking-wider"
                    >
                        <Sun className="mr-2 text-yellow-400" size={28} fill="#facc15" />
                        LuxStay
                    </Link>
                </div>

                <nav className="flex items-center space-x-6 ml-auto">
                    <Link
                        to="/"
                        className="flex items-center text-white/90 hover:text-white font-medium transition duration-150 whitespace-nowrap"
                    >
                        <Hotel className="mr-2" size={18} /> Search Destinations
                    </Link>

                    {!loading && user ? (
                        <button
                            onClick={logout}
                            className="flex items-center bg-red-600 px-3 py-1 rounded-full text-sm font-semibold hover:bg-red-700 transition shadow-lg whitespace-nowrap"
                        >
                            <LogIn className="mr-1" size={16} />
                            Logout
                        </button>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="flex items-center text-white/90 hover:text-indigo-300 transition duration-150 text-sm md:text-base whitespace-nowrap"
                            >
                                <LogIn className="mr-1" size={18} /> Login
                            </Link>
                            <Link
                                to="/register"
                                className="flex items-center bg-indigo-600 px-3 py-1 rounded-full text-sm font-semibold hover:bg-indigo-700 transition shadow-lg whitespace-nowrap"
                            >
                                <User className="mr-1" size={16} /> Sign Up
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};


// Hotel Card Component
const HotelCard = ({ hotel }) => {
    // Normalize amenities (ensure it's an array)
    const amenitiesArray = Array.isArray(hotel.amenities)
        ? hotel.amenities
        : hotel.amenities?.split(',').map(a => a.trim()) || [];

    return (
        <div className="bg-white rounded-xl shadow-xl overflow-hidden transform transition duration-300 hover:scale-[1.02] hover:shadow-2xl border border-gray-100">
            <div className="relative h-24 md:h-40 bg-gray-200 rounded-t-xl overflow-hidden">
                <img
                    src={hotel.imageUrl}
                    alt={hotel.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/800x600/cccccc/333333?text=Image+Unavailable';
                    }}
                />
                <div className="absolute top-0 right-0 bg-indigo-600 text-white text-xs font-bold p-2 rounded-bl-lg shadow-md">
                    ₹{hotel.price} / night
                </div>
            </div>

            <div className="p-5">
                <h3 className="text-xl font-bold text-gray-800 truncate mb-1">{hotel.name}</h3>
                <p className="text-sm text-gray-500 flex items-center mb-3">
                    <MapPin size={14} className="mr-1 text-indigo-400" /> {hotel.location}
                </p>

                <div className="flex items-center mb-4">
                    {[...Array(5)].map((_, i) => (
                        <Star
                            key={i}
                            size={16}
                            fill={i < hotel.rating ? 'currentColor' : 'none'}
                            className={`mr-1 ${i < hotel.rating ? 'text-yellow-500' : 'text-gray-300'}`}
                            strokeWidth={i < hotel.rating ? 0 : 2}
                        />
                    ))}
                    <span className="text-sm text-gray-600 ml-2 font-semibold">
                        {hotel.rating} Stars
                    </span>
                </div>

                <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-700 mb-1">
                        <strong>Top Amenities:</strong>{' '}
                        {amenitiesArray.join(', ')}
                    </p>
                </div>

                <Link
                    to={`/hotel/${hotel.id}`}
                    className="block text-center bg-indigo-600 text-white font-semibold py-2 rounded-full mt-3 hover:bg-indigo-700 transition duration-200 shadow-md"
                >
                    View Details
                </Link>
            </div>
        </div>
    );
};

// Search 
const HotelSearch = ({ hotelsFromServer }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [initialSearchAttempted, setInitialSearchAttempted] = useState(false);


    useEffect(() => {
        setResults(hotelsFromServer || []);
    }, [hotelsFromServer]);

    const handleSearch = useCallback(() => {
        setLoading(true);
        setInitialSearchAttempted(true);

        setTimeout(() => {
            const filteredResults = (hotelsFromServer || []).filter(hotel =>
                hotel.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                hotel.name.toLowerCase().includes(searchQuery.toLowerCase())
            );

            setResults(filteredResults);
            setLoading(false);
        }, 400);
    }, [searchQuery, hotelsFromServer]);


    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();

        const storedUser = localStorage.getItem("userInfo");
        if (!storedUser) {
            alert("Please sign up or login to search hotels.");
            navigate("/signup");
            return;
        }


        handleSearch();
    };


    return (
        <>
            <div className="hero-section bg-cover bg-center h-[70vh] flex items-end justify-center text-white text-center relative" style={{ backgroundImage: `url('https://placehold.co/1920x800/2c3e50/ffffff?text=Luxury+Hotel+Interior')` }}>
                <div className="hero-overlay"></div>
                <div className="hero-content pb-3 px-8">
                    <h1 className="text-5xl font-extrabold tracking-tight drop-shadow-lg mb-4">Find Your Next Luxury Stay</h1>
                    <p className="text-xl font-light drop-shadow-md mb-8">Discover exclusive hotels and resorts in Kerala.</p>

                    <form onSubmit={handleSubmit} className="search-form flex flex-col md:flex-row items-center justify-center space-y-3 md:space-y-0 md:space-x-4">
                        <div className="flex flex-col w-full md:w-1/3">
                            <label htmlFor="location" className="text-sm font-semibold text-gray-200 mb-1 self-start">Location</label>
                            <div className="flex items-center bg-white rounded-md shadow-inner text-gray-800">
                                <MapPin size={20} className="ml-3 text-indigo-600" />
                                <input
                                    id="location"
                                    type="text"
                                    placeholder="e.g., London, Tokyo, Aspen"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="p-3 w-full bg-transparent focus:outline-none placeholder-gray-500"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col w-full md:w-1/4">
                            <label htmlFor="checkin" className="text-sm font-semibold text-gray-200 mb-1 self-start">Check In</label>
                            <div className="flex items-center bg-white rounded-md shadow-inner text-gray-800">
                                <Calendar size={20} className="ml-3 text-indigo-600" />
                                <input
                                    id="checkin"
                                    type="date"
                                    value={checkIn}
                                    onChange={(e) => setCheckIn(e.target.value)}
                                    className="p-3 w-full bg-transparent focus:outline-none placeholder-gray-500"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col w-full md:w-1/4">
                            <label htmlFor="checkout" className="text-sm font-semibold text-gray-200 mb-1 self-start">Check Out</label>
                            <div className="flex items-center bg-white rounded-md shadow-inner text-gray-800">
                                <Calendar size={20} className="ml-3 text-indigo-600" />
                                <input
                                    id="checkout"
                                    type="date"
                                    value={checkOut}
                                    onChange={(e) => setCheckOut(e.target.value)}
                                    className="p-3 w-full bg-transparent focus:outline-none placeholder-gray-500"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-full transition duration-300 shadow-xl flex items-center justify-center mt-auto"
                            disabled={loading}
                        >
                            {loading ? 'Searching...' : (<><Search size={20} className="mr-2" /> Search</>)}
                        </button>
                    </form>
                </div>
            </div>

            {initialSearchAttempted && (
                <div className="container mx-auto p-4 md:p-8 mt-12">
                    <h3 className="text-2xl font-bold text-gray-800 mb-8 border-b pb-2">
                        {loading ? 'Searching for Exclusive Hotels...' : results.length > 0 ? `Showing ${results.length} Exclusive Hotels` : 'No hotels found for this query.'}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {results.map(hotel => (<HotelCard key={hotel.id} hotel={hotel} />))}
                    </div>
                </div>
            )}
        </>
    );
};

// Hotel Details 
const HotelDetailsPage = ({ hotels, user }) => {
    const { id } = useParams();
    const hotel = hotels?.find(h => (h._id ? h._id : h.id) === id);

    if (!hotel) {
        return <div className="text-center p-12 text-2xl font-bold text-gray-700 bg-gray-100 min-h-[80vh]">Hotel Not Found</div>;
    }

    return (
        <div className="container mx-auto p-4 md:p-12">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
                <div className="relative h-[50vh] bg-gray-200">
                    <img
                        src={hotel.imageUrl}
                        alt={hotel.name}
                        className="w-full h-full object-cover"
                    />
                </div>

                <div className="p-8 md:p-12">
                    <div className="flex justify-between items-start border-b pb-4 mb-6">
                        <div>
                            <h1 className="text-4xl font-extrabold text-gray-900 mb-1">{hotel.name}</h1>
                            <p className="text-lg text-indigo-600 flex items-center">
                                <MapPin size={18} className="mr-2" /> {hotel.location}
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-4xl font-bold text-green-600">Rs.{hotel.price}</div>
                            <p className="text-sm text-gray-500">per night</p>
                        </div>
                    </div>

                    <p className="text-gray-700 leading-relaxed mb-8">{hotel.description}</p>

                    <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Amenities</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                        {(Array.isArray(hotel.amenities)
                            ? hotel.amenities
                            : hotel.amenities?.split(',')
                        ).map((amenity) => (
                            <div key={amenity.trim()} className="flex items-center text-gray-700 bg-gray-50 p-3 rounded-lg shadow-sm">
                                <Globe size={18} className="mr-3 text-indigo-500" />
                                <span className="font-medium">{amenity.trim()}</span>
                            </div>
                        ))}

                    </div>

                    <div className="mt-8 text-center">
                        {user ? (
                            <Link to={`/book/${hotel._id ? hotel._id : hotel.id}`} className="w-full md:w-1/2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-full transition duration-300 shadow-2xl text-xl inline-block">
                                Book Now
                            </Link>
                        ) : (
                            <Link to="/login" className="w-full md:w-1/2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-full transition duration-300 shadow-2xl text-xl inline-block">
                                Login to Book
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Login/Register
const LoginPage = ({ auth }) => {
    const { login } = auth;
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            console.log("Sending login request to backend...");
            const response = await axios.post("/api/users/login", { email, password });

            console.log("Full backend response:", response);
            console.log("Extracted data:", response.data);

            const data = response?.data;

            if (!data || !data.token) {
                console.error("Invalid response structure:", data);
                alert("Login failed: Invalid response from server");
                return;
            }

            localStorage.setItem("userInfo", JSON.stringify(data));
            console.log("User saved to localStorage:", data);

            alert("Login successful!");

            if (data.role === "admin") {
                window.location.href = "/dashboard";
            } else {
                window.location.href = "/";
            }
        } catch (err) {
            console.error("Login error:", err);
            alert(err.response?.data?.message || "Login failed");
        }
    };


    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-100">
                <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">  Welcome Back, </h2>

                <form onSubmit={handleLogin} className="auth-form">
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="email">Email</label>
                        <input id="email" type="email" placeholder="user@lux.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>

                    <div className="mb-6">
                        <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="password">Password</label>
                        <input id="password" type="password" placeholder="********" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>

                    <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-full transition duration-300 shadow-lg flex items-center justify-center">
                        <LogIn size={20} className="mr-2" /> Login
                    </button>
                </form>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Don't have an account? <Link to="/register" className="text-indigo-600 hover:text-indigo-800 font-semibold">Sign Up</Link>
                </p>
            </div>
        </div>
    );
};

const RegisterPage = ({ auth }) => {
    const { register } = auth;
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('user');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await register(name, email, password, role);
            alert('Registration successful!');
            navigate('/');
        } catch (err) {
            alert(err.message || 'Registration failed');
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-100">
                <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Create Account</h2>

                <form onSubmit={handleRegister} className="auth-form">
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="name">Name</label>
                        <input id="name" type="text" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} required />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="email">Email</label>
                        <input id="email" type="email" placeholder="yourname@lux.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>

                    <div className="mb-6">
                        <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="password">Password</label>
                        <input id="password" type="password" placeholder="********" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>

                    <div>
                        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Role</label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '10px',
                                borderRadius: '5px',
                                border: '1px solid #ccc',
                            }}
                        >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-full transition duration-300 shadow-lg flex items-center justify-center">
                        <User size={20} className="mr-2" /> Register
                    </button>
                </form>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Already have an account? <Link to="/login" className="text-indigo-600 hover:text-indigo-800 font-semibold">Login</Link>
                </p>
            </div>
        </div>
    );
};

// Admin Add Hotel
const AdminAddHotel = ({ user, refreshHotels }) => {
    const [hotelData, setHotelData] = useState({
        name: '',
        location: '',
        price: '',
        rating: 5,
        amenities: '',
        imageUrl: ''
    });

    const isAdmin = user?.role === 'admin';

    const handleChange = (e) => {
        const { name, value } = e.target;
        setHotelData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                name: hotelData.name,
                location: hotelData.location,
                price: Number(hotelData.price),
                rating: Number(hotelData.rating),
                imageUrl: hotelData.imageUrl,
                amenities: hotelData.amenities.split(',').map(item => item.trim()),
                description: hotelData.description
            };
            console.log("📤 Sending hotel data:", payload);
            const { data } = await axios.post('/api/hotels/add', payload, {
                withCredentials: true,
            });


            alert('Hotel added successfully!');
            refreshHotels();
        } catch (err) {
            console.error(err.response?.data || err.message);
            alert('Error adding hotel');
        }
    };



    return (
        <div className="min-h-[80vh] flex justify-center bg-gray-50 py-12 px-6">
            {isAdmin ? (
                <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl border border-gray-200 p-12">
                    <h2 className="text-3xl font-bold text-gray-800 mb-12 text-center tracking-wide">
                        Admin: Add New Hotel
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-10">
                        { }
                        <div>
                            <h3 className="text-lg font-semibold text-gray-700 mb-6">Hotel Information:</h3>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Hotel Name:            </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={hotelData.name}
                                        onChange={handleChange}
                                        placeholder="Eg. Savera Resort"
                                        className="w-full p-3 bg-blue-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                        required
                                    />
                                </div>
                                <br></br>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Location:               </label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={hotelData.location}
                                        onChange={handleChange}
                                        placeholder="City or Area"
                                        className="w-full p-3 bg-blue-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                        required
                                    />
                                </div>
                                <br></br>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Amenities (Comma Separated):      </label>
                                    <input
                                        type="text"
                                        name="amenities"
                                        value={hotelData.amenities}
                                        onChange={handleChange}
                                        placeholder="Spa, Pool, Bar, Wifi"
                                        className="w-full p-3 bg-blue-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                        required
                                    />
                                </div>
                                <br></br>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Rating (1–5):       </label>
                                    <input
                                        type="number"
                                        name="rating"
                                        value={hotelData.rating}
                                        onChange={handleChange}
                                        placeholder="5"
                                        min="1"
                                        max="5"
                                        className="w-full p-3 bg-blue-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                        required
                                    />
                                </div>
                            </div>
                        </div>


                        <div>
                            <h3 className="text-lg font-semibold text-gray-700 mb-6">Pricing:</h3>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Image URL:         </label>
                                    <input
                                        type="url"
                                        name="imageUrl"
                                        value={hotelData.imageUrl}
                                        onChange={handleChange}
                                        placeholder="https://example.com/hotel.jpg"
                                        className="w-full p-3 bg-blue-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                        required
                                    />
                                </div>
                                <br></br>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Price (Rs/night):     </label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={hotelData.price}
                                        onChange={handleChange}
                                        placeholder="5000"
                                        min="1"
                                        className="w-full p-3 bg-blue-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                        required
                                    />
                                </div>
                                <br></br>


                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-semibold text-gray-700 mb-6">Initial Room Details</h3>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Room Type:        </label>
                                    <input
                                        type="text"
                                        name="roomType"
                                        placeholder="Suite"
                                        className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                    />
                                </div>
                                <br></br>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Room Price (Rs):        </label>
                                    <input
                                        type="number"
                                        name="roomPrice"
                                        placeholder="5000"
                                        className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                    />
                                </div>
                                <br></br>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">No. of Rooms:          </label>
                                    <input
                                        type="number"
                                        name="roomCount"
                                        placeholder="10"
                                        className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                    />
                                </div>
                                <br></br>
                            </div>
                        </div>

                        { }
                        <div className="pt-6">
                            <button
                                type="submit"
                                className="w-full bg-[#5a2e1e] text-white py-4 rounded-lg text-lg font-semibold hover:bg-[#4a2417] transition-all duration-300 shadow-md"
                            >
                                Add Hotel
                            </button>
                        </div>
                    </form>

                </div>
            ) : (
                <div className="text-center p-12 text-2xl font-bold text-red-600 bg-red-50 rounded-xl shadow-md">
                    Access Denied: Admin Only
                </div>
            )}
        </div>
    );

};

// Booking Page
const BookingPage = ({ user }) => {
    const { id } = useParams();
    const [dates, setDates] = useState({ checkIn: '', checkOut: '' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            alert('Please login to book.');
            navigate('/login');
            return;
        }
        try {
            const { data } = await axios.post(
                'http://localhost:5000/api/bookings/create',
                {
                    userId: user._id,
                    hotelId: id,
                    checkIn: dates.checkIn,
                    checkOut: dates.checkOut
                },
                { withCredentials: true }
            );
            console.log("Booking success response:", data);
            alert('Booking successful!');
            navigate('/dashboard');
        } catch (err) {
            alert(err.response?.data?.message || 'Booking failed');
        }
    };

    return (
        <div className="booking-page-container">
            <div className="booking-card">
                <h2 className="text-3xl font-bold mb-6 text-gray-800">Book Your Stay</h2>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Check-In Date:     </label>
                        <input
                            type="date"
                            value={dates.checkIn}
                            onChange={(e) => setDates({ ...dates, checkIn: e.target.value })}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            required
                        />
                    </div>
                    <br></br>
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Check-Out Date:     </label>
                        <input
                            type="date"
                            value={dates.checkOut}
                            onChange={(e) => setDates({ ...dates, checkOut: e.target.value })}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            required
                        />
                    </div>
                    <br></br>
                    <button
                        type="submit"
                        className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 transition-all"
                    >
                        Confirm Booking
                    </button>
                </form>
            </div>
        </div>
    );
};

//Dashboard

const Dashboard = ({ user }) => {
    const [hotels, setHotels] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [showAddHotel, setShowAddHotel] = useState(false);

    const fetchHotels = async () => {
        try {
            const { data } = await axios.get('/api/hotels');
            setHotels(data);
        } catch (err) {
            console.error('Error fetching hotels:', err);
        }
    };

    const deleteHotel = async (id) => {
        if (window.confirm('Are you sure you want to delete this hotel?')) {
            try {
                await axios.delete(`/api/hotels/${id}`);
                alert('Hotel deleted successfully');
                fetchHotels();
            } catch (err) {
                alert(err.response?.data?.message || 'Failed to delete hotel');
            }
        }
    };


    const fetchBookings = async () => {
        try {
            if (user?.role === 'user') {
                const { data } = await axios.get(`/api/bookings/${user._id}`);
                setBookings(data);
            }
        } catch (err) {
            console.error('Error fetching user bookings:', err);
        }
    };

    useEffect(() => {
        fetchHotels();
        if (user?.role === 'user') fetchBookings();
    }, [user]);

    return (
        <div className="dashboard-wrapper bg-gray-50 min-h-[80vh] py-10">
            <div className="dashboard-card bg-white max-w-4xl mx-auto p-10 rounded-xl shadow-lg border border-gray-200">
                <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
                    Dashboard
                </h2>

                {user?.role === 'admin' && (
                    <>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-semibold text-gray-700">
                                Admin: Manage Hotels
                            </h3>
                            <button
                                onClick={() => setShowAddHotel(!showAddHotel)}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                            >
                                {showAddHotel ? 'Close Add Hotel' : '+ Add Hotel'}
                            </button>
                        </div>

                        {showAddHotel && (
                            <div className="mb-8">
                                <AdminAddHotel user={user} refreshHotels={fetchHotels} />
                            </div>
                        )}
                        <br></br>
                        <br></br>
                        <div>
                            {hotels.length > 0 ? (
                                hotels.map((hotel, index) => (
                                    <div
                                        key={hotel._id}
                                        className="mb-6 p-4 border border-gray-200 rounded-lg shadow-sm bg-white hover:shadow-md transition"
                                    >
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <b className="text-gray-800 text-lg">{hotel.name}</b>
                                                <p className="text-gray-600 text-sm">{hotel.location}</p>
                                                <p className="text-gray-700 font-medium mt-1">
                                                    ₹{hotel.price}/night
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => deleteHotel(hotel._id)}
                                                className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition"
                                            >
                                                Delete
                                            </button>
                                        </div>

                                        {/* Line separator between hotels except after the last one */}
                                        {index !== hotels.length - 1 && (
                                            <hr className="mt-4 border-t border-gray-300" />
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 text-center mt-4">
                                    No hotels available.
                                </p>
                            )}
                        </div>
                    </>
                )}

                {user?.role === 'user' && (
                    <div className="mt-12">
                        <h3 className="text-xl font-semibold text-gray-700 mb-4">
                            Your Bookings
                        </h3>

                        {bookings.length > 0 ? (
                            bookings.map((b) => (
                                <div
                                    key={b._id}
                                    className="booking-card bg-indigo-50 border border-gray-200 rounded-lg p-4 mb-4 hover:bg-indigo-100 transition"
                                >
                                    <p>
                                        <b>Hotel:</b> {b.hotelId?.name || 'N/A'}
                                    </p>
                                    <p>
                                        <b>Check-in:</b>{' '}
                                        {new Date(b.checkIn).toLocaleDateString('en-IN')}
                                    </p>
                                    <p>
                                        <b>Check-out:</b>{' '}
                                        {new Date(b.checkOut).toLocaleDateString('en-IN')}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500">No bookings yet.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

// Home Page 
const Home = () => {
    const [featuredHotels, setFeaturedHotels] = useState([]);

    useEffect(() => {
        const fetchFeaturedHotels = async () => {
            try {
                const { data } = await axios.get('/api/hotels');
                const topHotels = data.sort((a, b) => b.rating - a.rating).slice(0, 4);
                setFeaturedHotels(topHotels);
            } catch (error) {
                console.error("Error fetching featured hotels:", error);
            }
        };
        fetchFeaturedHotels();
    }, []);

    return (
        <div className="min-h-[90vh] bg-gradient-to-b from-indigo-50 to-white">
            <section className="text-center py-20 bg-white rounded-xl shadow-md mx-6 md:mx-16 mt-10">
                <h1 className="text-5xl font-extrabold text-indigo-700 mb-4">Welcome to LuxStay</h1>
                <p className="text-lg text-gray-600 mb-8">
                    Experience world-class comfort and luxury at the best hotels across the globe.
                </p>
                <Link
                    to="/"
                    className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 transition duration-300 shadow-lg"
                >
                    Search Destinations
                </Link>
            </section>

            <section className="py-16 px-6 md:px-16 bg-gray-50 rounded-xl mt-10">
                <h2 className="text-3xl font-bold text-center text-gray-800 mb-10">
                    ✨ Featured Hotels
                </h2>

                {featuredHotels.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {featuredHotels.map((hotel) => (
                            <div
                                key={hotel._id}
                                className="bg-white shadow-md hover:shadow-xl rounded-xl overflow-hidden transition-all duration-300 border border-gray-200"
                            >
                                <img
                                    src={hotel.imageUrl || "https://placehold.co/400x250?text=No+Image"}
                                    alt={hotel.name}
                                    className="w-full h-48 object-cover"
                                />
                                <div className="p-5">
                                    <h3 className="text-xl font-semibold text-gray-800">{hotel.name}</h3>
                                    <p className="text-gray-500 text-sm">{hotel.location}</p>
                                    <p className="mt-2 text-indigo-600 font-bold">
                                        ₹{hotel.price} / night
                                    </p>
                                    <p className="text-yellow-500 font-medium mt-1">
                                        ⭐ {hotel.rating}/5
                                    </p>
                                    <Link
                                        to={`/book/${hotel._id}`}
                                        className="block mt-4 text-center bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-semibold transition"
                                    >
                                        Book Now
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-gray-500">No featured hotels available yet.</p>
                )}
            </section>
        </div>
    );
};



//Main Application
function App() {
    const auth = useAuth();
    const { user, logout } = auth;
    const [hotels, setHotels] = useState([]);

    const fetchHotels = async () => {
        try {
            const res = await axios.get('/api/hotels');
            const normalized = res.data.map(h => ({ ...h, id: h._id ? h._id : h.id }));
            setHotels(normalized);
        } catch (err) {
            console.error('Failed to fetch hotels:', err);
            setHotels(mockHotels.map(h => ({ ...h })));
        }
    };

    useEffect(() => {
        fetchHotels();
    }, []);

    const HeaderWithAuth = () => (
        <header className="navbar">
            <div className="flex items-center justify-between max-w-7xl mx-auto w-full px-6">
                <div className="flex-shrink-0">
                    <Link to="/" className="text-2xl font-black flex items-center text-white hover:text-indigo-300 transition tracking-wider">
                        <Sun className="mr-2 text-yellow-400" size={28} fill="#facc15" />
                        LuxStay
                    </Link>
                    <Link
                        to="/home"
                        className="flex items-center text-white/90 hover:text-white font-medium transition duration-150 whitespace-nowrap">
                        <Globe className="mr-2" size={18} /> Home
                    </Link>

                </div>

                <nav className="flex items-center space-x-6 ml-auto">
                    <Link to="/" className="flex items-center text-white/90 hover:text-white font-medium transition duration-150 whitespace-nowrap">
                        <Hotel className="mr-2" size={18} /> Search Destinations
                    </Link>

                    {user ? (
                        <>
                            <span className="text-sm hidden md:inline font-light text-gray-300 whitespace-nowrap">Welcome, {user.name}</span>
                            <Link to="/dashboard" className="text-sm text-white/90 hover:text-white">Dashboard</Link>
                            <button onClick={logout} className="flex items-center bg-red-600 px-3 py-1 rounded-full text-sm font-semibold hover:bg-red-700 transition shadow-lg whitespace-nowrap">
                                <LogIn className="mr-1" size={16} /> Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="flex items-center hover:text-indigo-300 transition duration-150 text-sm md:text-base whitespace-nowrap">
                                <LogIn className="mr-1" size={18} /> Login
                            </Link>
                            <Link to="/register" className="flex items-center bg-indigo-600 px-3 py-1 rounded-full text-sm font-semibold hover:bg-indigo-700 transition shadow-lg whitespace-nowrap">
                                <User className="mr-1" size={16} /> Sign Up
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );

    return (
        <Router>
            <div className="min-h-screen flex flex-col font-['Inter']">
                <HeaderWithAuth />
                <main className="flex-grow">
                    <Routes>
                        <Route path="/home" element={<Home />} />
                        <Route path="/" element={<HotelSearch hotelsFromServer={hotels} />} />
                        <Route path="/login" element={<LoginPage auth={auth} />} />
                        <Route path="/signup" element={<RegisterPage auth={auth} />} />
                        <Route path="/register" element={<RegisterPage auth={auth} />} />
                        <Route path="/hotel/:id" element={<HotelDetailsPage hotels={hotels} user={user} />} />
                        <Route path="/admin/add" element={<AdminAddHotel user={user} refreshHotels={fetchHotels} />} />
                        <Route path="/dashboard" element={<Dashboard user={user} hotels={hotels} refreshHotels={fetchHotels} />} />
                        <Route path="/book/:id" element={<BookingPage user={user} />} />

                        <Route path="*" element={<div className="text-center p-12 text-2xl font-bold text-gray-700 bg-gray-100 min-h-[80vh]">404 | Page Not Found</div>} />
                    </Routes>
                </main>
                <footer className="bg-gray-900 text-white p-6 text-center mt-auto border-t-4 border-indigo-600">
                    <p className="text-sm font-light">&copy; {new Date().getFullYear()} LuxStay. Elevating Travel.</p>
                </footer>
            </div>
        </Router>
    );
}

export default App;
