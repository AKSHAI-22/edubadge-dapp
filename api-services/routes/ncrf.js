const express = require('express');
const axios = require('axios');
const Joi = require('joi');
const router = express.Router();

// NCRF (National Credit Framework) API configuration
const NCRF_BASE_URL = process.env.NCRF_BASE_URL || 'https://api.ncrf.gov.in';
const NCRF_API_KEY = process.env.NCRF_API_KEY;

// Validation schemas
const aadhaarSchema = Joi.string().pattern(/^[0-9]{12}$/).required();
const certificateNumberSchema = Joi.string().min(1).max(100).required();
const creditPointsSchema = Joi.number().min(0).max(1000).required();

/**
 * @swagger
 * /api/ncrf/calculate-credits:
 *   post:
 *     summary: Calculate NCRF credit points for a qualification
 *     tags: [NCRF]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qualificationName
 *               - qualificationCode
 *               - skillLevel
 *               - skillSector
 *               - assessmentScore
 *               - trainingHours
 *             properties:
 *               qualificationName:
 *                 type: string
 *               qualificationCode:
 *                 type: string
 *               skillLevel:
 *                 type: string
 *               skillSector:
 *                 type: string
 *               assessmentScore:
 *                 type: string
 *               trainingHours:
 *                 type: number
 *               practicalHours:
 *                 type: number
 *               theoryHours:
 *                 type: number
 *     responses:
 *       200:
 *         description: Credit points calculated successfully
 *       400:
 *         description: Invalid request data
 */
