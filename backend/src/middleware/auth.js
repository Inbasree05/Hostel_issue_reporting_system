const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    console.log('Auth Middleware: Processing request...');
    const token = req.headers.authorization?.split(' ')[1];
    console.log('Auth Middleware: Token extracted:', token);

    if (!token) {
      console.log('Auth Middleware: No token provided');
      return res.status(401).json({ message: 'No token provided' });
    }

    // Check if it's a demo token
    if (token.startsWith('demo-token-')) {
      console.log('Auth Middleware: Processing demo token...');
      // Parse demo token: demo-token-email:password:role
      const tokenData = token.replace('demo-token-', '').split(':');
      console.log('Auth Middleware: Token data:', tokenData);
      
      if (tokenData.length === 3) {
        const [email, password, role] = tokenData;
        console.log('Auth Middleware: Parsed demo user:', { email, role });
        
        // Helper to generate a valid-looking 24-char hex ID for demo users
        const generateDemoId = (identifier) => {
          const hex = Buffer.from(identifier).toString('hex');
          return (hex + '000000000000000000000000').substring(0, 24);
        };

        const demoUserId = generateDemoId(email);

        // For demo admin, set hardcoded values
        if (email === 'inbasrees.23it@kongu.edu' && role === 'admin') {
          console.log('Auth Middleware: Setting up demo admin user');
          req.user = {
            _id: demoUserId,
            email: email,
            role: role,
            hostelId: '507f1f77bcf86cd799439011', // Dummy valid ObjectId
            isDemo: true
          };
          req.userId = demoUserId;
          req.userRole = 'admin';
          req.isDemo = true;
          console.log('Auth Middleware: Demo admin user set:', req.user);
          return next();
        }
        
        // For other demo users
        console.log('Auth Middleware: Setting up other demo user');
        req.user = {
          _id: demoUserId,
          email: email,
          role: role,
          hostelId: '507f1f77bcf86cd799439011', // Dummy valid ObjectId to pass validation
          isDemo: true
        };
        req.userId = demoUserId;
        req.userRole = role;
        req.isDemo = true;
        console.log('Auth Middleware: Demo user set:', req.user);
        return next();
      }
    }

    // For real JWT tokens
    console.log('Auth Middleware: Processing JWT token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fetch fresh user data to avoid stale token issues (like hostelId changes)
    let user = await User.findById(decoded.userId).select('-password');
    
    // Special bypass for new admin email in JWT token
    if (!user && decoded.email === 'inbasrees.23it@kongu.edu') {
      req.userId = decoded.userId || '507f1f77bcf86cd799439011';
      req.userRole = 'admin';
      req.isDemo = true;
      req.user = {
        _id: req.userId,
        email: decoded.email,
        role: 'admin',
        isActive: true
      };
      console.log('Auth Middleware: JWT bypass triggered for new admin');
      return next();
    }

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'User account is inactive' });
    }

    req.userId = user._id;
    req.userRole = user.role;
    req.isDemo = false;
    
    // Set req.user for consistency
    req.user = user;
    
    console.log('Auth Middleware: Fresh user set:', user.email);
    next();
  } catch (error) {
    console.error('Auth Middleware: Error:', error);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

const roleMiddleware = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
};

module.exports = { authMiddleware, roleMiddleware };
