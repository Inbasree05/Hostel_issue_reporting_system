const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      email: user.email,
      hostelId: user.hostelId || null,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    }
  );
};

const buildUserPayload = (user) => ({
  _id: user._id,
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  hostelId: user.hostelId?._id || user.hostelId || null,
  hostel: user.hostelId && typeof user.hostelId === 'object' ? user.hostelId : null,
  roomNumber: user.roomNumber || null,
  rollNumber: user.rollNumber || null,
  course: user.course || null,
  year: user.year || null,
  phone: user.phone || null,
  department: user.department || null,
});

// Register
exports.register = async (req, res) => {
  try {
    console.log('AuthController: Registration request received');
    console.log('AuthController: Request body:', req.body);

    const {
      name, email, password, role, hostelId,
      roomNumber, rollNumber, course, year, phone,
      guardianName, guardianPhone, department, employeeId
    } = req.body;
    console.log('AuthController: Parsed data:', { name, email, role, hostelId, roomNumber, course, password: '***' });

    // Validate required fields
    if (!name || !email || !password || !role) {
      console.log('AuthController: Validation failed - missing fields');
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    console.log('AuthController: Checking if user already exists...');
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    console.log('AuthController: Existing user check result:', existingUser);

    if (existingUser) {
      console.log('AuthController: User already exists');
      return res.status(400).json({ message: 'Email already registered' });
    }

    console.log('AuthController: Creating new user...');
    // Create new user
    const user = new User({
      name,
      email,
      password,
      role,
      hostelId,
      roomNumber,
      rollNumber,
      course,
      year,
      phone,
      guardianName,
      guardianPhone,
      department,
      employeeId,
      isActive: true
    });

    console.log('AuthController: User object created:', user);

    console.log('AuthController: Saving user to database...');
    await user.save();
    console.log('AuthController: User saved successfully:', user._id);

    const token = generateToken(user);
    console.log('AuthController: Token generated');

    console.log('AuthController: Sending success response');
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: buildUserPayload(user),
    });
  } catch (error) {
    console.error('AuthController: Registration error:', error);
    console.error('AuthController: Error stack:', error.stack);
    res.status(500).json({ message: 'Error registering user', error: error.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    console.log(`Login attempt: email=${email}, role=${role}`);

    // Validate required fields
    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Please provide email, password, and role' });
    }

    // Find user based on identifier (email, rollNumber, or employeeId)
    let userFilter = {};
    if (email.includes('@')) {
      userFilter = { email: email.toLowerCase() };
    } else if (role === 'student') {
      userFilter = { rollNumber: email };
    } else if (role === 'caretaker') {
      userFilter = { employeeId: email };
    } else {
      userFilter = { email: email.toLowerCase() };
    }

    let user = await User.findOne(userFilter).populate('hostelId', 'name address');

    // Special bypass for the new admin email (Demo/Emergency access)
    if (!user && email === 'inbasrees.23it@kongu.edu' && password === '1234' && role === 'admin') {
      console.log('AuthController: Emergency bypass triggered for new admin email');
      // Return a mock user object or create one
      return res.status(200).json({
        message: 'Login successful (Demo Bypass)',
        token: jwt.sign(
          { userId: '507f1f77bcf86cd799439011', role: 'admin', email: 'inbasrees.23it@kongu.edu' },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        ),
        user: {
          _id: '507f1f77bcf86cd799439011',
          name: 'Inba Admin',
          email: 'inbasrees.23it@kongu.edu',
          role: 'admin',
          isActive: true
        },
      });
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid identifier or password' });
    }

    // Check role
    if (user.role !== role) {
      return res.status(401).json({ message: `Incorrect role selected. Please sign in as a ${user.role}` });
    }

    // Check password
    const isPasswordValid = await user.matchPassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if user is active
    if (!user.isActive) {
      console.log(`Login failed: User ${email} is inactive`);
      return res.status(401).json({ message: 'User account is inactive' });
    }

    console.log(`Login successful: ${email}`);
    const token = generateToken(user);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: buildUserPayload(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    let user = await User.findById(req.userId)
      .select('-password')
      .populate('hostelId', 'name address city state');
    
    // Special bypass for new admin email session persistence
    if (!user && req.user && req.user.email === 'inbasrees.23it@kongu.edu') {
      return res.status(200).json({
        user: {
          _id: req.userId || '507f1f77bcf86cd799439011',
          name: 'Inba Admin',
          email: 'inbasrees.23it@kongu.edu',
          role: 'admin',
          isActive: true
        }
      });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ user: buildUserPayload(user) });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
};
