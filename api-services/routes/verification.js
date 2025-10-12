const express = require('express');
const { ethers } = require('ethers');
const Joi = require('joi');
const router = express.Router();

// Contract configuration
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x1c19cEEfc65110D7bCA20D5ef0C42801436a255E";
const RPC_URL = process.env.RPC_URL || "https://sepolia.infura.io/v3/YOUR_INFURA_KEY";

// Contract ABI for verification
const CONTRACT_ABI = [
    "function getCertificateByNumber(string memory certificateNumber) external view returns (uint256 tokenId, bool found)",
    "function getCertificateInfo(uint256 tokenId) external view returns ((address issuedBy, uint256 issueDate, uint256 expiryDate, string certificateNumber, string qualificationName, string qualificationCode, string learnerName, string learnerAadhaar, string learnerMobile, string learnerEmail, string trainingProvider, string trainingProviderCode, string skillSector, string skillLevel, string assessmentDate, string assessmentScore, string assessmentGrade, string creditPoints, string digilockerId, string skillIndiaDigitalId, bool isRevoked, string revocationReason, uint256 revocationDate))",
    "function verifyCertificate(uint256 tokenId) external view returns (bool isValid, string memory reason)",
    "function tokenURI(uint256 tokenId) external view returns (string memory)",
    "function ownerOf(uint256 tokenId) external view returns (address)"
];

// Initialize provider and contract
const provider = new ethers.JsonRpcProvider(RPC_URL);
const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

// Validation schemas
const certificateNumberSchema = Joi.string().min(1).max(100).required();
const tokenIdSchema = Joi.number().integer().min(0).required();

/**
 * @swagger
 * /api/verification/certificate/{certificateNumber}:
 *   get:
 *     summary: Verify certificate by certificate number
 *     tags: [Verification]
 *     parameters:
 *       - in: path
 *         name: certificateNumber
 *         required: true
 *         schema:
 *           type: string
 *         description: NCVET certificate number
 *     responses:
 *       200:
 *         description: Certificate verification result
 *       404:
 *         description: Certificate not found
 *       400:
 *         description: Invalid certificate number
 */
