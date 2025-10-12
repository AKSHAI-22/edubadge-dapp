const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Starting NCVET Certificate Platform Deployment...\n");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Deploy the NCVET Vocational Certificate contract
  console.log("\n📄 Deploying NCVETVocationalCertificate contract...");
  const NCVETVocationalCertificate = await ethers.getContractFactory("NCVETVocationalCertificate");
  const ncvetContract = await NCVETVocationalCertificate.deploy(deployer.address);
  await ncvetContract.waitForDeployment();

  const contractAddress = await ncvetContract.getAddress();
  console.log("✅ NCVETVocationalCertificate deployed to:", contractAddress);

  // Verify deployment
  console.log("\n🔍 Verifying deployment...");
  const totalSupply = await ncvetContract.totalSupply();
  console.log("Initial total supply:", totalSupply.toString());

  // Grant initial roles
  console.log("\n👥 Setting up initial roles...");
  const DEFAULT_ADMIN_ROLE = await ncvetContract.DEFAULT_ADMIN_ROLE();
  const ADMIN_ROLE = await ncvetContract.ADMIN_ROLE();
  const ISSUER_ROLE = await ncvetContract.ISSUER_ROLE();
  const VERIFIER_ROLE = await ncvetContract.VERIFIER_ROLE();

  console.log("✅ Roles configured:");
  console.log("- DEFAULT_ADMIN_ROLE:", DEFAULT_ADMIN_ROLE);
  console.log("- ADMIN_ROLE:", ADMIN_ROLE);
  console.log("- ISSUER_ROLE:", ISSUER_ROLE);
  console.log("- VERIFIER_ROLE:", VERIFIER_ROLE);

  // Check if deployer has all roles
  const hasDefaultAdmin = await ncvetContract.hasRole(DEFAULT_ADMIN_ROLE, deployer.address);
  const hasAdmin = await ncvetContract.hasRole(ADMIN_ROLE, deployer.address);
  const hasIssuer = await ncvetContract.hasRole(ISSUER_ROLE, deployer.address);
  const hasVerifier = await ncvetContract.hasRole(VERIFIER_ROLE, deployer.address);

  console.log("\n🔐 Deployer role status:");
  console.log("- DEFAULT_ADMIN:", hasDefaultAdmin);
  console.log("- ADMIN:", hasAdmin);
  console.log("- ISSUER:", hasIssuer);
  console.log("- VERIFIER:", hasVerifier);

  // Get network information
  const network = await ethers.provider.getNetwork();
  const blockNumber = await ethers.provider.getBlockNumber();

  console.log("\n🌐 Network Information:");
  console.log("- Network:", network.name);
  console.log("- Chain ID:", network.chainId.toString());
  console.log("- Block Number:", blockNumber);

  // Save deployment information
  const deploymentInfo = {
    contractAddress: contractAddress,
    deployer: deployer.address,
    network: {
      name: network.name,
      chainId: network.chainId.toString()
    },
    blockNumber: blockNumber,
    deploymentDate: new Date().toISOString(),
    roles: {
      DEFAULT_ADMIN_ROLE: DEFAULT_ADMIN_ROLE,
      ADMIN_ROLE: ADMIN_ROLE,
      ISSUER_ROLE: ISSUER_ROLE,
      VERIFIER_ROLE: VERIFIER_ROLE
    }
  };

  // Write deployment info to file
  const fs = require('fs');
  const path = require('path');
  const deploymentPath = path.join(__dirname, '..', 'deployments');

  if (!fs.existsSync(deploymentPath)) {
    fs.mkdirSync(deploymentPath, { recursive: true });
  }

  const deploymentFile = path.join(deploymentPath, `${network.name}-${network.chainId}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));

  console.log("\n💾 Deployment information saved to:", deploymentFile);

  // Display next steps
  console.log("\n🎉 Deployment completed successfully!");
  console.log("\n📋 Next Steps:");
  console.log("1. Update contract address in all frontend applications:");
  console.log(`   CONTRACT_ADDRESS = "${contractAddress}"`);
  console.log("\n2. Update API services configuration:");
  console.log(`   CONTRACT_ADDRESS=${contractAddress}`);
  console.log("\n3. Verify contract on block explorer:");
  console.log(`   npx hardhat verify --network ${network.name} ${contractAddress} "${deployer.address}"`);
  console.log("\n4. Start the development servers:");
  console.log("   npm run dev:all");
  console.log("\n5. Test the platform functionality");
  console.log("\n🔗 Contract Explorer Links:");

  if (network.chainId === 11155111n) { // Sepolia
    console.log(`   https://sepolia.etherscan.io/address/${contractAddress}`);
  } else if (network.chainId === 1n) { // Mainnet
    console.log(`   https://etherscan.io/address/${contractAddress}`);
  } else {
    console.log(`   Check your network's block explorer for address: ${contractAddress}`);
  }

  console.log("\n📚 Documentation:");
  console.log("   - API Docs: http://localhost:3004/api-docs");
  console.log("   - Admin Portal: http://localhost:3000");
  console.log("   - Issuer Portal: http://localhost:3001");
  console.log("   - Verification Portal: http://localhost:3002");
  console.log("   - Learner Portal: http://localhost:3003");

  return {
    contractAddress,
    deployer: deployer.address,
    network: network.name,
    chainId: network.chainId.toString()
  };
}

// Handle deployment errors
main()
  .then((result) => {
    console.log("\n✅ Deployment script completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });