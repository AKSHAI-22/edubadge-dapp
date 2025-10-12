const express = require('express');
const axios = require('axios');
const Joi = require('joi');
const router = express.Router();

// Skill India Digital API configuration
const SKILL_INDIA_BASE_URL = process.env.SKILL_INDIA_BASE_URL || 'https://api.skillindiadigital.gov.in';
const SKILL_INDIA_API_KEY = process.env.SKILL_INDIA_API_KEY;

// Validation schemas
const aadhaarSchema = Joi.string().pattern(/^[0-9]{12}$/).required();
const certificateNumberSchema = Joi.string().min(1).max(100).required();
const mobileSchema = Joi.string().pattern(/^[6-9][0-9]{9}$/).required();

/**
 * @swagger
 * /api/skill-india/register:
 *   post:
 *     summary: Register learner with Skill India Digital
 *     tags: [Skill India Digital]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - aadhaarNumber
 *               - mobileNumber
 *               - learnerName
 *               - email
 *             properties:
 *               aadhaarNumber:
 *                 type: string
 *                 pattern: '^[0-9]{12}$'
 *               mobileNumber:
 *                 type: string
 *                 pattern: '^[6-9][0-9]{9}$'
 *               learnerName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               gender:
 *                 type: string
 *                 enum: [M, F, O]
 *               state:
 *                 type: string
 *               district:
 *                 type: string
 *     responses:
 *       200:
 *         description: Learner registered successfully
 *       400:
 *         description: Invalid request data
 *       500:
 *         description: Registration failed
 */