router.get('/certificate/:certificateNumber', async (req, res) => {
    try {
        const { error, value } = certificateNumberSchema.validate(req.params.certificateNumber);
        if (error) {
            return res.status(400).json({
                error: 'Invalid certificate number',
                message: error.details[0].message
            });
        }

        // Find certificate by number
        const [tokenId, found] = await contract.getCertificateByNumber(value);

        if (!found) {
            return res.status(404).json({
                success: false,
                error: 'Certificate not found',
                message: 'No certificate found with the specified certificate number',
                certificateNumber: value
            });
        }

        // Get certificate details
        const info = await contract.getCertificateInfo(tokenId);
        const verification = await contract.verifyCertificate(tokenId);
        const tokenURI = await contract.tokenURI(tokenId);
        const owner = await contract.ownerOf(tokenId);

        // Determine certificate status
        let status = 'valid';
        let statusMessage = 'Certificate is valid and verified on blockchain';

        if (info.isRevoked) {
            status = 'revoked';
            statusMessage = `Certificate has been revoked: ${info.revocationReason}`;
        } else if (info.expiryDate <= Math.floor(Date.now() / 1000)) {
            status = 'expired';
            statusMessage = 'Certificate has expired';
        }

        res.json({
            success: true,
            data: {
                certificateNumber: value,
                tokenId: tokenId.toString(),
                status: status,
                statusMessage: statusMessage,
                verification: {
                    isValid: verification.isValid,
                    reason: verification.reason,
                    verifiedOn: new Date().toISOString(),
                    blockchainVerified: true
                },
                certificate: {
                    qualificationName: info.qualificationName,
                    qualificationCode: info.qualificationCode,
                    learnerName: info.learnerName,
                    skillSector: info.skillSector,
                    skillLevel: info.skillLevel,
                    assessmentScore: info.assessmentScore,
                    assessmentGrade: info.assessmentGrade,
                    creditPoints: info.creditPoints,
                    trainingProvider: info.trainingProvider,
                    trainingProviderCode: info.trainingProviderCode,
                    issuedBy: info.issuedBy,
                    issueDate: new Date(Number(info.issueDate) * 1000).toISOString(),
                    expiryDate: new Date(Number(info.expiryDate) * 1000).toISOString(),
                    owner: owner,
                    tokenURI: tokenURI
                },
                integrations: {
                    digilockerId: info.digilockerId,
                    skillIndiaDigitalId: info.skillIndiaDigitalId
                }
            }
        });

    } catch (error) {
        console.error('Error verifying certificate:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to verify certificate',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/verification/token/{tokenId}:
 *   get:
 *     summary: Verify certificate by token ID
 *     tags: [Verification]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Certificate token ID
 *     responses:
 *       200:
 *         description: Certificate verification result
 *       404:
 *         description: Certificate not found
 */
router.get('/token/:tokenId', async (req, res) => {
    try {
        const { error, value } = tokenIdSchema.validate(parseInt(req.params.tokenId));
        if (error) {
            return res.status(400).json({
                error: 'Invalid token ID',
                message: error.details[0].message
            });
        }

        // Get certificate details
        const info = await contract.getCertificateInfo(value);
        const verification = await contract.verifyCertificate(value);
        const tokenURI = await contract.tokenURI(value);
        const owner = await contract.ownerOf(value);

        // Determine certificate status
        let status = 'valid';
        let statusMessage = 'Certificate is valid and verified on blockchain';

        if (info.isRevoked) {
            status = 'revoked';
            statusMessage = `Certificate has been revoked: ${info.revocationReason}`;
        } else if (info.expiryDate <= Math.floor(Date.now() / 1000)) {
            status = 'expired';
            statusMessage = 'Certificate has expired';
        }

        res.json({
            success: true,
            data: {
                tokenId: value.toString(),
                certificateNumber: info.certificateNumber,
                status: status,
                statusMessage: statusMessage,
                verification: {
                    isValid: verification.isValid,
                    reason: verification.reason,
                    verifiedOn: new Date().toISOString(),
                    blockchainVerified: true
                },
                certificate: {
                    qualificationName: info.qualificationName,
                    qualificationCode: info.qualificationCode,
                    learnerName: info.learnerName,
                    skillSector: info.skillSector,
                    skillLevel: info.skillLevel,
                    assessmentScore: info.assessmentScore,
                    assessmentGrade: info.assessmentGrade,
                    creditPoints: info.creditPoints,
                    trainingProvider: info.trainingProvider,
                    trainingProviderCode: info.trainingProviderCode,
                    issuedBy: info.issuedBy,
                    issueDate: new Date(Number(info.issueDate) * 1000).toISOString(),
                    expiryDate: new Date(Number(info.expiryDate) * 1000).toISOString(),
                    owner: owner,
                    tokenURI: tokenURI
                },
                integrations: {
                    digilockerId: info.digilockerId,
                    skillIndiaDigitalId: info.skillIndiaDigitalId
                }
            }
        });

    } catch (error) {
        console.error('Error verifying certificate by token ID:', error);
        if (error.message.includes('ERC721: invalid token ID')) {
            return res.status(404).json({
                success: false,
                error: 'Certificate not found',
                message: 'The specified certificate does not exist'
            });
        }
        res.status(500).json({
            success: false,
            error: 'Failed to verify certificate',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/verification/bulk:
 *   post:
 *     summary: Verify multiple certificates
 *     tags: [Verification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               certificateNumbers:
 *                 type: array
 *                 items:
 *                   type: string
 *                 maxItems: 50
 *               tokenIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 maxItems: 50
 *     responses:
 *       200:
 *         description: Bulk verification results
 *       400:
 *         description: Invalid request data
 */
router.post('/bulk', async (req, res) => {
    try {
        const { certificateNumbers = [], tokenIds = [] } = req.body;

        if (certificateNumbers.length === 0 && tokenIds.length === 0) {
            return res.status(400).json({
                error: 'No certificates to verify',
                message: 'Please provide either certificate numbers or token IDs'
            });
        }

        if (certificateNumbers.length > 50 || tokenIds.length > 50) {
            return res.status(400).json({
                error: 'Too many certificates',
                message: 'Maximum 50 certificates can be verified at once'
            });
        }

        const results = [];
        const errors = [];

        // Verify by certificate numbers
        for (const certNumber of certificateNumbers) {
            try {
                const [tokenId, found] = await contract.getCertificateByNumber(certNumber);

                if (!found) {
                    errors.push({
                        certificateNumber: certNumber,
                        error: 'Certificate not found'
                    });
                    continue;
                }

                const info = await contract.getCertificateInfo(tokenId);
                const verification = await contract.verifyCertificate(tokenId);
                const owner = await contract.ownerOf(tokenId);

                let status = 'valid';
                if (info.isRevoked) {
                    status = 'revoked';
                } else if (info.expiryDate <= Math.floor(Date.now() / 1000)) {
                    status = 'expired';
                }

                results.push({
                    certificateNumber: certNumber,
                    tokenId: tokenId.toString(),
                    status: status,
                    isValid: verification.isValid,
                    learnerName: info.learnerName,
                    qualificationName: info.qualificationName,
                    skillSector: info.skillSector,
                    owner: owner
                });
            } catch (error) {
                errors.push({
                    certificateNumber: certNumber,
                    error: error.message
                });
            }
        }

        // Verify by token IDs
        for (const tokenId of tokenIds) {
            try {
                const info = await contract.getCertificateInfo(tokenId);
                const verification = await contract.verifyCertificate(tokenId);
                const owner = await contract.ownerOf(tokenId);

                let status = 'valid';
                if (info.isRevoked) {
                    status = 'revoked';
                } else if (info.expiryDate <= Math.floor(Date.now() / 1000)) {
                    status = 'expired';
                }

                results.push({
                    certificateNumber: info.certificateNumber,
                    tokenId: tokenId.toString(),
                    status: status,
                    isValid: verification.isValid,
                    learnerName: info.learnerName,
                    qualificationName: info.qualificationName,
                    skillSector: info.skillSector,
                    owner: owner
                });
            } catch (error) {
                errors.push({
                    tokenId: tokenId.toString(),
                    error: error.message
                });
            }
        }

        res.json({
            success: true,
            data: {
                results: results,
                errors: errors,
                summary: {
                    total: certificateNumbers.length + tokenIds.length,
                    verified: results.length,
                    failed: errors.length,
                    valid: results.filter(r => r.status === 'valid').length,
                    expired: results.filter(r => r.status === 'expired').length,
                    revoked: results.filter(r => r.status === 'revoked').length
                },
                verifiedOn: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error in bulk verification:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to perform bulk verification',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/verification/qr/{certificateNumber}:
 *   get:
 *     summary: Generate QR code data for certificate verification
 *     tags: [Verification]
 *     parameters:
 *       - in: path
 *         name: certificateNumber
 *         required: true
 *         schema:
 *           type: string
 *         description: NCVET certificate number
 *     responses:
 *       200:
 *         description: QR code data for verification
 */
router.get('/qr/:certificateNumber', async (req, res) => {
    try {
        const { error, value } = certificateNumberSchema.validate(req.params.certificateNumber);
        if (error) {
            return res.status(400).json({
                error: 'Invalid certificate number',
                message: error.details[0].message
            });
        }

        // Find certificate by number
        const [tokenId, found] = await contract.getCertificateByNumber(value);

        if (!found) {
            return res.status(404).json({
                error: 'Certificate not found',
                message: 'No certificate found with the specified certificate number'
            });
        }

        // Get basic certificate info for QR code
        const info = await contract.getCertificateInfo(tokenId);
        const verification = await contract.verifyCertificate(tokenId);

        const qrData = {
            certificateNumber: value,
            tokenId: tokenId.toString(),
            verificationUrl: `${req.protocol}://${req.get('host')}/api/verification/certificate/${value}`,
            learnerName: info.learnerName,
            qualificationName: info.qualificationName,
            skillSector: info.skillSector,
            isValid: verification.isValid,
            issueDate: new Date(Number(info.issueDate) * 1000).toISOString(),
            blockchainVerified: true,
            generatedOn: new Date().toISOString()
        };

        res.json({
            success: true,
            data: {
                qrData: qrData,
                qrString: JSON.stringify(qrData),
                verificationUrl: qrData.verificationUrl
            }
        });

    } catch (error) {
        console.error('Error generating QR data:', error);
        res.status(500).json({
            error: 'Failed to generate QR data',
            message: error.message
        });
    }
});

module.exports = router;

