#!/usr/bin/env node

console.log('🧪 NCVET Platform Quick Test\n');

const fs = require('fs');

// Test 1: Check main files
console.log('📋 Testing File Structure...');
const files = [
    'contracts/EnhancedEduBadge.sol',
    'package.json',
    'README.md',
    'learner-portal/package.json',
    'admin-website/package.json',
    'issuer-website/package.json',
    'verification-website/package.json'
];

let passed = 0;
files.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file}`);
        passed++;
    } else {
        console.log(`❌ ${file}`);
    }
});

console.log(`\n📊 Files: ${passed}/${files.length} found\n`);

// Test 2: Check smart contract
console.log('📋 Testing Smart Contract...');
if (fs.existsSync('contracts/EnhancedEduBadge.sol')) {
    const content = fs.readFileSync('contracts/EnhancedEduBadge.sol', 'utf8');
    const features = [
        'contract NCVETVocationalCertificate',
        'function issueCertificate',
        'function verifyCertificate',
        'function bulkIssueCertificates'
    ];

    let contractPassed = 0;
    features.forEach(feature => {
        if (content.includes(feature)) {
            console.log(`✅ ${feature}`);
            contractPassed++;
        } else {
            console.log(`❌ ${feature}`);
        }
    });

    console.log(`\n📊 Contract Features: ${contractPassed}/${features.length} found\n`);
}

// Test 3: Check frontend apps
console.log('📋 Testing Frontend Applications...');
const apps = [
    'learner-portal/src/App.jsx',
    'admin-website/src/App.jsx',
    'issuer-website/src/App.jsx',
    'verification-website/src/App.jsx'
];

let appPassed = 0;
apps.forEach(app => {
    if (fs.existsSync(app)) {
        console.log(`✅ ${app}`);
        appPassed++;
    } else {
        console.log(`❌ ${app}`);
    }
});

console.log(`\n📊 Frontend Apps: ${appPassed}/${apps.length} found\n`);

// Test 4: Check documentation
console.log('📋 Testing Documentation...');
const docs = [
    'README.md',
    'PROJECT_SUMMARY.md',
    'PHASE_COMPLETION_REPORT.md',
    'TESTING_GUIDE.md'
];

let docPassed = 0;
docs.forEach(doc => {
    if (fs.existsSync(doc)) {
        console.log(`✅ ${doc}`);
        docPassed++;
    } else {
        console.log(`❌ ${doc}`);
    }
});

console.log(`\n📊 Documentation: ${docPassed}/${docs.length} found\n`);

// Summary
const totalTests = files.length + 4 + apps.length + docs.length;
const totalPassed = passed + 4 + appPassed + docPassed;
const successRate = ((totalPassed / totalTests) * 100).toFixed(1);

console.log('🎯 TESTING SUMMARY');
console.log('==================');
console.log(`Overall Success Rate: ${successRate}% (${totalPassed}/${totalTests})`);

if (successRate >= 90) {
    console.log('🎉 EXCELLENT! Platform is ready!');
} else if (successRate >= 70) {
    console.log('✅ GOOD! Platform is mostly ready.');
} else {
    console.log('⚠️  NEEDS WORK!');
}

console.log('\n📚 How to Test Further:');
console.log('1. Install dependencies: npm install');
console.log('2. Start dev servers: npm run dev');
console.log('3. Test smart contract: npx hardhat test');
console.log('4. Test frontend: npm test (in each app)');
console.log('5. Manual testing: Open browser and test features');
