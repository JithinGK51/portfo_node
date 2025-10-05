# Contributing to 3D Portfolio

Thank you for your interest in contributing to the 3D Portfolio project! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Git
- Basic knowledge of React, Next.js, and Node.js

### Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/your-username/portfo_node.git
   cd portfo_node
   ```

2. **Install Dependencies**
   ```bash
   # Frontend
   npm install
   
   # Backend
   cd backend
   npm install
   cd ..
   ```

3. **Environment Setup**
   - Copy `backend/env.example` to `backend/.env`
   - Configure your environment variables
   - Create a demo user: `cd backend && node src/scripts/createDemoUser.js`

4. **Start Development Servers**
   ```bash
   # Terminal 1 - Backend
   cd backend && npm start
   
   # Terminal 2 - Frontend
   npm run dev
   ```

## 📋 Contribution Guidelines

### Code Style
- Use TypeScript for all new code
- Follow ESLint configuration
- Use Prettier for code formatting
- Write meaningful commit messages
- Add JSDoc comments for functions and components

### Commit Convention
We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
type(scope): description

feat: add new feature
fix: bug fix
docs: documentation changes
style: formatting changes
refactor: code refactoring
test: add or update tests
chore: maintenance tasks
```

Examples:
- `feat(auth): add JWT token refresh functionality`
- `fix(api): resolve hydration error in layout component`
- `docs(readme): update installation instructions`

### Pull Request Process

1. **Create a Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Your Changes**
   - Write clean, readable code
   - Add tests if applicable
   - Update documentation
   - Test your changes thoroughly

3. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

4. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```
   Then create a Pull Request on GitHub.

### Pull Request Template

When creating a PR, please include:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tested locally
- [ ] Added/updated tests
- [ ] All tests pass

## Screenshots (if applicable)
Add screenshots to help explain your changes

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Environment Information**
   - OS and version
   - Node.js version
   - Browser and version (if frontend issue)

2. **Steps to Reproduce**
   - Clear, numbered steps
   - Expected vs actual behavior

3. **Additional Context**
   - Error messages
   - Screenshots
   - Console logs

## ✨ Feature Requests

For new features:

1. **Check Existing Issues**
   - Search for similar requests
   - Avoid duplicates

2. **Provide Details**
   - Clear description
   - Use cases
   - Potential implementation ideas

## 🏗️ Project Structure

### Frontend (`src/`)
```
src/
├── app/                 # Next.js app router
│   ├── admin/          # Admin pages
│   ├── contact/        # Contact page
│   ├── projects/       # Projects page
│   └── layout.tsx      # Root layout
├── components/         # React components
│   ├── admin/         # Admin components
│   ├── contact/       # Contact components
│   ├── cursor/        # Cursor effect components
│   ├── projects/      # Project components
│   └── ui/            # Reusable UI components
├── lib/               # Utilities and API client
├── types/             # TypeScript definitions
└── hooks/             # Custom React hooks
```

### Backend (`backend/src/`)
```
backend/src/
├── controllers/        # Route controllers
├── middleware/         # Express middleware
├── models/            # MongoDB models
├── routes/            # API routes
├── scripts/           # Utility scripts
└── utils/             # Helper functions
```

## 🧪 Testing

### Frontend Testing
```bash
npm run test           # Run tests
npm run test:watch     # Run tests in watch mode
npm run test:coverage  # Run tests with coverage
```

### Backend Testing
```bash
cd backend
npm test              # Run backend tests
```

## 📚 Documentation

- Update README.md for significant changes
- Add JSDoc comments for new functions
- Update API documentation for backend changes
- Include examples in code comments

## 🎨 Design Guidelines

### UI/UX
- Follow Material Design principles
- Maintain consistent spacing and typography
- Ensure accessibility (WCAG 2.1 AA)
- Test on multiple screen sizes

### Performance
- Optimize images and assets
- Implement lazy loading where appropriate
- Minimize bundle size
- Use efficient algorithms

## 🔒 Security

- Never commit sensitive data
- Validate all inputs
- Use environment variables for secrets
- Follow OWASP guidelines

## 📞 Getting Help

- **GitHub Issues**: For bugs and feature requests
- **Discussions**: For questions and general discussion
- **Email**: [your-email@example.com]

## 🏆 Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project documentation

Thank you for contributing to the 3D Portfolio project! 🎉
