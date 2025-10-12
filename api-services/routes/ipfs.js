const express = require('express');
const multer = require('multer');
const { create } = require('ipfs-http-client');
const Joi = require('joi');
const router = express.Router();

// IPFS configuration
const IPFS_URL = process.env.IPFS_URL || 'https://ipfs.infura.io:5001';
const IPFS_PROJECT_ID = process.env.IPFS_PROJECT_ID;
const IPFS_PROJECT_SECRET = process.env.IPFS_PROJECT_SECRET;

// Initialize IPFS client
let ipfs;
try {
    if (IPFS_PROJECT_ID && IPFS_PROJECT_SECRET) {
        ipfs = create({
            url: IPFS_URL,
            headers: {
                authorization: `Basic ${Buffer.from(`${IPFS_PROJECT_ID}:${IPFS_PROJECT_SECRET}`).toString('base64')}`
            }
        });
    } else {
        ipfs = create({ url: IPFS_URL });
    }
} catch (error) {
    console.error('Failed to initialize IPFS client:', error);
}

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
        files: 5 // Maximum 5 files
    },
    fileFilter: (req, file, cb) => {
        // Allow common document and image formats
        const allowedTypes = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'image/gif',
            'text/plain',
            'application/json'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF, images, and text files are allowed.'), false);
        }
    }
});

// Validation schemas
const hashSchema = Joi.string().pattern(/^Qm[a-zA-Z0-9]{44}$/).required();

/**
 * @swagger
 * /api/ipfs/upload:
 *   post:
 *     summary: Upload files to IPFS
 *     tags: [IPFS]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               metadata:
 *                 type: string
 *                 description: JSON metadata for the files
 *     responses:
 *       200:
 *         description: Files uploaded successfully
 *       400:
 *         description: Invalid file or metadata
 *       500:
 *         description: Upload failed
 */
