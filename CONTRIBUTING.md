# Contributing to HostelHub

Thank you for your interest in contributing to HostelHub! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Report issues professionally

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/smart_hostel_new.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Commit: `git commit -m "Add: description of your changes"`
6. Push: `git push origin feature/your-feature-name`
7. Create Pull Request

## Development Setup

See [SETUP.md](./SETUP.md) for complete setup instructions.

## Coding Standards

### Backend (Node.js/Express)

**Code Style:**
- Use camelCase for variables and functions
- Use PascalCase for classes and models
- 2 spaces for indentation
- Use semicolons
- Maximum line length: 100 characters

**Example:**
```javascript
// Good
const getUserIssues = async (userId) => {
  const issues = await Issue.find({ studentId: userId });
  return issues;
};

// Bad
const get_user_issues=async(userId)=>{const issues=await Issue.find({studentId:userId});return issues;}
```

**Error Handling:**
```javascript
try {
  // Do something
  const result = await operation();
  res.status(200).json({ message: 'Success', data: result });
} catch (error) {
  console.error('Error:', error);
  res.status(500).json({ message: 'Error', error: error.message });
}
```

### Frontend (React)

**Code Style:**
- Use functional components with hooks
- Use camelCase for functions and variables
- Use PascalCase for components
- 2 spaces for indentation
- Export components at end of file

**Example:**
```javascript
// Good
const UserCard = ({ user }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="user-card">
      <h3>{user.name}</h3>
      {isExpanded && <p>{user.email}</p>}
    </div>
  );
};

export default UserCard;
```

**Props Validation:**
```javascript
import PropTypes from 'prop-types';

const Issue = ({ title, status, priority }) => {
  // Component
};

Issue.propTypes = {
  title: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  priority: PropTypes.string,
};

export default Issue;
```

## Commit Messages

Format:
```
<type>: <subject>

<body>

<footer>
```

Types:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Code style changes
- `refactor:` Code refactoring
- `perf:` Performance improvement
- `test:` Adding/updating tests
- `chore:` Maintenance tasks

Examples:
```
feat: Add issue tracking dashboard
fix: Resolve CORS error in API
docs: Update API documentation
style: Format code with prettier
```

## Pull Request Process

1. **Update README** if adding features
2. **Add tests** for new functionality
3. **Update CHANGELOG** with your changes
4. **Describe your changes** clearly in PR
5. **Link related issues** in PR description
6. **Request review** from maintainers

PR Template:
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe how you tested this change

## Checklist
- [ ] Code follows style guidelines
- [ ] Comments added for complex logic
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No breaking changes

## Screenshots (if applicable)
Include before/after screenshots
```

## Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

### Manual Testing Checklist
- [ ] All user roles work correctly
- [ ] Issue creation functions
- [ ] Comments are saved properly
- [ ] Status updates work
- [ ] Images upload correctly
- [ ] Responsive on mobile

## Documentation

### Code Comments
```javascript
// Good - explains WHY, not WHAT
// User might not have hostel assigned during initial setup
if (!user.hostelId) {
  return res.status(400).json({ message: 'Hostel not assigned' });
}

// Bad - just repeats the code
// Check if hostelId exists
if (!user.hostelId) {
```

### Function Documentation
```javascript
/**
 * Create a new issue report
 * @param {Object} issueData - Issue information
 * @param {string} issueData.title - Issue title
 * @param {string} issueData.description - Detailed description
 * @returns {Promise<Object>} Created issue object
 * @throws {Error} If validation fails
 */
const createIssue = async (issueData) => {
  // Implementation
};
```

## Performance Guidelines

### Backend
- Use database indexing
- Implement pagination for large datasets
- Cache frequently accessed data
- Avoid N+1 queries with population
- Compress response with gzip

### Frontend
- Code split components with React.lazy
- Memoize expensive computations
- Use useCallback for event handlers
- Lazy load images
- Minify assets in production

## Security Guidelines

### Backend
- Validate all inputs
- Use parameterized queries
- Hash passwords with bcryptjs
- Implement rate limiting
- Use environment variables for secrets
- Enable HTTPS in production

### Frontend
- Don't store sensitive data in localStorage
- Validate user input on client
- Use HTTPS for API calls
- Implement CSRF protection
- Sanitize HTML content

## Issue Reporting

When reporting bugs, include:
- **Description:** What is the problem?
- **Steps to reproduce:** How to recreate the issue
- **Expected behavior:** What should happen
- **Actual behavior:** What actually happens
- **Environment:** OS, browser, Node version
- **Screenshots:** Visual representation
- **Error logs:** Any error messages

Template:
```markdown
## Bug Report

**Description:**
[Clear description of the issue]

**Steps to Reproduce:**
1. [First step]
2. [Second step]
3. [Third step]

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Environment:**
- OS: [e.g., Windows 10]
- Browser: [e.g., Chrome 91]
- Node: [e.g., v14.17]

**Screenshots:**
[If applicable]

**Error Logs:**
```
[Paste error message]
```

## Feature Requests

When suggesting features, include:
- **Description:** What feature do you want?
- **Use case:** Why do you need it?
- **Example:** How would it work?
- **Priority:** How important is it?

## Areas for Contribution

### High Priority
- [ ] Mobile app optimization
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Advanced search filters
- [ ] Export reports (PDF/Excel)

### Medium Priority
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Advanced analytics
- [ ] Bulk operations
- [ ] Custom fields

### Low Priority
- [ ] UI themes
- [ ] Additional integrations
- [ ] Performance optimizations
- [ ] Documentation improvements

## Resources

- [Git Guide](https://git-scm.com/doc)
- [Node.js Best Practices](https://nodejs.org/en/docs/)
- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)

## Questions?

- Open an issue for clarification
- Ask in discussions
- Contact maintainers

---

**Thank you for contributing to HostelHub! 🎉**