router.post('/calculate-credits', async (req, res) => {
    try {
        const {
            qualificationName,
            qualificationCode,
            skillLevel,
            skillSector,
            assessmentScore,
            trainingHours,
            practicalHours,
            theoryHours
        } = req.body;

        // NCRF credit calculation logic
        // This is a simplified version - actual NCRF calculation is more complex
        let baseCredits = 0;

        // Base credits by skill level
        const levelCredits = {
            'Level 1': 10,
            'Level 2': 20,
            'Level 3': 30,
            'Level 4': 40,
            'Level 5': 50
        };

        baseCredits = levelCredits[skillLevel] || 20;

        // Adjust based on assessment score
        const score = parseInt(assessmentScore);
        let scoreMultiplier = 1.0;

        if (score >= 90) scoreMultiplier = 1.2;
        else if (score >= 80) scoreMultiplier = 1.1;
        else if (score >= 70) scoreMultiplier = 1.0;
        else if (score >= 60) scoreMultiplier = 0.9;
        else scoreMultiplier = 0.8;

        // Adjust based on training hours
        const hoursMultiplier = Math.min(trainingHours / 100, 1.5); // Max 1.5x for 150+ hours

        const calculatedCredits = Math.round(baseCredits * scoreMultiplier * hoursMultiplier);

        // In a real implementation, you would:
        // 1. Query NCRF API for official credit calculation
        // 2. Apply sector-specific multipliers
        // 3. Consider practical vs theory hours ratio
        // 4. Apply any special rules for the qualification

        res.json({
            success: true,
            data: {
                qualificationName: qualificationName,
                qualificationCode: qualificationCode,
                skillLevel: skillLevel,
                skillSector: skillSector,
                assessmentScore: assessmentScore,
                trainingHours: trainingHours,
                practicalHours: practicalHours || 0,
                theoryHours: theoryHours || 0,
                calculatedCredits: calculatedCredits,
                calculationMethod: 'NCRF_Standard',
                calculationDate: new Date().toISOString(),
                breakdown: {
                    baseCredits: baseCredits,
                    scoreMultiplier: scoreMultiplier,
                    hoursMultiplier: hoursMultiplier,
                    finalCredits: calculatedCredits
                }
            }
        });

    } catch (error) {
        console.error('Error calculating NCRF credits:', error);
        res.status(500).json({
            error: 'Failed to calculate NCRF credits',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/ncrf/register-credits:
 *   post:
 *     summary: Register credit points with NCRF
 *     tags: [NCRF]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - aadhaarNumber
 *               - certificateNumber
 *               - qualificationName
 *               - qualificationCode
 *               - creditPoints
 *               - skillLevel
 *               - skillSector
 *             properties:
 *               aadhaarNumber:
 *                 type: string
 *                 pattern: '^[0-9]{12}$'
 *               certificateNumber:
 *                 type: string
 *               qualificationName:
 *                 type: string
 *               qualificationCode:
 *                 type: string
 *               creditPoints:
 *                 type: number
 *               skillLevel:
 *                 type: string
 *               skillSector:
 *                 type: string
 *               issueDate:
 *                 type: string
 *                 format: date
 *               trainingProvider:
 *                 type: string
 *     responses:
 *       200:
 *         description: Credits registered successfully
 */
router.post('/register-credits', async (req, res) => {
    try {
        const { error: aadhaarError, value: aadhaarNumber } = aadhaarSchema.validate(req.body.aadhaarNumber);
        if (aadhaarError) {
            return res.status(400).json({
                error: 'Invalid Aadhaar number',
                message: aadhaarError.details[0].message
            });
        }

        const { error: creditError, value: creditPoints } = creditPointsSchema.validate(req.body.creditPoints);
        if (creditError) {
            return res.status(400).json({
                error: 'Invalid credit points',
                message: creditError.details[0].message
            });
        }

        const {
            certificateNumber,
            qualificationName,
            qualificationCode,
            skillLevel,
            skillSector,
            issueDate,
            trainingProvider
        } = req.body;

        // Prepare credit registration data
        const creditData = {
            aadhaarNumber: aadhaarNumber,
            certificateNumber: certificateNumber,
            qualificationName: qualificationName,
            qualificationCode: qualificationCode,
            creditPoints: creditPoints,
            skillLevel: skillLevel,
            skillSector: skillSector,
            issueDate: issueDate,
            trainingProvider: trainingProvider,
            source: 'NCVET_BLOCKCHAIN',
            registrationDate: new Date().toISOString()
        };

        // In a real implementation, you would:
        // 1. Authenticate with NCRF API
        // 2. Register the credit points
        // 3. Get the NCRF transaction ID
        // 4. Store the mapping in your database

        // Mock response for demonstration
        const mockNcrfId = `NCRF_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        res.json({
            success: true,
            data: {
                ncrfTransactionId: mockNcrfId,
                aadhaarNumber: aadhaarNumber,
                certificateNumber: certificateNumber,
                qualificationName: qualificationName,
                creditPoints: creditPoints,
                skillLevel: skillLevel,
                skillSector: skillSector,
                registrationDate: new Date().toISOString(),
                status: 'registered',
                creditBankUrl: `${NCRF_BASE_URL}/credit-bank/${aadhaarNumber}`,
                message: 'Credit points successfully registered with NCRF'
            }
        });

    } catch (error) {
        console.error('Error registering credits with NCRF:', error);
        res.status(500).json({
            error: 'Failed to register credits with NCRF',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/ncrf/credit-bank/{aadhaarNumber}:
 *   get:
 *     summary: Get credit bank for a learner
 *     tags: [NCRF]
 *     parameters:
 *       - in: path
 *         name: aadhaarNumber
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9]{12}$'
 *         description: Aadhaar number
 *     responses:
 *       200:
 *         description: Credit bank data
 *       400:
 *         description: Invalid Aadhaar number
 */
router.get('/credit-bank/:aadhaarNumber', async (req, res) => {
    try {
        const { error, value } = aadhaarSchema.validate(req.params.aadhaarNumber);
        if (error) {
            return res.status(400).json({
                error: 'Invalid Aadhaar number',
                message: error.details[0].message
            });
        }

        // In a real implementation, you would:
        // 1. Query NCRF API for the credit bank
        // 2. Return the complete credit portfolio

        // Mock response for demonstration
        res.json({
            success: true,
            data: {
                aadhaarNumber: value,
                totalCredits: 120,
                skillSectors: ['IT', 'Healthcare', 'Manufacturing'],
                creditBreakdown: {
                    'IT': 60,
                    'Healthcare': 30,
                    'Manufacturing': 30
                },
                qualifications: [
                    {
                        certificateNumber: 'NCVET001',
                        qualificationName: 'Data Analytics',
                        qualificationCode: 'IT_DA_L4',
                        skillSector: 'IT',
                        skillLevel: 'Level 4',
                        creditPoints: 40,
                        issueDate: '2024-01-15',
                        trainingProvider: 'ABC Training Institute'
                    },
                    {
                        certificateNumber: 'NCVET002',
                        qualificationName: 'Digital Marketing',
                        qualificationCode: 'IT_DM_L3',
                        skillSector: 'IT',
                        skillLevel: 'Level 3',
                        creditPoints: 20,
                        issueDate: '2024-02-01',
                        trainingProvider: 'XYZ Academy'
                    }
                ],
                creditHistory: [
                    {
                        date: '2024-01-15',
                        qualification: 'Data Analytics',
                        credits: 40,
                        type: 'earned'
                    },
                    {
                        date: '2024-02-01',
                        qualification: 'Digital Marketing',
                        credits: 20,
                        type: 'earned'
                    }
                ],
                lastUpdated: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error fetching credit bank:', error);
        res.status(500).json({
            error: 'Failed to fetch credit bank',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/ncrf/credit-transfer:
 *   post:
 *     summary: Transfer credits between institutions
 *     tags: [NCRF]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fromInstitution
 *               - toInstitution
 *               - aadhaarNumber
 *               - creditPoints
 *               - qualificationCode
 *             properties:
 *               fromInstitution:
 *                 type: string
 *               toInstitution:
 *                 type: string
 *               aadhaarNumber:
 *                 type: string
 *                 pattern: '^[0-9]{12}$'
 *               creditPoints:
 *                 type: number
 *               qualificationCode:
 *                 type: string
 *               transferReason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Credit transfer initiated
 */
router.post('/credit-transfer', async (req, res) => {
    try {
        const { error: aadhaarError, value: aadhaarNumber } = aadhaarSchema.validate(req.body.aadhaarNumber);
        if (aadhaarError) {
            return res.status(400).json({
                error: 'Invalid Aadhaar number',
                message: aadhaarError.details[0].message
            });
        }

        const { error: creditError, value: creditPoints } = creditPointsSchema.validate(req.body.creditPoints);
        if (creditError) {
            return res.status(400).json({
                error: 'Invalid credit points',
                message: creditError.details[0].message
            });
        }

        const {
            fromInstitution,
            toInstitution,
            qualificationCode,
            transferReason
        } = req.body;

        // In a real implementation, you would:
        // 1. Validate the transfer request
        // 2. Check credit availability
        // 3. Initiate the transfer with NCRF
        // 4. Update both institutions' records

        // Mock response for demonstration
        const mockTransferId = `TRANSFER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        res.json({
            success: true,
            data: {
                transferId: mockTransferId,
                aadhaarNumber: aadhaarNumber,
                fromInstitution: fromInstitution,
                toInstitution: toInstitution,
                qualificationCode: qualificationCode,
                creditPoints: creditPoints,
                transferReason: transferReason,
                status: 'initiated',
                initiatedDate: new Date().toISOString(),
                estimatedCompletionDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
                message: 'Credit transfer initiated successfully'
            }
        });

    } catch (error) {
        console.error('Error initiating credit transfer:', error);
        res.status(500).json({
            error: 'Failed to initiate credit transfer',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/ncrf/verify-credits/{aadhaarNumber}:
 *   get:
 *     summary: Verify credit points for a learner
 *     tags: [NCRF]
 *     parameters:
 *       - in: path
 *         name: aadhaarNumber
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9]{12}$'
 *         description: Aadhaar number
 *     responses:
 *       200:
 *         description: Credit verification result
 */
router.get('/verify-credits/:aadhaarNumber', async (req, res) => {
    try {
        const { error, value } = aadhaarSchema.validate(req.params.aadhaarNumber);
        if (error) {
            return res.status(400).json({
                error: 'Invalid Aadhaar number',
                message: error.details[0].message
            });
        }

        // In a real implementation, you would:
        // 1. Query NCRF API for credit verification
        // 2. Cross-reference with blockchain data
        // 3. Return verification status

        // Mock response for demonstration
        res.json({
            success: true,
            data: {
                aadhaarNumber: value,
                totalCredits: 120,
                verified: true,
                verificationDate: new Date().toISOString(),
                creditSources: [
                    {
                        source: 'NCVET_BLOCKCHAIN',
                        credits: 60,
                        verified: true
                    },
                    {
                        source: 'OTHER_INSTITUTIONS',
                        credits: 60,
                        verified: true
                    }
                ],
                status: 'verified',
                message: 'Credit points verified successfully'
            }
        });

    } catch (error) {
        console.error('Error verifying credits:', error);
        res.status(500).json({
            error: 'Failed to verify credits',
            message: error.message
        });
    }
});

module.exports = router;