router.post('/register', async (req, res) => {
    try {
        const { error: aadhaarError, value: aadhaarNumber } = aadhaarSchema.validate(req.body.aadhaarNumber);
        if (aadhaarError) {
            return res.status(400).json({
                error: 'Invalid Aadhaar number',
                message: aadhaarError.details[0].message
            });
        }

        const { error: mobileError, value: mobileNumber } = mobileSchema.validate(req.body.mobileNumber);
        if (mobileError) {
            return res.status(400).json({
                error: 'Invalid mobile number',
                message: mobileError.details[0].message
            });
        }

        const { learnerName, email, dateOfBirth, gender, state, district } = req.body;

        // Prepare Skill India Digital registration data
        const registrationData = {
            aadhaarNumber: aadhaarNumber,
            mobileNumber: mobileNumber,
            learnerName: learnerName,
            email: email,
            dateOfBirth: dateOfBirth,
            gender: gender,
            state: state,
            district: district,
            registrationSource: 'NCVET_BLOCKCHAIN',
            timestamp: new Date().toISOString()
        };

        // In a real implementation, you would:
        // 1. Authenticate with Skill India Digital API
        // 2. Register the learner
        // 3. Get the Skill India Digital ID
        // 4. Store the mapping in your database

        // Mock response for demonstration
        const mockSkillIndiaId = `SID_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        res.json({
            success: true,
            data: {
                skillIndiaDigitalId: mockSkillIndiaId,
                aadhaarNumber: aadhaarNumber,
                mobileNumber: mobileNumber,
                learnerName: learnerName,
                registrationDate: new Date().toISOString(),
                status: 'registered',
                profileUrl: `${SKILL_INDIA_BASE_URL}/profile/${mockSkillIndiaId}`,
                message: 'Learner successfully registered with Skill India Digital'
            }
        });

    } catch (error) {
        console.error('Error registering with Skill India Digital:', error);
        res.status(500).json({
            error: 'Failed to register with Skill India Digital',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/skill-india/sync-certificate:
 *   post:
 *     summary: Sync certificate with Skill India Digital
 *     tags: [Skill India Digital]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - skillIndiaDigitalId
 *               - certificateNumber
 *               - qualificationName
 *               - skillSector
 *               - skillLevel
 *               - assessmentScore
 *               - issueDate
 *             properties:
 *               skillIndiaDigitalId:
 *                 type: string
 *               certificateNumber:
 *                 type: string
 *               qualificationName:
 *                 type: string
 *               qualificationCode:
 *                 type: string
 *               skillSector:
 *                 type: string
 *               skillLevel:
 *                 type: string
 *               assessmentScore:
 *                 type: string
 *               assessmentGrade:
 *                 type: string
 *               issueDate:
 *                 type: string
 *                 format: date
 *               trainingProvider:
 *                 type: string
 *     responses:
 *       200:
 *         description: Certificate synced successfully
 */
router.post('/sync-certificate', async (req, res) => {
    try {
        const {
            skillIndiaDigitalId,
            certificateNumber,
            qualificationName,
            qualificationCode,
            skillSector,
            skillLevel,
            assessmentScore,
            assessmentGrade,
            issueDate,
            trainingProvider
        } = req.body;

        // Prepare certificate data for Skill India Digital
        const certificateData = {
            skillIndiaDigitalId: skillIndiaDigitalId,
            certificateNumber: certificateNumber,
            qualificationName: qualificationName,
            qualificationCode: qualificationCode,
            skillSector: skillSector,
            skillLevel: skillLevel,
            assessmentScore: assessmentScore,
            assessmentGrade: assessmentGrade,
            issueDate: issueDate,
            trainingProvider: trainingProvider,
            source: 'NCVET_BLOCKCHAIN',
            blockchainVerified: true,
            syncDate: new Date().toISOString()
        };

        // In a real implementation, you would:
        // 1. Authenticate with Skill India Digital API
        // 2. Add the certificate to the learner's profile
        // 3. Update the skill portfolio
        // 4. Store the sync status in your database

        res.json({
            success: true,
            data: {
                skillIndiaDigitalId: skillIndiaDigitalId,
                certificateNumber: certificateNumber,
                qualificationName: qualificationName,
                skillSector: skillSector,
                skillLevel: skillLevel,
                status: 'synced',
                syncDate: new Date().toISOString(),
                message: 'Certificate successfully synced with Skill India Digital'
            }
        });

    } catch (error) {
        console.error('Error syncing certificate with Skill India Digital:', error);
        res.status(500).json({
            error: 'Failed to sync certificate with Skill India Digital',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/skill-india/profile/{skillIndiaDigitalId}:
 *   get:
 *     summary: Get learner profile from Skill India Digital
 *     tags: [Skill India Digital]
 *     parameters:
 *       - in: path
 *         name: skillIndiaDigitalId
 *         required: true
 *         schema:
 *           type: string
 *         description: Skill India Digital ID
 *     responses:
 *       200:
 *         description: Learner profile data
 *       404:
 *         description: Profile not found
 */
router.get('/profile/:skillIndiaDigitalId', async (req, res) => {
    try {
        const skillIndiaDigitalId = req.params.skillIndiaDigitalId;

        // In a real implementation, you would:
        // 1. Query Skill India Digital API for the profile
        // 2. Return the complete profile data

        // Mock response for demonstration
        res.json({
            success: true,
            data: {
                skillIndiaDigitalId: skillIndiaDigitalId,
                learnerName: 'John Doe',
                aadhaarNumber: '123456789012',
                mobileNumber: '9876543210',
                email: 'john.doe@example.com',
                dateOfBirth: '1995-01-01',
                gender: 'M',
                state: 'Karnataka',
                district: 'Bangalore',
                registrationDate: '2024-01-01T00:00:00.000Z',
                certificates: [
                    {
                        certificateNumber: 'NCVET001',
                        qualificationName: 'Data Analytics',
                        skillSector: 'IT',
                        skillLevel: 'Level 4',
                        assessmentScore: '85',
                        assessmentGrade: 'A',
                        issueDate: '2024-01-15',
                        status: 'active'
                    }
                ],
                skillPortfolio: {
                    totalCertificates: 1,
                    skillSectors: ['IT'],
                    highestSkillLevel: 'Level 4',
                    lastUpdated: new Date().toISOString()
                }
            }
        });

    } catch (error) {
        console.error('Error fetching Skill India Digital profile:', error);
        res.status(500).json({
            error: 'Failed to fetch profile from Skill India Digital',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/skill-india/verify/{skillIndiaDigitalId}:
 *   get:
 *     summary: Verify learner in Skill India Digital
 *     tags: [Skill India Digital]
 *     parameters:
 *       - in: path
 *         name: skillIndiaDigitalId
 *         required: true
 *         schema:
 *           type: string
 *         description: Skill India Digital ID
 *     responses:
 *       200:
 *         description: Verification result
 */
router.get('/verify/:skillIndiaDigitalId', async (req, res) => {
    try {
        const skillIndiaDigitalId = req.params.skillIndiaDigitalId;

        // In a real implementation, you would:
        // 1. Query Skill India Digital API for verification
        // 2. Return verification status

        // Mock response for demonstration
        res.json({
            success: true,
            data: {
                skillIndiaDigitalId: skillIndiaDigitalId,
                exists: true,
                verified: true,
                verificationDate: new Date().toISOString(),
                status: 'active',
                message: 'Learner verified in Skill India Digital'
            }
        });

    } catch (error) {
        console.error('Error verifying in Skill India Digital:', error);
        res.status(500).json({
            error: 'Failed to verify in Skill India Digital',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/skill-india/skill-portfolio/{skillIndiaDigitalId}:
 *   get:
 *     summary: Get skill portfolio from Skill India Digital
 *     tags: [Skill India Digital]
 *     parameters:
 *       - in: path
 *         name: skillIndiaDigitalId
 *         required: true
 *         schema:
 *           type: string
 *         description: Skill India Digital ID
 *     responses:
 *       200:
 *         description: Skill portfolio data
 */
router.get('/skill-portfolio/:skillIndiaDigitalId', async (req, res) => {
    try {
        const skillIndiaDigitalId = req.params.skillIndiaDigitalId;

        // Mock response for demonstration
        res.json({
            success: true,
            data: {
                skillIndiaDigitalId: skillIndiaDigitalId,
                totalCertificates: 1,
                skillSectors: ['IT'],
                skillLevels: ['Level 4'],
                certificates: [
                    {
                        certificateNumber: 'NCVET001',
                        qualificationName: 'Data Analytics',
                        skillSector: 'IT',
                        skillLevel: 'Level 4',
                        assessmentScore: '85',
                        assessmentGrade: 'A',
                        issueDate: '2024-01-15',
                        blockchainVerified: true
                    }
                ],
                skillMatrix: {
                    'IT': {
                        'Data Analytics': 'Level 4',
                        'Programming': 'Level 3'
                    }
                },
                lastUpdated: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error fetching skill portfolio:', error);
        res.status(500).json({
            error: 'Failed to fetch skill portfolio',
            message: error.message
        });
    }
});

module.exports = router;

