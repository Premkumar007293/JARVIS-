const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'jarvis_secret_key', {
    expiresIn: '30d',
  });
};

const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Check if email already exists
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Identity with this email already initialized, sir.' });
    }

    // Check if username already exists
    const usernameExists = await User.findOne({ username });
    if (usernameExists) {
      return res.status(400).json({ message: 'This Service Tag (username) is already assigned.' });
    }

    const user = await User.create({
      username,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        username: user.username,
        email: user.email,
        token: generateToken(user._id),
        jarvisMessage: `Welcome to the mainframe, ${username}. Your biometric signature has been recorded.`
      });
    } else {
      res.status(400).json({ message: 'Protocol failure: Invalid user data received.' });
    }
  } catch (error) {
    console.error('Registration Error:', error);
    console.error(error.stack);
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

const authUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        token: generateToken(user._id),
        jarvisMessage: `Access granted. Welcome back, ${user.username}.`
      });
    } else {
      res.status(401).json({ message: 'Access denied: Invalid credentials, sir.' });
    }
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        profileInfo: user.profileInfo,
      });
    } else {
      res.status(404).json({ message: 'Identity not found in database.' });
    }
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.username = req.body.username || user.username;
      user.email = req.body.email || user.email;
      
      if (req.body.profileInfo) {
        user.profileInfo = {
          ...user.profileInfo.toObject(),
          ...req.body.profileInfo
        };
      }

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        profileInfo: updatedUser.profileInfo,
        jarvisMessage: "Identity Matrix updated successfully, sir."
      });
    } else {
      res.status(404).json({ message: 'Identity not found.' });
    }
  } catch (error) {
    res.status(500).json({ message: `Update Error: ${error.message}` });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      await User.deleteOne({ _id: user._id });
      res.json({ message: 'Identity terminated. All data purged, sir.', jarvisMessage: "Goodbye, sir. It was an honor." });
    } else {
      res.status(404).json({ message: 'Identity not found.' });
    }
  } catch (error) {
    res.status(500).json({ message: `Termination Error: ${error.message}` });
  }
};

module.exports = { registerUser, authUser, getUserProfile, updateUserProfile, deleteUser };
