const express = require('express');
const { ethers } = require('ethers');
const Joi = require('joi');
const router = express.Router();

// Contract configuration
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x1c19cEEfc65110D7bCA20D5ef0C42801436a255E";
const RPC_URL = process.env.RPC_URL || "https://sepolia.infura.io/v3/YOUR_INFURA_KEY";

// Contract ABI (simplified for API)
const CONTRACT_ABI = [
    "function getCertificatesOf(address owner) external view returns (uint256[])",
    "function getCertificateInfo(uint256 tokenId) external view returns ((address issuedBy, uint256 issueDate, uint256 expiryDate, string certificateNumber, string qualificationName, string qualificationCode, string learnerName, string learnerAadhaar, string learnerMobile, string learnerEmail, string trainingProvider, string trainingProviderCode, string skillSector, string skillLevel, string assessmentDate, string assessmentScore, string assessmentGrade, string creditPoints, string digilockerId, string skillIndiaDigitalId, bool isRevoked, string revocationReason, uint256 revocationDate))",
    "function verifyCertificate(uint256 tokenId) external view returns (bool isValid, string memory reason)",
    "function tokenURI(uint256 tokenId) external view returns (string memory)",
    "function balanceOf(address owner) external view returns (uint256)",
    "function ownerOf(uint256 tokenId) external view returns (address)",
    "function getCertificatesBySector(string memory sector) external view returns (uint256[])",
    "function getCertificatesByProvider(string memory providerCode) external view returns (uint256[])",
    "function getCertificateByNumber(string memory certificateNumber) external view returns (uint256 tokenId, bool found)",
    "function isCertificateNumberUsed(string memory certificateNumber) external view returns (bool)",
    "function totalSupply() external view returns (uint256)"
];

// Initialize provider and contract
const provider = new ethers.JsonRpcProvider(RPC_URL);
const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

// Validation schemas
const addressSchema = Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required();
const tokenIdSchema = Joi.number().integer().min(0).required();
const certificateNumberSchema = Joi.string().min(1).max(100).required();

/**
 * @swagger
 * /api/blockchain/certificates/{address}:
 *   get:
 *     summary: Get all certificates for an address
 *     tags: [Blockchain]
 *     parameters:
 *       - in: path
 *         name: address
 *         required: true
 *         schema:
 *           type: string
 *         description: Ethereum wallet address
 *     responses:
 *       200:
 *         description: List of certificates
 *       400:
 *         description: Invalid address format
 *       500:
 *         description: Internal server error
 */
