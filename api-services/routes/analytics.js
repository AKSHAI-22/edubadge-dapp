const express = require('express');
const { ethers } = require('ethers');
const router = express.Router();

// Contract configuration
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x1c19cEEfc65110D7bCA20D5ef0C42801436a255E";
const RPC_URL = process.env.RPC_URL || "https://sepolia.infura.io/v3/YOUR_INFURA_KEY";

// Contract ABI for analytics
const CONTRACT_ABI = [
    "function totalSupply() external view returns (uint256)",
    "function getCertificatesBySector(string memory sector) external view returns (uint256[])",
    "function getCertificatesByProvider(string memory providerCode) external view returns (uint256[])",
    "function getCertificateInfo(uint256 tokenId) external view returns ((address issuedBy, uint256 issueDate, uint256 expiryDate, string certificateNumber, string qualificationName, string qualificationCode, string learnerName, string learnerAadhaar, string learnerMobile, string learnerEmail, string trainingProvider, string trainingProviderCode, string skillSector, string skillLevel, string assessmentDate, string assessmentScore, string assessmentGrade, string creditPoints, string digilockerId, string skillIndiaDigitalId, bool isRevoked, string revocationReason, uint256 revocationDate))",
    "function verifyCertificate(uint256 tokenId) external view returns (bool isValid, string memory reason)"
];

// Initialize provider and contract
const provider = new ethers.JsonRpcProvider(RPC_URL);
const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

/**
 * @swagger
 * /api/analytics/overview:
 *   get:
 *     summary: Get platform overview statistics
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Platform overview statistics
 */
