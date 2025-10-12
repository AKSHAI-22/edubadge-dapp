# NCVET Blockchain Certificate Platform

A comprehensive blockchain-based platform for issuing, managing, and verifying NCVET (National Council for Vocational Education and Training) vocational certificates. This platform addresses the Smart India Hackathon requirements for creating a tamper-proof, transparent, and easily verifiable digital credentialing system.

## 🎯 Project Overview

This platform provides a complete solution for:
- **Secure Certificate Issuance**: Issue tamper-proof digital certificates on the blockchain
- **Instant Verification**: Decentralized verification of certificates by employers and institutions
- **Government Integration**: Seamless integration with DigiLocker, Skill India Digital, and NCRF
- **Multilingual Support**: Support for Hindi, English, Tamil, Telugu, and Bengali
- **Accessibility**: High contrast mode, large text, and screen reader support
- **Scalability**: Bulk issuance capability for millions of certificates annually

## 🏗️ Architecture

### Smart Contract
- **NCVETVocationalCertificate**: Enhanced ERC721-based soulbound token contract
- **Role-based Access Control**: Admin, Issuer, and Verifier roles
- **Comprehensive Metadata**: Full NCVET certificate information including Aadhaar, skill levels, and assessment scores
- **Bulk Operations**: Efficient bulk certificate issuance
- **Revocation Support**: Certificate revocation with reason tracking

### Frontend Applications
1. **Admin Portal** (Port 3000): Manage issuers and platform settings
2. **Issuer Portal** (Port 3001): Award certificates to learners
3. **Verification Portal** (Port 3002): Verify certificate authenticity
4. **Learner Portal** (Port 3003): Manage and share personal certificates

### Backend API Services (Port 3004)
- **Blockchain Integration**: Direct contract interaction
- **DigiLocker Sync**: Certificate synchronization with DigiLocker
- **Skill India Digital**: Integration with Skill India Digital platform
- **NCRF Credits**: National Credit Framework integration
- **IPFS Storage**: Decentralized metadata storage
- **Analytics**: Comprehensive platform analytics

## 🚀 Features

### Core Features
- ✅ **Blockchain-based Certificates**: Immutable, tamper-proof certificates
- ✅ **Soulbound Tokens**: Non-transferable certificates
- ✅ **Multi-language Support**: 5 Indian languages supported
- ✅ **Accessibility Features**: WCAG 2.1 compliant
- ✅ **Mobile Responsive**: Works on all devices
- ✅ **QR Code Verification**: Instant verification via QR codes
- ✅ **PDF Generation**: Download certificates as PDFs

### Government Integrations
- ✅ **DigiLocker**: Automatic certificate sync
- ✅ **Skill India Digital**: Learner profile integration
- ✅ **NCRF**: Credit point calculation and registration
- ✅ **Aadhaar Integration**: Identity verification

### Advanced Features
- ✅ **Bulk Issuance**: Process thousands of certificates efficiently
- ✅ **Analytics Dashboard**: Real-time platform statistics
- ✅ **Public APIs**: RESTful APIs for third-party integration
- ✅ **IPFS Storage**: Decentralized metadata storage
- ✅ **Role Management**: Granular access control
- ✅ **Certificate Revocation**: Secure revocation with audit trail

## 🛠️ Technology Stack

### Blockchain
- **Ethereum**: Smart contract platform
- **Solidity**: Smart contract language
- **OpenZeppelin**: Security libraries
- **Hardhat**: Development framework

### Frontend
- **React**: UI framework
- **Material-UI**: Component library
- **Ethers.js**: Blockchain interaction
- **i18next**: Internationalization
- **Vite**: Build tool

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **IPFS**: Decentralized storage
- **MongoDB**: Database (optional)
- **Swagger**: API documentation

### Security
- **Helmet**: Security headers
- **Rate Limiting**: DDoS protection
- **CORS**: Cross-origin protection
- **Input Validation**: Joi validation

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+
- MetaMask browser extension
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd edubadge-dapp
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd admin-website && npm install && cd ..
cd issuer-website && npm install && cd ..
cd verification-website && npm install && cd ..
cd learner-portal && npm install && cd ..

# Install backend dependencies
cd api-services && npm install && cd ..
```

### 3. Environment Configuration
```bash
# Copy environment template
cp api-services/env.example api-services/.env

# Edit the .env file with your configuration
nano api-services/.env
```

### 4. Deploy Smart Contract
```bash
# Compile contracts
npx hardhat compile

