// scripts/deploy.js
const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying EnhancedEduBadge contract...");
  
  const [deployer] = await hre.ethers.getSigners();
  console.log("📌 Deployer:", deployer.address);
  
  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("💰 Balance:", hre.ethers.formatEther(balance), "ETH");
  
  console.log("📦 Compiling & Deploying EnhancedEduBadge...");
  
  // Make sure this matches your contract name exactly
  const EduBadge = await hre.ethers.getContractFactory("EnhancedEduBadge");
  const eduBadge = await EduBadge.deploy(deployer.address);
  
  await eduBadge.waitForDeployment();
  const address = await eduBadge.getAddress();
  
  console.log("✅ EnhancedEduBadge deployed to:", address);
}

main().catch((error) => {
  console.error("💥 Deployment failed:", error);
  process.exitCode = 1;
});