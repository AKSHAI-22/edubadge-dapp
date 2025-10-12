const express = require('express');
const axios = require('axios');
const Joi = require('joi');
const router = express.Router();

// DigiLocker API configuration
const DIGILOCKER_BASE_URL = process.env.DIGILOCKER_BASE_URL || 'https://api.digilocker.gov.in';
const DIGILOCKER_CLIENT_ID = process.env.DIGILOCKER_CLIENT_ID;
const DIGILOCKER_CLIENT_SECRET = process.env.DIGILOCKER_CLIENT_SECRET;

// Validation schemas
const aadhaarSchema = Joi.string().pattern(/^[0-9]{12}$/).required();
const certificateNumberSchema = Joi.string().min(1).max(100).required();

/**
 * @swagger
 * /api/digilocker/sync/{certificateNumber}:
 *   post:
 *     summary: Sync certificate with DigiLocker
 *     tags: [DigiLocker]
 *     parameters:
 *       - in: path
 *         name: certificateNumber
 *         required: true
 *         schema:
 *           type: string
 *         description: NCVET certificate number
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               aadhaarNumber:
 *                 type: string
 *                 pattern: '^[0-9]{12}$'
 *               learnerName:
 *                 type: string
 *               qualificationName:
 *                 type: string
 *               issueDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Certificate synced successfully
 *       400:
 *         description: Invalid request data
 *       500:
 *         description: Sync failed
 */
router.post('/sync/:certificateNumber', async (req, res) => {
    try {
        const { error: certError, value: certNumber } = certificateNumberSchema.validate(req.params.certificateNumber);
        if (certError) {
            return res.status(400).json({
                error: 'Invalid certificate number',
                message: certError.details[0].message
            });
        }

        const { error: aadhaarError, value: aadhaarNumber } = aadhaarSchema.validate(req.body.aadhaarNumber);
        if (aadhaarError) {
            return res.status(400).json({
                error: 'Invalid Aadhaar number',
                message: aadhaarError.details[0].message
            });
        }

        const { learnerName, qualificationName, issueDate } = req.body;

        // Prepare DigiLocker document data
        const documentData = {
            docType: 'NCVET_CERTIFICATE',
            docName: `NCVET Certificate - ${qualificationName}`,
            docNumber: certNumber,
            issuedBy: 'NCVET',
            issuedDate: issueDate,
            validFrom: issueDate,
            validTo: new Date(new Date(issueDate).getTime() + 5 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 years validity
            aadhaarNumber: aadhaarNumber,
            learnerName: learnerName,
            metadata: {
                source: 'NCVET_BLOCKCHAIN',
                blockchainVerified: true,
                immutable: true
            }
        };

        // In a real implementation, you would:
        // 1. Authenticate with DigiLocker API
        // 2. Upload the certificate document
        // 3. Get the DigiLocker document ID
        // 4. Store the mapping in your database

        // Mock response for demonstration
        const mockDigilockerId = `DL_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        res.json({
            success: true,
            data: {
                certificateNumber: certNumber,
                digilockerId: mockDigilockerId,
                status: 'synced',
                syncDate: new Date().toISOString(),
                documentUrl: `${DIGILOCKER_BASE_URL}/documents/${mockDigilockerId}`,
                message: 'Certificate successfully synced with DigiLocker'
            }
        });

    } catch (error) {
        console.error('Error syncing with DigiLocker:', error);
        res.status(500).json({
            error: 'Failed to sync with DigiLocker',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/digilocker/verify/{digilockerId}:
 *   get:
 *     summary: Verify certificate in DigiLocker
 *     tags: [DigiLocker]
 *     parameters:
 *       - in: path
 *         name: digilockerId
 *         required: true
 *         schema:
 *           type: string
 *         description: DigiLocker document ID
 *     responses:
 *       200:
 *         description: Verification result
 *       404:
 *         description: Document not found in DigiLocker
 */
router.get('/verify/:digilockerId', async (req, res) => {
    try {
        const digilockerId = req.params.digilockerId;

        // In a real implementation, you would:
        // 1. Query DigiLocker API for the document
        // 2. Verify the document exists and is valid
        // 3. Cross-reference with blockchain data

        // Mock response for demonstration
        res.json({
            success: true,
            data: {
                digilockerId: digilockerId,
                exists: true,
                valid: true,
                verifiedDate: new Date().toISOString(),
                documentStatus: 'active',
                message: 'Document verified in DigiLocker'
            }
        });

    } catch (error) {
        console.error('Error verifying in DigiLocker:', error);
        res.status(500).json({
            error: 'Failed to verify in DigiLocker',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/digilocker/status/{certificateNumber}:
 *   get:
 *     summary: Get DigiLocker sync status for a certificate
 *     tags: [DigiLocker]
 *     parameters:
 *       - in: path
 *         name: certificateNumber
 *         required: true
 *         schema:
 *           type: string
 *         description: NCVET certificate number
 *     responses:
 *       200:
 *         description: Sync status
 */
router.get('/status/:certificateNumber', async (req, res) => {
    try {
        const { error, value } = certificateNumberSchema.validate(req.params.certificateNumber);
        if (error) {
            return res.status(400).json({
                error: 'Invalid certificate number',
                message: error.details[0].message
            });
        }

        // In a real implementation, you would query your database
        // to check if the certificate has been synced with DigiLocker

        // Mock response for demonstration
        res.json({
            success: true,
            data: {
                certificateNumber: value,
                synced: true,
                digilockerId: `DL_${value}_${Date.now()}`,
                lastSyncDate: new Date().toISOString(),
                status: 'active'
            }
        });

    } catch (error) {
        console.error('Error checking DigiLocker status:', error);
        res.status(500).json({
            error: 'Failed to check DigiLocker status',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/digilocker/unsync/{certificateNumber}:
 *   delete:
 *     summary: Remove certificate from DigiLocker
 *     tags: [DigiLocker]
 *     parameters:
 *       - in: path
 *         name: certificateNumber
 *         required: true
 *         schema:
 *           type: string
 *         description: NCVET certificate number
 *     responses:
 *       200:
 *         description: Certificate removed from DigiLocker
 */
router.delete('/unsync/:certificateNumber', async (req, res) => {
    try {
        const { error, value } = certificateNumberSchema.validate(req.params.certificateNumber);
        if (error) {
            return res.status(400).json({
                error: 'Invalid certificate number',
                message: error.details[0].message
            });
        }

        // In a real implementation, you would:
        // 1. Remove the document from DigiLocker
        // 2. Update your database to reflect the removal

        res.json({
            success: true,
            data: {
                certificateNumber: value,
                status: 'removed',
                removedDate: new Date().toISOString(),
                message: 'Certificate removed from DigiLocker'
            }
        });

    } catch (error) {
        console.error('Error removing from DigiLocker:', error);
        res.status(500).json({
            error: 'Failed to remove from DigiLocker',
            message: error.message
        });
    }
});

module.exports = router;

