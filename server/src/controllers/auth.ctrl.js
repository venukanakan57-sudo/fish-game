import { userService } from '../services/user.service.js';
import { signToken, getCookieOptions, COOKIE_NAME } from '../middleware/auth.js';

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide username, email, and password.'
      });
    }

    if (username.length < 3) {
      return res.status(400).json({
        success: false,
        error: 'Username must be at least 3 characters long.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long.'
      });
    }

    const user = await userService.createUser({ username, email, password });
    const token = signToken({ id: user._id || user.id, username: user.username });

    res.cookie(COOKIE_NAME, token, getCookieOptions());

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully. Welcome to Fish Hunter!',
      user,
      token // Provided alongside cookie for non-browser clients and automated testing
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Registration failed'
    });
  }
};

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide username and password.'
      });
    }

    const user = await userService.findByUsername(username);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials. User not found.'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials. Incorrect password.'
      });
    }

    const userObj = user.toJSON ? user.toJSON() : user;
    const token = signToken({ id: userObj._id || userObj.id, username: userObj.username });

    res.cookie(COOKIE_NAME, token, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      user: userObj,
      token
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message || 'Login failed'
    });
  }
};

export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.'
  });
};

export const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user
  });
};