router.post('/upload', upload.array('files', 5), async (req, res) => {
    try {
        if (!ipfs) {
            return res.status(500).json({
                error: 'IPFS service unavailable',
                message: 'IPFS client not initialized'
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                error: 'No files provided',
                message: 'Please upload at least one file'
            });
        }

        const uploadedFiles = [];
        const metadata = req.body.metadata ? JSON.parse(req.body.metadata) : {};

        // Upload each file to IPFS
        for (const file of req.files) {
            try {
                const result = await ipfs.add({
                    path: file.originalname,
                    content: file.buffer
                });

                uploadedFiles.push({
                    originalName: file.originalname,
                    size: file.size,
                    mimetype: file.mimetype,
                    hash: result.cid.toString(),
                    url: `https://ipfs.io/ipfs/${result.cid.toString()}`,
                    gatewayUrl: `https://gateway.pinata.cloud/ipfs/${result.cid.toString()}`
                });
            } catch (error) {
                console.error(`Error uploading file ${file.originalname}:`, error);
                uploadedFiles.push({
                    originalName: file.originalname,
                    error: error.message
                });
            }
        }

        // Upload metadata if provided
        let metadataHash = null;
        if (Object.keys(metadata).length > 0) {
            try {
                const metadataResult = await ipfs.add(JSON.stringify(metadata, null, 2));
                metadataHash = metadataResult.cid.toString();
            } catch (error) {
                console.error('Error uploading metadata:', error);
            }
        }

        res.json({
            success: true,
            data: {
                files: uploadedFiles,
                metadata: metadataHash ? {
                    hash: metadataHash,
                    url: `https://ipfs.io/ipfs/${metadataHash}`,
                    gatewayUrl: `https://gateway.pinata.cloud/ipfs/${metadataHash}`
                } : null,
                uploadDate: new Date().toISOString(),
                totalFiles: uploadedFiles.length,
                successfulUploads: uploadedFiles.filter(f => f.hash).length
            }
        });

    } catch (error) {
        console.error('Error in file upload:', error);
        res.status(500).json({
            error: 'Upload failed',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/ipfs/upload-certificate-metadata:
 *   post:
 *     summary: Upload certificate metadata to IPFS
 *     tags: [IPFS]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - certificateNumber
 *               - qualificationName
 *               - learnerName
 *               - skillSector
 *               - skillLevel
 *               - assessmentScore
 *               - issueDate
 *             properties:
 *               certificateNumber:
 *                 type: string
 *               qualificationName:
 *                 type: string
 *               qualificationCode:
 *                 type: string
 *               learnerName:
 *                 type: string
 *               learnerAadhaar:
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
 *               additionalData:
 *                 type: object
 *     responses:
 *       200:
 *         description: Certificate metadata uploaded successfully
 */
router.post('/upload-certificate-metadata', async (req, res) => {
    try {
        if (!ipfs) {
            return res.status(500).json({
                error: 'IPFS service unavailable',
                message: 'IPFS client not initialized'
            });
        }

        const {
            certificateNumber,
            qualificationName,
            qualificationCode,
            learnerName,
            learnerAadhaar,
            skillSector,
            skillLevel,
            assessmentScore,
            assessmentGrade,
            issueDate,
            trainingProvider,
            additionalData = {}
        } = req.body;

        // Create certificate metadata object
        const certificateMetadata = {
            "@context": [
                "https://www.w3.org/2018/credentials/v1",
                "https://ncvet.gov.in/credentials/v1"
            ],
            "type": ["VerifiableCredential", "NCVETCertificate"],
            "issuer": {
                "id": "did:web:ncvet.gov.in",
                "name": "National Council for Vocational Education and Training"
            },
            "issuanceDate": issueDate,
            "credentialSubject": {
                "id": `did:web:ncvet.gov.in:learner:${learnerAadhaar}`,
                "type": "NCVETLearner",
                "certificateNumber": certificateNumber,
                "qualificationName": qualificationName,
                "qualificationCode": qualificationCode,
                "learnerName": learnerName,
                "learnerAadhaar": learnerAadhaar,
                "skillSector": skillSector,
                "skillLevel": skillLevel,
                "assessmentScore": assessmentScore,
                "assessmentGrade": assessmentGrade,
                "trainingProvider": trainingProvider,
                "additionalData": additionalData
            },
            "credentialStatus": {
                "id": `https://ncvet.gov.in/status/${certificateNumber}`,
                "type": "CredentialStatusList2021",
                "statusListCredential": "https://ncvet.gov.in/status-list",
                "statusListIndex": 0
            },
            "proof": {
                "type": "EthereumEip712Signature2021",
                "created": new Date().toISOString(),
                "verificationMethod": "did:web:ncvet.gov.in#blockchain",
                "proofPurpose": "assertionMethod"
            }
        };

        // Upload metadata to IPFS
        const result = await ipfs.add(JSON.stringify(certificateMetadata, null, 2));

        res.json({
            success: true,
            data: {
                certificateNumber: certificateNumber,
                metadataHash: result.cid.toString(),
                metadataUrl: `https://ipfs.io/ipfs/${result.cid.toString()}`,
                gatewayUrl: `https://gateway.pinata.cloud/ipfs/${result.cid.toString()}`,
                uploadDate: new Date().toISOString(),
                metadata: certificateMetadata
            }
        });

    } catch (error) {
        console.error('Error uploading certificate metadata:', error);
        res.status(500).json({
            error: 'Failed to upload certificate metadata',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/ipfs/retrieve/{hash}:
 *   get:
 *     summary: Retrieve file or data from IPFS
 *     tags: [IPFS]
 *     parameters:
 *       - in: path
 *         name: hash
 *         required: true
 *         schema:
 *           type: string
 *         description: IPFS hash (CID)
 *     responses:
 *       200:
 *         description: File or data retrieved successfully
 *       404:
 *         description: Hash not found
 *       400:
 *         description: Invalid hash format
 */
router.get('/retrieve/:hash', async (req, res) => {
    try {
        if (!ipfs) {
            return res.status(500).json({
                error: 'IPFS service unavailable',
                message: 'IPFS client not initialized'
            });
        }

        const { error, value } = hashSchema.validate(req.params.hash);
        if (error) {
            return res.status(400).json({
                error: 'Invalid IPFS hash',
                message: error.details[0].message
            });
        }

        // Retrieve data from IPFS
        const chunks = [];
        for await (const chunk of ipfs.cat(value)) {
            chunks.push(chunk);
        }

        const data = Buffer.concat(chunks);

        // Try to parse as JSON first
        let parsedData;
        try {
            parsedData = JSON.parse(data.toString());
        } catch (e) {
            // If not JSON, return as binary
            res.setHeader('Content-Type', 'application/octet-stream');
            res.setHeader('Content-Disposition', `attachment; filename="${value}"`);
            return res.send(data);
        }

        res.json({
            success: true,
            data: {
                hash: value,
                type: 'json',
                content: parsedData,
                size: data.length,
                retrievedAt: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error retrieving from IPFS:', error);
        if (error.message.includes('not found')) {
            return res.status(404).json({
                error: 'Hash not found',
                message: 'The specified IPFS hash does not exist or is not accessible'
            });
        }
        res.status(500).json({
            error: 'Failed to retrieve from IPFS',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/ipfs/pin/{hash}:
 *   post:
 *     summary: Pin content to IPFS
 *     tags: [IPFS]
 *     parameters:
 *       - in: path
 *         name: hash
 *         required: true
 *         schema:
 *           type: string
 *         description: IPFS hash (CID) to pin
 *     responses:
 *       200:
 *         description: Content pinned successfully
 */
router.post('/pin/:hash', async (req, res) => {
    try {
        if (!ipfs) {
            return res.status(500).json({
                error: 'IPFS service unavailable',
                message: 'IPFS client not initialized'
            });
        }

        const { error, value } = hashSchema.validate(req.params.hash);
        if (error) {
            return res.status(400).json({
                error: 'Invalid IPFS hash',
                message: error.details[0].message
            });
        }

        // Pin the content
        await ipfs.pin.add(value);

        res.json({
            success: true,
            data: {
                hash: value,
                pinned: true,
                pinnedAt: new Date().toISOString(),
                message: 'Content successfully pinned to IPFS'
            }
        });

    } catch (error) {
        console.error('Error pinning to IPFS:', error);
        res.status(500).json({
            error: 'Failed to pin content',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/ipfs/unpin/{hash}:
 *   delete:
 *     summary: Unpin content from IPFS
 *     tags: [IPFS]
 *     parameters:
 *       - in: path
 *         name: hash
 *         required: true
 *         schema:
 *           type: string
 *         description: IPFS hash (CID) to unpin
 *     responses:
 *       200:
 *         description: Content unpinned successfully
 */
router.delete('/unpin/:hash', async (req, res) => {
    try {
        if (!ipfs) {
            return res.status(500).json({
                error: 'IPFS service unavailable',
                message: 'IPFS client not initialized'
            });
        }

        const { error, value } = hashSchema.validate(req.params.hash);
        if (error) {
            return res.status(400).json({
                error: 'Invalid IPFS hash',
                message: error.details[0].message
            });
        }

        // Unpin the content
        await ipfs.pin.rm(value);

        res.json({
            success: true,
            data: {
                hash: value,
                pinned: false,
                unpinnedAt: new Date().toISOString(),
                message: 'Content successfully unpinned from IPFS'
            }
        });

    } catch (error) {
        console.error('Error unpinning from IPFS:', error);
        res.status(500).json({
            error: 'Failed to unpin content',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/ipfs/status:
 *   get:
 *     summary: Get IPFS service status
 *     tags: [IPFS]
 *     responses:
 *       200:
 *         description: IPFS service status
 */
router.get('/status', async (req, res) => {
    try {
        if (!ipfs) {
            return res.status(500).json({
                success: false,
                error: 'IPFS service unavailable',
                message: 'IPFS client not initialized'
            });
        }

        // Get IPFS node information
        const id = await ipfs.id();
        const version = await ipfs.version();

        res.json({
            success: true,
            data: {
                connected: true,
                nodeId: id.id,
                nodeAddresses: id.addresses,
                version: version.version,
                status: 'healthy',
                lastChecked: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error checking IPFS status:', error);
        res.status(500).json({
            success: false,
            error: 'IPFS service unavailable',
            message: error.message
        });
    }
});

module.exports = router;

