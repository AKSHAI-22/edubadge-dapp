// Data Privacy Compliance Service
// Implements Indian IT Act 2000, IT Rules 2021, and GDPR compliance

import CryptoJS from 'crypto-js';

// Privacy compliance configuration
export const PRIVACY_CONFIG = {
    // Data retention periods (in days)
    RETENTION_PERIODS: {
        CERTIFICATE_DATA: 2555, // 7 years
        AUDIT_LOGS: 1095, // 3 years
        USER_SESSIONS: 30, // 30 days
        TEMP_DATA: 7 // 7 days
    },

    // Encryption settings
    ENCRYPTION: {
        ALGORITHM: 'AES-256-GCM',
        KEY_SIZE: 256,
        IV_SIZE: 128
    },

    // Consent management
    CONSENT_TYPES: {
        DATA_PROCESSING: 'data_processing',
        DATA_SHARING: 'data_sharing',
        MARKETING: 'marketing',
        ANALYTICS: 'analytics',
        COOKIES: 'cookies'
    },

    // Data categories
    DATA_CATEGORIES: {
        PERSONAL: 'personal',
        SENSITIVE: 'sensitive',
        FINANCIAL: 'financial',
        BIOMETRIC: 'biometric',
        HEALTH: 'health'
    }
};

// Data classification based on Indian IT Act
export const DATA_CLASSIFICATION = {
    'AADHAAR_NUMBER': {
        category: 'sensitive',
        level: 'high',
        encryption: true,
        retention: 2555,
        consent: true,
        purpose: 'identity_verification'
    },
    'MOBILE_NUMBER': {
        category: 'personal',
        level: 'medium',
        encryption: true,
        retention: 1095,
        consent: true,
        purpose: 'communication'
    },
    'EMAIL_ADDRESS': {
        category: 'personal',
        level: 'medium',
        encryption: false,
        retention: 1095,
        consent: true,
        purpose: 'communication'
    },
    'CERTIFICATE_DATA': {
        category: 'personal',
        level: 'high',
        encryption: true,
        retention: 2555,
        consent: true,
        purpose: 'certification'
    },
    'ASSESSMENT_SCORES': {
        category: 'personal',
        level: 'medium',
        encryption: true,
        retention: 1095,
        consent: true,
        purpose: 'evaluation'
    },
    'BANKING_DETAILS': {
        category: 'financial',
        level: 'high',
        encryption: true,
        retention: 2555,
        consent: true,
        purpose: 'payment_processing'
    }
};

// Encryption utilities
export class EncryptionService {
    constructor(secretKey) {
        this.secretKey = secretKey || process.env.REACT_APP_ENCRYPTION_KEY || 'default-key';
    }

    // Encrypt sensitive data
    encrypt(data) {
        try {
            const jsonString = JSON.stringify(data);
            const encrypted = CryptoJS.AES.encrypt(jsonString, this.secretKey).toString();
            return encrypted;
        } catch (error) {
            console.error('Encryption error:', error);
            throw new Error('Failed to encrypt data');
        }
    }

    // Decrypt sensitive data
    decrypt(encryptedData) {
        try {
            const bytes = CryptoJS.AES.decrypt(encryptedData, this.secretKey);
            const decrypted = bytes.toString(CryptoJS.enc.Utf8);
            return JSON.parse(decrypted);
        } catch (error) {
            console.error('Decryption error:', error);
            throw new Error('Failed to decrypt data');
        }
    }

    // Hash data for integrity verification
    hash(data) {
        return CryptoJS.SHA256(data).toString();
    }

    // Generate secure random token
    generateToken(length = 32) {
        return CryptoJS.lib.WordArray.random(length).toString();
    }
}

// Consent management
export class ConsentManager {
    constructor() {
        this.consents = this.loadConsents();
    }

    // Load consents from localStorage
    loadConsents() {
        try {
            const stored = localStorage.getItem('privacy_consents');
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Error loading consents:', error);
            return {};
        }
    }

    // Save consents to localStorage
    saveConsents() {
        try {
            localStorage.setItem('privacy_consents', JSON.stringify(this.consents));
        } catch (error) {
            console.error('Error saving consents:', error);
        }
    }

    // Grant consent
    grantConsent(type, purpose, dataCategories = []) {
        this.consents[type] = {
            granted: true,
            timestamp: new Date().toISOString(),
            purpose,
            dataCategories,
            version: '1.0'
        };
        this.saveConsents();
    }

    // Revoke consent
    revokeConsent(type) {
        this.consents[type] = {
            granted: false,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };
        this.saveConsents();
    }

    // Check if consent is granted
    hasConsent(type) {
        return this.consents[type]?.granted === true;
    }

    // Get all consents
    getAllConsents() {
        return this.consents;
    }

    // Clear all consents
    clearAllConsents() {
        this.consents = {};
        this.saveConsents();
    }
}

// Data anonymization
export class DataAnonymizer {
    // Anonymize personal data
    static anonymize(data, fields = []) {
        const anonymized = { ...data };

        fields.forEach(field => {
            if (anonymized[field]) {
                anonymized[field] = this.maskData(anonymized[field]);
            }
        });

        return anonymized;
    }

    // Mask sensitive data
    static maskData(data) {
        if (typeof data === 'string') {
            if (data.length <= 4) {
                return '*'.repeat(data.length);
            }
            return data.substring(0, 2) + '*'.repeat(data.length - 4) + data.substring(data.length - 2);
        }
        return data;
    }

    // Pseudonymize data
    static pseudonymize(data, salt = '') {
        return CryptoJS.SHA256(data + salt).toString().substring(0, 16);
    }
}

// Audit logging
export class AuditLogger {
    constructor() {
        this.logs = [];
    }