# Deploy to testnet
npx hardhat run scripts/deploy.js --network sepolia
```

### 5. Start Development Servers
```bash
# Start all services (in separate terminals)
npm run dev:admin      # Admin portal (port 3000)
npm run dev:issuer     # Issuer portal (port 3001)
npm run dev:verify     # Verification portal (port 3002)
npm run dev:learner    # Learner portal (port 3003)
npm run dev:api        # API services (port 3004)
```

## 🔧 Configuration

### Smart Contract Configuration
Update contract addresses in each frontend application:
```javascript
const CONTRACT_ADDRESS = "0x1c19cEEfc65110D7bCA20D5ef0C42801436a255E";
```

### API Configuration
Configure environment variables in `api-services/.env`:
```env
CONTRACT_ADDRESS=0x1c19cEEfc65110D7bCA20D5ef0C42801436a255E
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
DIGILOCKER_CLIENT_ID=YOUR_DIGILOCKER_CLIENT_ID
SKILL_INDIA_API_KEY=YOUR_SKILL_INDIA_API_KEY
```

## 📱 Usage

### For Administrators
1. Connect MetaMask wallet
2. Access admin portal
3. Manage issuer permissions
4. Monitor platform statistics

### For Issuers
1. Connect authorized wallet
2. Access issuer portal
3. Fill certificate details
4. Issue certificates to learners

### For Learners
1. Connect wallet
2. Access learner portal
3. View certificates
4. Share with employers
5. Download PDF certificates

### For Verifiers
1. Access verification portal
2. Enter certificate number or scan QR code
3. View verification results
4. Check certificate authenticity

## 🔒 Security Features

### Smart Contract Security
- **Access Control**: Role-based permissions
- **Input Validation**: Comprehensive parameter validation
- **Reentrancy Protection**: Secure external calls
- **Upgrade Safety**: Immutable core functions

### API Security
- **Rate Limiting**: DDoS protection
- **CORS**: Cross-origin protection
- **Input Validation**: Joi schema validation
- **Error Handling**: Secure error responses

### Data Privacy
- **Aadhaar Compliance**: Secure Aadhaar handling
- **Data Encryption**: Sensitive data encryption
- **Audit Trail**: Complete transaction logging
- **GDPR Compliance**: Data protection compliance

## 📊 Analytics & Monitoring

### Platform Analytics
- Certificate issuance statistics
- Skill sector distribution
- Training provider performance
- Verification trends

### Real-time Monitoring
- Blockchain transaction monitoring
- API performance metrics
- Error tracking and logging
- User activity analytics

## 🌐 API Documentation

### Blockchain APIs
- `GET /api/blockchain/certificates/{address}` - Get certificates by address
- `GET /api/blockchain/certificate/{tokenId}` - Get certificate details
- `GET /api/blockchain/verify/{tokenId}` - Verify certificate

### Government Integration APIs
- `POST /api/digilocker/sync/{certificateNumber}` - Sync with DigiLocker
- `POST /api/skill-india/register` - Register with Skill India Digital
- `POST /api/ncrf/calculate-credits` - Calculate NCRF credits

### Verification APIs
- `GET /api/verification/certificate/{certificateNumber}` - Verify by certificate number
- `POST /api/verification/bulk` - Bulk verification
- `GET /api/verification/qr/{certificateNumber}` - Generate QR data

Access full API documentation at: `http://localhost:3004/api-docs`

## 🧪 Testing

### Smart Contract Testing
```bash
npx hardhat test
```

### Frontend Testing
```bash
cd admin-website && npm test
cd issuer-website && npm test
cd verification-website && npm test
cd learner-portal && npm test
```

### API Testing
```bash
cd api-services && npm test
```

## 🚀 Deployment

### Smart Contract Deployment
```bash
# Deploy to mainnet
npx hardhat run scripts/deploy.js --network mainnet
```

### Frontend Deployment
```bash
# Build for production
npm run build:admin
npm run build:issuer
npm run build:verify
npm run build:learner

# Deploy to hosting service
npm run deploy
```

### API Deployment
```bash
# Build API
cd api-services && npm run build

# Deploy to cloud service
npm run deploy:api
```

## 📈 Scalability

### Performance Optimizations
- **Bulk Operations**: Process multiple certificates efficiently
- **IPFS Caching**: Optimized metadata retrieval
- **Database Indexing**: Fast query performance
- **CDN Integration**: Global content delivery

### Scaling Strategies
- **Horizontal Scaling**: Multiple API instances
- **Database Sharding**: Distributed data storage
- **Load Balancing**: Traffic distribution
- **Caching**: Redis for session management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Email: support@ncvet.gov.in
- Documentation: [Project Wiki]
- Issues: [GitHub Issues]

## 🎉 Acknowledgments

- NCVET for the challenge statement
- Smart India Hackathon organizers
- Open source community
- Blockchain development community

---

**Built with ❤️ for the Smart India Hackathon 2024**