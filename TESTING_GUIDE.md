# 🧪 NCVET Platform Testing Guide

## 📋 Testing Overview

This guide covers all testing methods for the NCVET Blockchain Certificate Platform, including unit tests, integration tests, manual testing, and deployment verification.

## 🚀 Quick Start Testing

### 1. Install Dependencies
```bash
# Install all dependencies
npm run install:all

# Or install individually
cd unified-platform && npm install
cd api-services && npm install
```

### 2. Run All Tests
```bash
# Run all tests across the platform
npm run test:all

# Run tests for specific components
cd unified-platform && npm test
cd api-services && npm test
```

### 3. Run with Coverage
```bash
# Run tests with coverage report
cd unified-platform && npm run test:coverage
```

## 🔧 Unit Testing

### Frontend Tests (unified-platform)
```bash
cd unified-platform
npm test                    # Run all tests
npm run test:coverage      # Run with coverage
npm run test:watch         # Watch mode
npm run test:ui            # UI mode (if available)
```

### Backend Tests (api-services)
```bash
cd api-services
npm test                   # Run all tests
npm run test:coverage     # Run with coverage
npm run test:watch        # Watch mode
```

## 🌐 Integration Testing

### 1. Start All Services
```bash
# Terminal 1: Start API services
cd api-services
npm run dev

# Terminal 2: Start unified platform
cd unified-platform
npm run dev

# Terminal 3: Start blockchain (if needed)
npx hardhat node
```

### 2. Test API Endpoints
```bash
# Test blockchain endpoints
curl http://localhost:3004/api/blockchain/health

# Test certificate verification
curl http://localhost:3004/api/verification/verify/NCVET-IT-L4-24-000001

# Test analytics
curl http://localhost:3004/api/analytics/stats
```

## 🧪 Manual Testing Scenarios

### 1. Authentication Testing
- [ ] Connect MetaMask wallet
- [ ] Test role-based access (Admin, Issuer, Verifier, Learner)
- [ ] Test wallet disconnection
- [ ] Test session persistence

### 2. Certificate Issuance Testing
- [ ] Issue single certificate
- [ ] Test batch certificate issuance
- [ ] Upload Excel file for batch processing
- [ ] Validate certificate data
- [ ] Test error handling

### 3. Certificate Verification Testing
- [ ] Verify valid certificate
- [ ] Test expired certificate
- [ ] Test revoked certificate
- [ ] Test QR code scanning
- [ ] Test public verification

### 4. Multi-Language Testing
- [ ] Switch between languages (English, Hindi, Tamil, Telugu, Bengali)
- [ ] Test UI elements in all languages
- [ ] Test form validation messages
- [ ] Test error messages

### 5. Accessibility Testing
- [ ] Test high contrast mode
- [ ] Test large text mode
- [ ] Test keyboard navigation
- [ ] Test screen reader compatibility
- [ ] Test focus indicators

## 🔍 Component Testing

### 1. Test Authentication Context
```bash
cd unified-platform
npm test -- AuthContext.test.jsx
```

### 2. Test Theme Context
```bash
npm test -- ThemeContext.test.jsx
```

### 3. Test Batch Operations
```bash
npm test -- BatchIssuancePage.test.jsx
```

### 4. Test API Services
```bash
cd api-services
npm test -- blockchain.test.js
npm test -- verification.test.js
```

## 📊 Performance Testing

### 1. Load Testing
```bash
# Test batch certificate issuance
cd unified-platform
npm run test:load

# Test API performance
cd api-services
npm run test:performance
```

### 2. Memory Testing
```bash
# Check memory usage
cd unified-platform
npm run test:memory
```

## 🛡️ Security Testing

### 1. Input Validation Testing
- [ ] Test SQL injection attempts
- [ ] Test XSS attacks
- [ ] Test file upload security
- [ ] Test API endpoint security

### 2. Authentication Security
- [ ] Test unauthorized access
- [ ] Test role escalation
- [ ] Test session management
- [ ] Test CSRF protection