router.get('/certificates/:address', async (req, res) => {
    try {
        const { error, value } = addressSchema.validate(req.params.address);
        if (error) {
            return res.status(400).json({
                error: 'Invalid address format',
                message: error.details[0].message
            });
        }

        const certificateIds = await contract.getCertificatesOf(value);
        const certificates = [];

        for (const id of certificateIds) {
            const info = await contract.getCertificateInfo(id);
            const verification = await contract.verifyCertificate(id);
            const tokenURI = await contract.tokenURI(id);

            certificates.push({
                id: id.toString(),
                ...info,
                isValid: verification.isValid,
                verificationReason: verification.reason,
                tokenURI: tokenURI
            });
        }

        res.json({
            success: true,
            data: certificates,
            count: certificates.length
        });
    } catch (error) {
        console.error('Error fetching certificates:', error);
        res.status(500).json({
            error: 'Failed to fetch certificates',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/blockchain/certificate/{tokenId}:
 *   get:
 *     summary: Get certificate details by token ID
 *     tags: [Blockchain]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Certificate token ID
 *     responses:
 *       200:
 *         description: Certificate details
 *       400:
 *         description: Invalid token ID
 *       404:
 *         description: Certificate not found
 */
router.get('/certificate/:tokenId', async (req, res) => {
    try {
        const { error, value } = tokenIdSchema.validate(parseInt(req.params.tokenId));
        if (error) {
            return res.status(400).json({
                error: 'Invalid token ID',
                message: error.details[0].message
            });
        }

        const info = await contract.getCertificateInfo(value);
        const verification = await contract.verifyCertificate(value);
        const tokenURI = await contract.tokenURI(value);

        res.json({
            success: true,
            data: {
                id: value.toString(),
                ...info,
                isValid: verification.isValid,
                verificationReason: verification.reason,
                tokenURI: tokenURI
            }
        });
    } catch (error) {
        console.error('Error fetching certificate:', error);
        if (error.message.includes('ERC721: invalid token ID')) {
            return res.status(404).json({
                error: 'Certificate not found',
                message: 'The specified certificate does not exist'
            });
        }
        res.status(500).json({
            error: 'Failed to fetch certificate',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/blockchain/verify/{tokenId}:
 *   get:
 *     summary: Verify certificate validity
 *     tags: [Blockchain]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Certificate token ID
 *     responses:
 *       200:
 *         description: Verification result
 */
router.get('/verify/:tokenId', async (req, res) => {
    try {
        const { error, value } = tokenIdSchema.validate(parseInt(req.params.tokenId));
        if (error) {
            return res.status(400).json({
                error: 'Invalid token ID',
                message: error.details[0].message
            });
        }

        const verification = await contract.verifyCertificate(value);
        const info = await contract.getCertificateInfo(value);

        res.json({
            success: true,
            data: {
                tokenId: value,
                isValid: verification.isValid,
                reason: verification.reason,
                certificateNumber: info.certificateNumber,
                qualificationName: info.qualificationName,
                learnerName: info.learnerName,
                issuedBy: info.issuedBy,
                issueDate: info.issueDate,
                expiryDate: info.expiryDate,
                isRevoked: info.isRevoked
            }
        });
    } catch (error) {
        console.error('Error verifying certificate:', error);
        res.status(500).json({
            error: 'Failed to verify certificate',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/blockchain/certificate-number/{certificateNumber}:
 *   get:
 *     summary: Get certificate by certificate number
 *     tags: [Blockchain]
 *     parameters:
 *       - in: path
 *         name: certificateNumber
 *         required: true
 *         schema:
 *           type: string
 *         description: NCVET certificate number
 *     responses:
 *       200:
 *         description: Certificate details
 *       404:
 *         description: Certificate not found
 */
router.get('/certificate-number/:certificateNumber', async (req, res) => {
    try {
        const { error, value } = certificateNumberSchema.validate(req.params.certificateNumber);
        if (error) {
            return res.status(400).json({
                error: 'Invalid certificate number',
                message: error.details[0].message
            });
        }

        const [tokenId, found] = await contract.getCertificateByNumber(value);

        if (!found) {
            return res.status(404).json({
                error: 'Certificate not found',
                message: 'No certificate found with the specified certificate number'
            });
        }

        const info = await contract.getCertificateInfo(tokenId);
        const verification = await contract.verifyCertificate(tokenId);
        const tokenURI = await contract.tokenURI(tokenId);

        res.json({
            success: true,
            data: {
                id: tokenId.toString(),
                ...info,
                isValid: verification.isValid,
                verificationReason: verification.reason,
                tokenURI: tokenURI
            }
        });
    } catch (error) {
        console.error('Error fetching certificate by number:', error);
        res.status(500).json({
            error: 'Failed to fetch certificate',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/blockchain/sector/{sector}:
 *   get:
 *     summary: Get certificates by skill sector
 *     tags: [Blockchain]
 *     parameters:
 *       - in: path
 *         name: sector
 *         required: true
 *         schema:
 *           type: string
 *         description: Skill sector name
 *     responses:
 *       200:
 *         description: List of certificates in the sector
 */
router.get('/sector/:sector', async (req, res) => {
    try {
        const sector = req.params.sector;
        const certificateIds = await contract.getCertificatesBySector(sector);
        const certificates = [];

        for (const id of certificateIds) {
            const info = await contract.getCertificateInfo(id);
            const verification = await contract.verifyCertificate(id);
            const tokenURI = await contract.tokenURI(id);

            certificates.push({
                id: id.toString(),
                ...info,
                isValid: verification.isValid,
                verificationReason: verification.reason,
                tokenURI: tokenURI
            });
        }

        res.json({
            success: true,
            data: certificates,
            count: certificates.length,
            sector: sector
        });
    } catch (error) {
        console.error('Error fetching certificates by sector:', error);
        res.status(500).json({
            error: 'Failed to fetch certificates',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/blockchain/provider/{providerCode}:
 *   get:
 *     summary: Get certificates by training provider
 *     tags: [Blockchain]
 *     parameters:
 *       - in: path
 *         name: providerCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Training provider code
 *     responses:
 *       200:
 *         description: List of certificates from the provider
 */
router.get('/provider/:providerCode', async (req, res) => {
    try {
        const providerCode = req.params.providerCode;
        const certificateIds = await contract.getCertificatesByProvider(providerCode);
        const certificates = [];

        for (const id of certificateIds) {
            const info = await contract.getCertificateInfo(id);
            const verification = await contract.verifyCertificate(id);
            const tokenURI = await contract.tokenURI(id);

            certificates.push({
                id: id.toString(),
                ...info,
                isValid: verification.isValid,
                verificationReason: verification.reason,
                tokenURI: tokenURI
            });
        }

        res.json({
            success: true,
            data: certificates,
            count: certificates.length,
            providerCode: providerCode
        });
    } catch (error) {
        console.error('Error fetching certificates by provider:', error);
        res.status(500).json({
            error: 'Failed to fetch certificates',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/blockchain/stats:
 *   get:
 *     summary: Get blockchain statistics
 *     tags: [Blockchain]
 *     responses:
 *       200:
 *         description: Blockchain statistics
 */
router.get('/stats', async (req, res) => {
    try {
        const totalSupply = await contract.totalSupply();
        const blockNumber = await provider.getBlockNumber();
        const network = await provider.getNetwork();

        res.json({
            success: true,
            data: {
                totalCertificates: totalSupply.toString(),
                blockNumber: blockNumber,
                network: {
                    name: network.name,
                    chainId: network.chainId.toString()
                },
                contractAddress: CONTRACT_ADDRESS,
                lastUpdated: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Error fetching blockchain stats:', error);
        res.status(500).json({
            error: 'Failed to fetch blockchain statistics',
            message: error.message
        });
    }
});

module.exports = router;

