const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// ✅ Define generateToken FIRST so it's available below
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });
};

// --- Register User ---
const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        console.log("Incoming role:", role);

        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        const user = await User.create({ name, email, password, role });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// --- Login User ---
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log("🟢 Login attempt:", email);

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Invalid email or password' });

        console.log("✅ User found:", user.email);
        console.log("Stored password hash:", user.password);
        console.log("Entered password:", password);

        const isMatch = await bcrypt.compare(password, user.password);
        console.log("🔍 Password match result:", isMatch);

        if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

        console.log("✅ Password verified successfully!");

        // 🔥 Add this:
        const response = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        };
        console.log("🚀 Sending response:", response);

        res.status(200).json(response);
    } catch (err) {
        console.error("❌ Error in loginUser:", err);
        res.status(500).json({ message: err.message });
    }
};


// ✅ Export both
module.exports = { registerUser, loginUser };