router.get('/overview', async (req, res) => {
    try {
        const totalSupply = await contract.totalSupply();
        const blockNumber = await provider.getBlockNumber();
        const network = await provider.getNetwork();

        // Get sample of certificates for analysis
        const sampleSize = Math.min(100, Number(totalSupply));
        const certificates = [];

        for (let i = 0; i < sampleSize; i++) {
            try {
                const info = await contract.getCertificateInfo(i);
                const verification = await contract.verifyCertificate(i);
                certificates.push({
                    ...info,
                    isValid: verification.isValid
                });
            } catch (error) {
                // Skip non-existent tokens
                continue;
            }
        }

        // Calculate statistics
        const validCertificates = certificates.filter(c => c.isValid && !c.isRevoked);
        const expiredCertificates = certificates.filter(c => c.expiryDate <= Math.floor(Date.now() / 1000));
        const revokedCertificates = certificates.filter(c => c.isRevoked);

        // Skill sector distribution
        const sectorDistribution = {};
        certificates.forEach(cert => {
            sectorDistribution[cert.skillSector] = (sectorDistribution[cert.skillSector] || 0) + 1;
        });

        // Skill level distribution
        const levelDistribution = {};
        certificates.forEach(cert => {
            levelDistribution[cert.skillLevel] = (levelDistribution[cert.skillLevel] || 0) + 1;
        });

        // Training provider distribution
        const providerDistribution = {};
        certificates.forEach(cert => {
            providerDistribution[cert.trainingProvider] = (providerDistribution[cert.trainingProvider] || 0) + 1;
        });

        res.json({
            success: true,
            data: {
                overview: {
                    totalCertificates: totalSupply.toString(),
                    validCertificates: validCertificates.length,
                    expiredCertificates: expiredCertificates.length,
                    revokedCertificates: revokedCertificates.length,
                    sampleSize: sampleSize
                },
                blockchain: {
                    blockNumber: blockNumber,
                    network: network.name,
                    chainId: network.chainId.toString(),
                    contractAddress: CONTRACT_ADDRESS
                },
                distributions: {
                    skillSectors: sectorDistribution,
                    skillLevels: levelDistribution,
                    trainingProviders: providerDistribution
                },
                lastUpdated: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error fetching analytics overview:', error);
        res.status(500).json({
            error: 'Failed to fetch analytics overview',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/analytics/sector/{sector}:
 *   get:
 *     summary: Get analytics for a specific skill sector
 *     tags: [Analytics]
 *     parameters:
 *       - in: path
 *         name: sector
 *         required: true
 *         schema:
 *           type: string
 *         description: Skill sector name
 *     responses:
 *       200:
 *         description: Sector analytics
 */
router.get('/sector/:sector', async (req, res) => {
    try {
        const sector = req.params.sector;
        const certificateIds = await contract.getCertificatesBySector(sector);

        const certificates = [];
        for (const id of certificateIds) {
            try {
                const info = await contract.getCertificateInfo(id);
                const verification = await contract.verifyCertificate(id);
                certificates.push({
                    ...info,
                    isValid: verification.isValid
                });
            } catch (error) {
                continue;
            }
        }

        // Calculate sector-specific statistics
        const validCertificates = certificates.filter(c => c.isValid && !c.isRevoked);
        const expiredCertificates = certificates.filter(c => c.expiryDate <= Math.floor(Date.now() / 1000));
        const revokedCertificates = certificates.filter(c => c.isRevoked);

        // Skill level distribution within sector
        const levelDistribution = {};
        certificates.forEach(cert => {
            levelDistribution[cert.skillLevel] = (levelDistribution[cert.skillLevel] || 0) + 1;
        });

        // Training provider distribution within sector
        const providerDistribution = {};
        certificates.forEach(cert => {
            providerDistribution[cert.trainingProvider] = (providerDistribution[cert.trainingProvider] || 0) + 1;
        });

        // Assessment score analysis
        const scores = certificates
            .filter(c => c.assessmentScore && !isNaN(parseInt(c.assessmentScore)))
            .map(c => parseInt(c.assessmentScore));

        const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        const maxScore = scores.length > 0 ? Math.max(...scores) : 0;
        const minScore = scores.length > 0 ? Math.min(...scores) : 0;

        res.json({
            success: true,
            data: {
                sector: sector,
                overview: {
                    totalCertificates: certificates.length,
                    validCertificates: validCertificates.length,
                    expiredCertificates: expiredCertificates.length,
                    revokedCertificates: revokedCertificates.length
                },
                distributions: {
                    skillLevels: levelDistribution,
                    trainingProviders: providerDistribution
                },
                assessment: {
                    averageScore: Math.round(avgScore * 100) / 100,
                    maxScore: maxScore,
                    minScore: minScore,
                    totalAssessments: scores.length
                },
                lastUpdated: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error fetching sector analytics:', error);
        res.status(500).json({
            error: 'Failed to fetch sector analytics',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/analytics/provider/{providerCode}:
 *   get:
 *     summary: Get analytics for a specific training provider
 *     tags: [Analytics]
 *     parameters:
 *       - in: path
 *         name: providerCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Training provider code
 *     responses:
 *       200:
 *         description: Provider analytics
 */
router.get('/provider/:providerCode', async (req, res) => {
    try {
        const providerCode = req.params.providerCode;
        const certificateIds = await contract.getCertificatesByProvider(providerCode);

        const certificates = [];
        for (const id of certificateIds) {
            try {
                const info = await contract.getCertificateInfo(id);
                const verification = await contract.verifyCertificate(id);
                certificates.push({
                    ...info,
                    isValid: verification.isValid
                });
            } catch (error) {
                continue;
            }
        }

        if (certificates.length === 0) {
            return res.status(404).json({
                error: 'Provider not found',
                message: 'No certificates found for the specified provider'
            });
        }

        // Calculate provider-specific statistics
        const validCertificates = certificates.filter(c => c.isValid && !c.isRevoked);
        const expiredCertificates = certificates.filter(c => c.expiryDate <= Math.floor(Date.now() / 1000));
        const revokedCertificates = certificates.filter(c => c.isRevoked);

        // Skill sector distribution for provider
        const sectorDistribution = {};
        certificates.forEach(cert => {
            sectorDistribution[cert.skillSector] = (sectorDistribution[cert.skillSector] || 0) + 1;
        });

        // Skill level distribution for provider
        const levelDistribution = {};
        certificates.forEach(cert => {
            levelDistribution[cert.skillLevel] = (levelDistribution[cert.skillLevel] || 0) + 1;
        });

        // Assessment performance
        const scores = certificates
            .filter(c => c.assessmentScore && !isNaN(parseInt(c.assessmentScore)))
            .map(c => parseInt(c.assessmentScore));

        const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

        // Monthly issuance trend (last 12 months)
        const monthlyTrend = {};
        const now = new Date();
        for (let i = 0; i < 12; i++) {
            const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthKey = month.toISOString().substring(0, 7);
            monthlyTrend[monthKey] = 0;
        }

        certificates.forEach(cert => {
            const issueDate = new Date(Number(cert.issueDate) * 1000);
            const monthKey = issueDate.toISOString().substring(0, 7);
            if (monthlyTrend.hasOwnProperty(monthKey)) {
                monthlyTrend[monthKey]++;
            }
        });

        res.json({
            success: true,
            data: {
                provider: {
                    code: providerCode,
                    name: certificates[0].trainingProvider
                },
                overview: {
                    totalCertificates: certificates.length,
                    validCertificates: validCertificates.length,
                    expiredCertificates: expiredCertificates.length,
                    revokedCertificates: revokedCertificates.length
                },
                distributions: {
                    skillSectors: sectorDistribution,
                    skillLevels: levelDistribution
                },
                performance: {
                    averageAssessmentScore: Math.round(avgScore * 100) / 100,
                    totalAssessments: scores.length
                },
                trends: {
                    monthlyIssuance: monthlyTrend
                },
                lastUpdated: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error fetching provider analytics:', error);
        res.status(500).json({
            error: 'Failed to fetch provider analytics',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/analytics/trends:
 *   get:
 *     summary: Get platform trends and insights
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [7d, 30d, 90d, 1y]
 *         description: Time period for trends
 *     responses:
 *       200:
 *         description: Platform trends and insights
 */
router.get('/trends', async (req, res) => {
    try {
        const period = req.query.period || '30d';
        const totalSupply = await contract.totalSupply();

        // Get sample of recent certificates
        const sampleSize = Math.min(200, Number(totalSupply));
        const certificates = [];

        for (let i = 0; i < sampleSize; i++) {
            try {
                const info = await contract.getCertificateInfo(i);
                certificates.push(info);
            } catch (error) {
                continue;
            }
        }

        // Calculate time-based trends
        const now = new Date();
        const periodDays = {
            '7d': 7,
            '30d': 30,
            '90d': 90,
            '1y': 365
        }[period] || 30;

        const startDate = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);

        // Daily issuance trend
        const dailyTrend = {};
        for (let i = 0; i < periodDays; i++) {
            const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
            const dateKey = date.toISOString().substring(0, 10);
            dailyTrend[dateKey] = 0;
        }

        certificates.forEach(cert => {
            const issueDate = new Date(Number(cert.issueDate) * 1000);
            if (issueDate >= startDate) {
                const dateKey = issueDate.toISOString().substring(0, 10);
                if (dailyTrend.hasOwnProperty(dateKey)) {
                    dailyTrend[dateKey]++;
                }
            }
        });

        // Top performing sectors
        const sectorPerformance = {};
        certificates.forEach(cert => {
            if (!sectorPerformance[cert.skillSector]) {
                sectorPerformance[cert.skillSector] = {
                    count: 0,
                    totalScore: 0,
                    scores: []
                };
            }
            sectorPerformance[cert.skillSector].count++;
            if (cert.assessmentScore && !isNaN(parseInt(cert.assessmentScore))) {
                const score = parseInt(cert.assessmentScore);
                sectorPerformance[cert.skillSector].totalScore += score;
                sectorPerformance[cert.skillSector].scores.push(score);
            }
        });

        // Calculate average scores
        Object.keys(sectorPerformance).forEach(sector => {
            const data = sectorPerformance[sector];
            data.averageScore = data.scores.length > 0 ?
                Math.round((data.totalScore / data.scores.length) * 100) / 100 : 0;
        });

        // Top sectors by count
        const topSectors = Object.entries(sectorPerformance)
            .sort(([, a], [, b]) => b.count - a.count)
            .slice(0, 10)
            .map(([sector, data]) => ({
                sector,
                certificateCount: data.count,
                averageScore: data.averageScore
            }));

        res.json({
            success: true,
            data: {
                period: period,
                trends: {
                    dailyIssuance: dailyTrend,
                    totalIssued: Object.values(dailyTrend).reduce((a, b) => a + b, 0),
                    averageDaily: Math.round(Object.values(dailyTrend).reduce((a, b) => a + b, 0) / periodDays * 100) / 100
                },
                insights: {
                    topSectors: topSectors,
                    totalSectors: Object.keys(sectorPerformance).length
                },
                lastUpdated: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error fetching trends:', error);
        res.status(500).json({
            error: 'Failed to fetch trends',
            message: error.message
        });
    }
});

module.exports = router;