    // Log data access
    logDataAccess(userId, dataType, action, details = {}) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            userId,
            dataType,
            action,
            details,
            ipAddress: this.getClientIP(),
            userAgent: navigator.userAgent,
            sessionId: this.getSessionId()
        };

        this.logs.push(logEntry);
        this.saveLogs();
    }

    // Log consent changes
    logConsentChange(userId, consentType, action, previousState) {
        this.logDataAccess(userId, 'consent', action, {
            consentType,
            previousState,
            newState: action === 'granted'
        });
    }

    // Log data deletion
    logDataDeletion(userId, dataType, recordId) {
        this.logDataAccess(userId, dataType, 'delete', {
            recordId,
            reason: 'user_request'
        });
    }

    // Get audit logs
    getAuditLogs(userId = null, dataType = null, limit = 100) {
        let filteredLogs = this.logs;

        if (userId) {
            filteredLogs = filteredLogs.filter(log => log.userId === userId);
        }

        if (dataType) {
            filteredLogs = filteredLogs.filter(log => log.dataType === dataType);
        }

        return filteredLogs.slice(-limit);
    }

    // Save logs to localStorage (in production, this would go to a secure server)
    saveLogs() {
        try {
            const recentLogs = this.logs.slice(-1000); // Keep only last 1000 logs
            localStorage.setItem('audit_logs', JSON.stringify(recentLogs));
        } catch (error) {
            console.error('Error saving audit logs:', error);
        }
    }

    // Load logs from localStorage
    loadLogs() {
        try {
            const stored = localStorage.getItem('audit_logs');
            this.logs = stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading audit logs:', error);
            this.logs = [];
        }
    }

    // Get client IP (simplified - in production, this would be server-side)
    getClientIP() {
        return '127.0.0.1'; // Placeholder
    }

    // Get session ID
    getSessionId() {
        return sessionStorage.getItem('session_id') || 'unknown';
    }
}

// Data retention manager
export class DataRetentionManager {
    constructor() {
        this.retentionPolicies = PRIVACY_CONFIG.RETENTION_PERIODS;
    }

    // Check if data should be retained
    shouldRetainData(dataType, createdAt) {
        const retentionPeriod = this.retentionPolicies[dataType];
        if (!retentionPeriod) return true;

        const dataAge = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24);
        return dataAge <= retentionPeriod;
    }

    // Get data for deletion
    getDataForDeletion(dataType, allData) {
        return allData.filter(item =>
            !this.shouldRetainData(dataType, item.createdAt)
        );
    }

    // Schedule data deletion
    scheduleDataDeletion(dataType, data) {
        const dataToDelete = this.getDataForDeletion(dataType, data);

        if (dataToDelete.length > 0) {
            console.log(`Scheduling deletion of ${dataToDelete.length} ${dataType} records`);
            // In production, this would trigger actual deletion
            return dataToDelete.map(item => item.id);
        }

        return [];
    }
}

// Privacy compliance validator
export class PrivacyValidator {
    // Validate data processing
    static validateDataProcessing(data, purpose, consent) {
        const errors = [];

        // Check if consent is granted
        if (!consent) {
            errors.push('Consent not granted for data processing');
        }

        // Check data minimization
        if (this.hasExcessiveData(data, purpose)) {
            errors.push('Data collection exceeds purpose requirements');
        }

        // Check sensitive data handling
        if (this.hasSensitiveData(data) && !this.hasExplicitConsent(consent)) {
            errors.push('Explicit consent required for sensitive data');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    // Check if data collection is excessive
    static hasExcessiveData(data, purpose) {
        // Define purpose-specific data requirements
        const purposeRequirements = {
            'certification': ['learnerName', 'qualificationName', 'assessmentScore'],
            'verification': ['certificateNumber', 'learnerName'],
            'analytics': ['skillSector', 'skillLevel', 'assessmentScore']
        };

        const requiredFields = purposeRequirements[purpose] || [];
        const dataFields = Object.keys(data);

        // Check if we have more fields than required
        return dataFields.length > requiredFields.length + 2; // Allow some flexibility
    }

    // Check if data contains sensitive information
    static hasSensitiveData(data) {
        const sensitiveFields = ['aadhaarNumber', 'bankingDetails', 'biometricData'];
        return sensitiveFields.some(field => data[field]);
    }

    // Check if consent is explicit
    static hasExplicitConsent(consent) {
        return consent && consent.explicit === true;
    }
}

// Privacy policy generator
export class PrivacyPolicyGenerator {
    static generatePolicy(organizationData) {
        return {
            version: '1.0',
            lastUpdated: new Date().toISOString(),
            organization: organizationData,
            dataCollection: {
                purposes: [
                    'Certificate issuance and management',
                    'Identity verification',
                    'Skill assessment and evaluation',
                    'Government reporting and compliance'
                ],
                dataTypes: Object.keys(DATA_CLASSIFICATION),
                legalBasis: 'Consent and legitimate interest'
            },
            dataSharing: {
                withGovernment: true,
                withThirdParties: false,
                internationalTransfers: false
            },
            dataRights: [
                'Right to access',
                'Right to rectification',
                'Right to erasure',
                'Right to data portability',
                'Right to object'
            ],
            contact: {
                dpo: organizationData.dpoEmail,
                address: organizationData.address,
                phone: organizationData.phone
            }
        };
    }
}

// Export privacy compliance utilities
export const PrivacyCompliance = {
    EncryptionService,
    ConsentManager,
    DataAnonymizer,
    AuditLogger,
    DataRetentionManager,
    PrivacyValidator,
    PrivacyPolicyGenerator,
    DATA_CLASSIFICATION,
    PRIVACY_CONFIG
};

export default PrivacyCompliance;
