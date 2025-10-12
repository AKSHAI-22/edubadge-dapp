const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NCVET Vocational Certificate", function () {
    let ncvetContract;
    let owner;
    let issuer;
    let verifier;
    let learner;

    beforeEach(async function () {
        [owner, issuer, verifier, learner] = await ethers.getSigners();

        const NCVETContract = await ethers.getContractFactory("NCVETVocationalCertificate");
        ncvetContract = await NCVETContract.deploy(owner.address);
        await ncvetContract.waitForDeployment();
    });

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await ncvetContract.owner()).to.equal(owner.address);
        });

        it("Should have correct name and symbol", async function () {
            expect(await ncvetContract.name()).to.equal("NCVET Vocational Certificate");
            expect(await ncvetContract.symbol()).to.equal("NCVET");
        });

        it("Should grant initial roles to owner", async function () {
            const ADMIN_ROLE = await ncvetContract.ADMIN_ROLE();
            const ISSUER_ROLE = await ncvetContract.ISSUER_ROLE();
            const VERIFIER_ROLE = await ncvetContract.VERIFIER_ROLE();

            expect(await ncvetContract.hasRole(ADMIN_ROLE, owner.address)).to.be.true;
            expect(await ncvetContract.hasRole(ISSUER_ROLE, owner.address)).to.be.true;
            expect(await ncvetContract.hasRole(VERIFIER_ROLE, owner.address)).to.be.true;
        });
    });

    describe("Certificate Issuance", function () {
        it("Should issue a certificate successfully", async function () {
            const certificateData = {
                ipfsHash: "QmTestHash123",
                certificateNumber: "NCVET-IT-L4-24-000001",
                qualificationName: "Data Analytics",
                qualificationCode: "IT_DA_L4",
                learnerName: "John Doe",
                learnerAadhaar: "123456789012",
                learnerMobile: "9876543210",
                learnerEmail: "john@example.com",
                trainingProvider: "ABC Institute",
                trainingProviderCode: "ABC001",
                skillSector: "IT",
                skillLevel: "Level 4",
                assessmentDate: "2024-01-15",
                assessmentScore: "85",
                assessmentGrade: "A",
                creditPoints: "40",
                expiryDate: Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60, // 1 year from now
                digilockerId: "",
                skillIndiaDigitalId: ""
            };

            await expect(ncvetContract.issueCertificate(
                learner.address,
                certificateData.ipfsHash,
                certificateData.certificateNumber,
                certificateData.qualificationName,
                certificateData.qualificationCode,
                certificateData.learnerName,
                certificateData.learnerAadhaar,
                certificateData.learnerMobile,
                certificateData.learnerEmail,
                certificateData.trainingProvider,
                certificateData.trainingProviderCode,
                certificateData.skillSector,
                certificateData.skillLevel,
                certificateData.assessmentDate,
                certificateData.assessmentScore,
                certificateData.assessmentGrade,
                certificateData.creditPoints,
                certificateData.expiryDate,
                certificateData.digilockerId,
                certificateData.skillIndiaDigitalId
            )).to.emit(ncvetContract, "CertificateIssued");

            expect(await ncvetContract.balanceOf(learner.address)).to.equal(1);
            expect(await ncvetContract.ownerOf(0)).to.equal(learner.address);
        });

        it("Should prevent duplicate certificate numbers", async function () {
            const certificateData = {
                ipfsHash: "QmTestHash123",
                certificateNumber: "NCVET-IT-L4-24-000001",
                qualificationName: "Data Analytics",
                qualificationCode: "IT_DA_L4",
                learnerName: "John Doe",
                learnerAadhaar: "123456789012",
                learnerMobile: "9876543210",
                learnerEmail: "john@example.com",
                trainingProvider: "ABC Institute",
                trainingProviderCode: "ABC001",
                skillSector: "IT",
                skillLevel: "Level 4",
                assessmentDate: "2024-01-15",
                assessmentScore: "85",
                assessmentGrade: "A",
                creditPoints: "40",
                expiryDate: Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60,
                digilockerId: "",
                skillIndiaDigitalId: ""
            };

            // Issue first certificate
            await ncvetContract.issueCertificate(
                learner.address,
                certificateData.ipfsHash,
                certificateData.certificateNumber,
                certificateData.qualificationName,
                certificateData.qualificationCode,
                certificateData.learnerName,
                certificateData.learnerAadhaar,
                certificateData.learnerMobile,
                certificateData.learnerEmail,
                certificateData.trainingProvider,
                certificateData.trainingProviderCode,
                certificateData.skillSector,
                certificateData.skillLevel,
                certificateData.assessmentDate,
                certificateData.assessmentScore,
                certificateData.assessmentGrade,
                certificateData.creditPoints,
                certificateData.expiryDate,
                certificateData.digilockerId,
                certificateData.skillIndiaDigitalId
            );

            // Try to issue second certificate with same number
            await expect(ncvetContract.issueCertificate(
                learner.address,
                certificateData.ipfsHash,
                certificateData.certificateNumber,
                certificateData.qualificationName,
                certificateData.qualificationCode,
                certificateData.learnerName,
                certificateData.learnerAadhaar,
                certificateData.learnerMobile,
                certificateData.learnerEmail,
                certificateData.trainingProvider,
                certificateData.trainingProviderCode,
                certificateData.skillSector,
                certificateData.skillLevel,
                certificateData.assessmentDate,
                certificateData.assessmentScore,
                certificateData.assessmentGrade,
                certificateData.creditPoints,
                certificateData.expiryDate,
                certificateData.digilockerId,
                certificateData.skillIndiaDigitalId
            )).to.be.revertedWithCustomError(ncvetContract, "CertificateNumberAlreadyExists");
        });
    });

    describe("Certificate Verification", function () {
        beforeEach(async function () {
            // Issue a certificate first
            const certificateData = {
                ipfsHash: "QmTestHash123",
                certificateNumber: "NCVET-IT-L4-24-000001",
                qualificationName: "Data Analytics",
                qualificationCode: "IT_DA_L4",
                learnerName: "John Doe",
                learnerAadhaar: "123456789012",
                learnerMobile: "9876543210",
                learnerEmail: "john@example.com",
                trainingProvider: "ABC Institute",
                trainingProviderCode: "ABC001",
                skillSector: "IT",
                skillLevel: "Level 4",
                assessmentDate: "2024-01-15",
                assessmentScore: "85",
                assessmentGrade: "A",
                creditPoints: "40",
                expiryDate: Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60,
                digilockerId: "",
                skillIndiaDigitalId: ""
            };

            await ncvetContract.issueCertificate(
                learner.address,
                certificateData.ipfsHash,
                certificateData.certificateNumber,
                certificateData.qualificationName,
                certificateData.qualificationCode,
                certificateData.learnerName,
                certificateData.learnerAadhaar,
                certificateData.learnerMobile,
                certificateData.learnerEmail,
                certificateData.trainingProvider,
                certificateData.trainingProviderCode,
                certificateData.skillSector,
                certificateData.skillLevel,
                certificateData.assessmentDate,
                certificateData.assessmentScore,
                certificateData.assessmentGrade,
                certificateData.creditPoints,
                certificateData.expiryDate,
                certificateData.digilockerId,
                certificateData.skillIndiaDigitalId
            );
        });

        it("Should verify a valid certificate", async function () {
            const isValid = await ncvetContract.verifyCertificate(0);
            expect(isValid).to.be.true;
        });

        it("Should return false for non-existent certificate", async function () {
            const isValid = await ncvetContract.verifyCertificate(999);
            expect(isValid).to.be.false;
        });
    });

    describe("Role Management", function () {
        it("Should allow admin to grant issuer role", async function () {
            const ISSUER_ROLE = await ncvetContract.ISSUER_ROLE();

            await ncvetContract.grantIssuerRole(issuer.address);
            expect(await ncvetContract.hasRole(ISSUER_ROLE, issuer.address)).to.be.true;
        });

        it("Should allow admin to grant verifier role", async function () {
            const VERIFIER_ROLE = await ncvetContract.VERIFIER_ROLE();

            await ncvetContract.grantVerifierRole(verifier.address);
            expect(await ncvetContract.hasRole(VERIFIER_ROLE, verifier.address)).to.be.true;
        });

        it("Should prevent non-admin from granting roles", async function () {
            await expect(
                ncvetContract.connect(issuer).grantIssuerRole(verifier.address)
            ).to.be.reverted;
        });
    });

    describe("Soulbound Token", function () {
        beforeEach(async function () {
            // Issue a certificate first
            const certificateData = {
                ipfsHash: "QmTestHash123",
                certificateNumber: "NCVET-IT-L4-24-000001",
                qualificationName: "Data Analytics",
                qualificationCode: "IT_DA_L4",
                learnerName: "John Doe",
                learnerAadhaar: "123456789012",
                learnerMobile: "9876543210",
                learnerEmail: "john@example.com",
                trainingProvider: "ABC Institute",
                trainingProviderCode: "ABC001",
                skillSector: "IT",
                skillLevel: "Level 4",
                assessmentDate: "2024-01-15",
                assessmentScore: "85",
                assessmentGrade: "A",
                creditPoints: "40",
                expiryDate: Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60,
                digilockerId: "",
                skillIndiaDigitalId: ""
            };

            await ncvetContract.issueCertificate(
                learner.address,
                certificateData.ipfsHash,
                certificateData.certificateNumber,
                certificateData.qualificationName,
                certificateData.qualificationCode,
                certificateData.learnerName,
                certificateData.learnerAadhaar,
                certificateData.learnerMobile,
                certificateData.learnerEmail,
                certificateData.trainingProvider,
                certificateData.trainingProviderCode,
                certificateData.skillSector,
                certificateData.skillLevel,
                certificateData.assessmentDate,
                certificateData.assessmentScore,
                certificateData.assessmentGrade,
                certificateData.creditPoints,
                certificateData.expiryDate,
                certificateData.digilockerId,
                certificateData.skillIndiaDigitalId
            );
        });

        it("Should prevent certificate transfer", async function () {
            await expect(
                ncvetContract.connect(learner).transferFrom(learner.address, verifier.address, 0)
            ).to.be.revertedWithCustomError(ncvetContract, "SoulboundTokenNonTransferable");
        });

        it("Should prevent certificate approval", async function () {
            await expect(
                ncvetContract.connect(learner).approve(verifier.address, 0)
            ).to.be.revertedWithCustomError(ncvetContract, "SoulboundTokenNonTransferable");
        });
    });
});
