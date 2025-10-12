#!/usr/bin/env node

/**
 * NCVET Platform Testing Demo
 * This script demonstrates how to test the platform components
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 NCVET Platform Testing Demo\n');

// Test 1: Check if all required files exist
console.log('📋 Test 1: File Structure Validation');
const requiredFiles = [
    'contracts/EnhancedEduBadge.sol',
    'package.json',
    'README.md',
    'unified-platform/package.json',
    'learner-portal/package.json',
    'admin-website/package.json',
    'issuer-website/package.json',
    'verification-website/package.json'
];

let fileTestsPassed = 0;
requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file} - EXISTS`);
        fileTestsPassed++;
    } else {
        console.log(`❌ ${file} - MISSING`);
    }
});

console.log(`\n📊 File Structure: ${fileTestsPassed}/${requiredFiles.length} files found\n`);

// Test 2: Check package.json configurations
console.log('📋 Test 2: Package Configuration Validation');
const packageFiles = [
    'package.json',
    'unified-platform/package.json',
    'learner-portal/package.json',
    'admin-website/package.json',
    'issuer-website/package.json',
    'verification-website/package.json'
];

let packageTestsPassed = 0;
packageFiles.forEach(packageFile => {
    if (fs.existsSync(packageFile)) {
        try {
            const pkg = JSON.parse(fs.readFileSync(packageFile, 'utf8'));
            if (pkg.name && pkg.version && pkg.scripts) {
                console.log(`✅ ${packageFile} - Valid configuration`);
                packageTestsPassed++;
            } else {
                console.log(`❌ ${packageFile} - Invalid configuration`);
            }
        } catch (error) {
            console.log(`❌ ${packageFile} - Parse error: ${error.message}`);
        }
    }
});

console.log(`\n📊 Package Configuration: ${packageTestsPassed}/${packageFiles.length} packages valid\n`);

// Test 3: Check smart contract syntax
console.log('📋 Test 3: Smart Contract Validation');
if (fs.existsSync('contracts/EnhancedEduBadge.sol')) {
    try {
        const contractContent = fs.readFileSync('contracts/EnhancedEduBadge.sol', 'utf8');

        // Check for key contract features
        const contractFeatures = [
            'contract NCVETVocationalCertificate',
            'function issueCertificate',
            'function verifyCertificate',
            'function revokeCertificate',
            'function bulkIssueCertificates',
            'mapping.*CertificateInfo',
            'event CertificateIssued',
            'event CertificateVerified'
        ];

        let contractTestsPassed = 0;
        contractFeatures.forEach(feature => {
            const regex = new RegExp(feature, 'i');
            if (regex.test(contractContent)) {
                console.log(`✅ Contract feature: ${feature}`);
                contractTestsPassed++;
            } else {
                console.log(`❌ Contract feature missing: ${feature}`);
            }
        });

        console.log(`\n📊 Smart Contract: ${contractTestsPassed}/${contractFeatures.length} features found\n`);
    } catch (error) {
        console.log(`❌ Smart Contract: Error reading file - ${error.message}\n`);
    }
}

// Test 4: Check frontend components
console.log('📋 Test 4: Frontend Component Validation');
const frontendComponents = [
    'unified-platform/src/App.jsx',
    'unified-platform/src/contexts/AuthContext.jsx',
    'unified-platform/src/contexts/ThemeContext.jsx',
    'learner-portal/src/App.jsx',
    'admin-website/src/App.jsx',
    'issuer-website/src/App.jsx',
    'verification-website/src/App.jsx'
];

let frontendTestsPassed = 0;
frontendComponents.forEach(component => {
    if (fs.existsSync(component)) {
        try {
            const content = fs.readFileSync(component, 'utf8');
            if (content.includes('React') || content.includes('react')) {
                console.log(`✅ ${component} - React component found`);
                frontendTestsPassed++;
            } else {
                console.log(`❌ ${component} - Not a valid React component`);
            }
        } catch (error) {
            console.log(`❌ ${component} - Error reading file - ${error.message}`);
        }
    } else {
        console.log(`❌ ${component} - File not found`);
    }
});

console.log(`\n📊 Frontend Components: ${frontendTestsPassed}/${frontendComponents.length} components found\n`);

// Test 5: Check internationalization
console.log('📋 Test 5: Internationalization Validation');
const i18nFiles = [
    'unified-platform/src/i18n/locales/en.json',
    'unified-platform/src/i18n/locales/hi.json',
    'learner-portal/src/i18n/locales/en.json',
    'learner-portal/src/i18n/locales/hi.json'
];

let i18nTestsPassed = 0;
i18nFiles.forEach(i18nFile => {
    if (fs.existsSync(i18nFile)) {
        try {
            const content = JSON.parse(fs.readFileSync(i18nFile, 'utf8'));
            if (content.welcome && content.auth && content.navigation) {
                console.log(`✅ ${i18nFile} - Valid translation file`);
                i18nTestsPassed++;
            } else {
                console.log(`❌ ${i18nFile} - Invalid translation structure`);
            }
        } catch (error) {
            console.log(`❌ ${i18nFile} - Parse error - ${error.message}`);
        }
    } else {
        console.log(`❌ ${i18nFile} - File not found`);
    }
});

console.log(`\n📊 Internationalization: ${i18nTestsPassed}/${i18nFiles.length} translation files valid\n`);

// Test 6: Check documentation
console.log('📋 Test 6: Documentation Validation');
const docFiles = [
    'README.md',
    'PROJECT_SUMMARY.md',
    'PHASE_COMPLETION_REPORT.md',
    'TESTING_GUIDE.md'
];

let docTestsPassed = 0;
docFiles.forEach(docFile => {
    if (fs.existsSync(docFile)) {
        try {
            const content = fs.readFileSync(docFile, 'utf8');
            if (content.length > 100) { // Basic content check
                console.log(`✅ ${docFile} - Documentation exists`);
                docTestsPassed++;
            } else {
                console.log(`❌ ${docFile} - Documentation too short`);
            }
        } catch (error) {
            console.log(`❌ ${docFile} - Error reading file - ${error.message}`);
        }
    } else {
        console.log(`❌ ${docFile} - File not found`);
    }
});

console.log(`\n📊 Documentation: ${docTestsPassed}/${docFiles.length} documentation files found\n`);

// Summary
console.log('🎯 TESTING SUMMARY');
console.log('==================');
console.log(`File Structure: ${fileTestsPassed}/${requiredFiles.length} ✅`);
console.log(`Package Config: ${packageTestsPassed}/${packageFiles.length} ✅`);
console.log(`Frontend Components: ${frontendTestsPassed}/${frontendComponents.length} ✅`);
console.log(`Internationalization: ${i18nTestsPassed}/${i18nFiles.length} ✅`);
console.log(`Documentation: ${docTestsPassed}/${docFiles.length} ✅`);

const totalTests = requiredFiles.length + packageFiles.length + frontendComponents.length + i18nFiles.length + docFiles.length;
const totalPassed = fileTestsPassed + packageTestsPassed + frontendTestsPassed + i18nTestsPassed + docTestsPassed;
const successRate = ((totalPassed / totalTests) * 100).toFixed(1);

console.log(`\n🏆 Overall Success Rate: ${successRate}% (${totalPassed}/${totalTests})`);

if (successRate >= 90) {
    console.log('🎉 EXCELLENT! Platform is ready for testing and deployment!');
} else if (successRate >= 70) {
    console.log('✅ GOOD! Platform is mostly ready with minor issues to fix.');
} else {
    console.log('⚠️  NEEDS WORK! Platform requires significant fixes before deployment.');
}

console.log('\n📚 Next Steps:');
console.log('1. Run: npm install (in each directory)');
console.log('2. Run: npm run dev (to start development servers)');
console.log('3. Run: npm test (to run unit tests)');
console.log('4. Run: npx hardhat test (to test smart contracts)');
console.log('5. Open browser and test manually');

console.log('\n🧪 Testing Demo Complete!');