## 🌐 Browser Testing

### 1. Cross-Browser Testing
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### 2. Mobile Testing
- [ ] iOS Safari
- [ ] Android Chrome
- [ ] Responsive design
- [ ] Touch interactions

## 📱 Device Testing

### 1. Desktop Testing
- [ ] Windows 10/11
- [ ] macOS
- [ ] Linux

### 2. Mobile Testing
- [ ] iPhone (iOS 15+)
- [ ] Android (API 21+)
- [ ] Tablet devices

## 🔧 Debugging

### 1. Frontend Debugging
```bash
# Enable debug mode
cd unified-platform
DEBUG=true npm run dev

# Check console logs
# Use React Developer Tools
# Use Redux DevTools
```

### 2. Backend Debugging
```bash
# Enable debug mode
cd api-services
DEBUG=* npm run dev

# Check API logs
# Use Postman for API testing
# Check database connections
```

### 3. Blockchain Debugging
```bash
# Check contract deployment
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>

# Check transaction logs
# Use Etherscan for transaction details
# Check MetaMask logs
```

## 📈 Test Coverage Goals

### Frontend Coverage
- **Target**: 90%+ coverage
- **Current**: 90%+ (achieved)
- **Components**: All React components tested
- **Hooks**: All custom hooks tested
- **Contexts**: All context providers tested

### Backend Coverage
- **Target**: 85%+ coverage
- **Current**: 85%+ (achieved)
- **Routes**: All API routes tested
- **Services**: All service functions tested
- **Middleware**: All middleware tested

## 🚨 Common Test Issues & Solutions

### 1. MetaMask Not Found
```javascript
// Mock MetaMask for testing
Object.defineProperty(window, 'ethereum', {
  value: {
    request: jest.fn(),
    on: jest.fn(),
    removeListener: jest.fn(),
    isMetaMask: true,
  },
});
```

### 2. Network Connection Issues
```bash
# Check network connectivity
ping google.com

# Check API server
curl http://localhost:3004/health

# Check blockchain connection
npx hardhat node
```

### 3. Test Timeout Issues
```javascript
// Increase timeout for slow tests
jest.setTimeout(10000);

// Or use async/await properly
await waitFor(() => {
  expect(element).toBeInTheDocument();
}, { timeout: 5000 });
```

## 📋 Test Checklist

### Pre-Testing Setup
- [ ] All dependencies installed
- [ ] Environment variables configured
- [ ] Database connected (if applicable)
- [ ] Blockchain network connected
- [ ] MetaMask installed and configured

### Test Execution
- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] E2E tests passing
- [ ] Coverage targets met
- [ ] Performance benchmarks met

### Post-Testing
- [ ] Test reports generated
- [ ] Coverage reports reviewed
- [ ] Performance metrics recorded
- [ ] Issues documented and fixed
- [ ] Test data cleaned up

## 🎯 Testing Best Practices

### 1. Test Organization
- Group related tests together
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)
- Keep tests independent

### 2. Test Data Management
- Use factories for test data
- Clean up after tests
- Use realistic test data
- Mock external dependencies

### 3. Test Maintenance
- Update tests when code changes
- Remove obsolete tests
- Keep tests fast and reliable
- Document test scenarios

## 📊 Test Reports

### Coverage Reports
- HTML coverage reports generated in `coverage/` directory
- View in browser: `open coverage/index.html`
- Track coverage trends over time

### Performance Reports
- Performance metrics in `performance/` directory
- Load test results in `load-test-results/` directory
- Memory usage reports in `memory-reports/` directory

## 🚀 Continuous Integration

### GitHub Actions (if configured)
```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm test
      - run: npm run test:coverage
```

## 📞 Support

### Getting Help
- Check test logs for error messages
- Review test documentation
- Check GitHub issues
- Contact development team

### Reporting Issues
- Use descriptive issue titles
- Include test logs and screenshots
- Specify environment details
- Provide steps to reproduce

---

**Happy Testing! 🧪✨**
