// NCVET Qualification Framework Mapping
// This service provides comprehensive mapping of NCVET qualifications, skill sectors, and levels

export const SKILL_SECTORS = {
    'IT': {
        name: 'Information Technology',
        code: 'IT',
        description: 'Information and Communication Technology',
        color: '#1976d2',
        qualifications: [
            'Data Analytics',
            'Software Development',
            'Cybersecurity',
            'Cloud Computing',
            'Digital Marketing',
            'Web Development',
            'Mobile App Development',
            'Database Administration',
            'Network Administration',
            'IT Support'
        ]
    },
    'HEALTHCARE': {
        name: 'Healthcare',
        code: 'HEALTHCARE',
        description: 'Healthcare and Medical Services',
        color: '#f44336',
        qualifications: [
            'Nursing Assistant',
            'Medical Laboratory Technician',
            'Pharmacy Assistant',
            'Physiotherapy Assistant',
            'Healthcare IT',
            'Medical Transcription',
            'Health Information Management',
            'Community Health Worker',
            'Emergency Medical Technician',
            'Medical Equipment Technician'
        ]
    },
    'MANUFACTURING': {
        name: 'Manufacturing',
        code: 'MANUFACTURING',
        description: 'Manufacturing and Production',
        color: '#ff9800',
        qualifications: [
            'CNC Machining',
            'Welding Technology',
            'Quality Control',
            'Industrial Automation',
            'Tool and Die Making',
            'Production Planning',
            'Maintenance Technology',
            'Safety Management',
            'Lean Manufacturing',
            'Robotics Technology'
        ]
    },
    'AGRICULTURE': {
        name: 'Agriculture',
        code: 'AGRICULTURE',
        description: 'Agriculture and Allied Sectors',
        color: '#4caf50',
        qualifications: [
            'Organic Farming',
            'Precision Agriculture',
            'Food Processing',
            'Dairy Technology',
            'Poultry Management',
            'Horticulture',
            'Agricultural Marketing',
            'Farm Machinery Operation',
            'Soil Testing',
            'Crop Protection'
        ]
    },
    'CONSTRUCTION': {
        name: 'Construction',
        code: 'CONSTRUCTION',
        description: 'Construction and Infrastructure',
        color: '#795548',
        qualifications: [
            'Civil Construction',
            'Electrical Installation',
            'Plumbing Technology',
            'Carpentry',
            'Masonry',
            'Painting Technology',
            'Safety Management',
            'Project Management',
            'Building Maintenance',
            'Surveying Technology'
        ]
    },
    'RETAIL': {
        name: 'Retail and Commerce',
        code: 'RETAIL',
        description: 'Retail, Commerce and Trade',
        color: '#9c27b0',
        qualifications: [
            'Retail Management',
            'Digital Commerce',
            'Supply Chain Management',
            'Customer Service',
            'Visual Merchandising',
            'Inventory Management',
            'Sales Management',
            'E-commerce Operations',
            'Logistics Management',
            'Trade Finance'
        ]
    },
    'TOURISM': {
        name: 'Tourism and Hospitality',
        code: 'TOURISM',
        description: 'Tourism, Hospitality and Travel',
        color: '#00bcd4',
        qualifications: [
            'Hotel Operations',
            'Travel Management',
            'Event Management',
            'Culinary Arts',
            'Tour Guiding',
            'Airline Operations',
            'Restaurant Management',
            'Hospitality IT',
            'Customer Relations',
            'Tourism Marketing'
        ]
    },
    'AUTOMOTIVE': {
        name: 'Automotive',
        code: 'AUTOMOTIVE',
        description: 'Automotive and Transportation',
        color: '#607d8b',
        qualifications: [
            'Automotive Repair',
            'Electric Vehicle Technology',
            'Auto Body Repair',
            'Automotive Electronics',
            'Fleet Management',
            'Transportation Logistics',
            'Vehicle Inspection',
            'Automotive Sales',
            'Parts Management',
            'Service Management'
        ]
    },
    'BANKING': {
        name: 'Banking and Finance',
        code: 'BANKING',
        description: 'Banking, Financial Services and Insurance',
        color: '#ff5722',
        qualifications: [
            'Banking Operations',
            'Insurance Services',
            'Financial Planning',
            'Investment Advisory',
            'Credit Management',
            'Risk Management',
            'Compliance Management',
            'Digital Banking',
            'Microfinance',
            'Financial Analysis'
        ]
    },
    'TEXTILES': {
        name: 'Textiles and Apparel',
        code: 'TEXTILES',
        description: 'Textiles, Apparel and Fashion',
        color: '#e91e63',
        qualifications: [
            'Fashion Design',
            'Textile Technology',
            'Garment Manufacturing',
            'Quality Control',
            'Pattern Making',
            'Fashion Merchandising',
            'Textile Testing',
            'Apparel Marketing',
            'Fashion Styling',
            'Sustainable Fashion'
        ]
    }
};

export const SKILL_LEVELS = {
    'LEVEL_1': {
        name: 'Level 1',
        code: 'LEVEL_1',
        description: 'Entry Level - Basic Skills',
        minCredits: 10,
        maxCredits: 20,
        duration: '3-6 months',
        prerequisites: '10th Standard or equivalent',
        competencies: [
            'Basic understanding of the field',
            'Simple task execution',
            'Following instructions',
            'Basic safety awareness'
        ]
    },
    'LEVEL_2': {
        name: 'Level 2',
        code: 'LEVEL_2',
        description: 'Semi-Skilled - Intermediate Skills',
        minCredits: 20,
        maxCredits: 30,
        duration: '6-12 months',
        prerequisites: 'Level 1 or 12th Standard',
        competencies: [
            'Independent task execution',
            'Problem-solving skills',
            'Quality awareness',
            'Team collaboration'
        ]
    },
    'LEVEL_3': {
        name: 'Level 3',
        code: 'LEVEL_3',
        description: 'Skilled - Advanced Skills',
        minCredits: 30,
        maxCredits: 40,
        duration: '1-2 years',
        prerequisites: 'Level 2 or Diploma',
        competencies: [
            'Complex task execution',
            'Supervisory skills',
            'Quality management',
            'Process improvement'
        ]
    },
    'LEVEL_4': {
        name: 'Level 4',
        code: 'LEVEL_4',
        description: 'Highly Skilled - Expert Skills',
        minCredits: 40,
        maxCredits: 50,
        duration: '2-3 years',
        prerequisites: 'Level 3 or Bachelor\'s Degree',
        competencies: [
            'Expert-level skills',
            'Management capabilities',
            'Innovation and design',
            'Training and mentoring'
        ]
    },
    'LEVEL_5': {
        name: 'Level 5',
        code: 'LEVEL_5',
        description: 'Master Level - Leadership Skills',
        minCredits: 50,
        maxCredits: 60,
        duration: '3+ years',
        prerequisites: 'Level 4 or Master\'s Degree',
        competencies: [
            'Strategic thinking',
            'Leadership and management',
            'Research and development',
            'Policy formulation'
        ]
    }
};

export const ASSESSMENT_GRADES = {
    'A+': {
        grade: 'A+',
        score: '90-100',
        description: 'Outstanding',
        color: '#4caf50',
        creditMultiplier: 1.2
    },
    'A': {
        grade: 'A',
        score: '80-89',
        description: 'Excellent',
        color: '#8bc34a',
        creditMultiplier: 1.1
    },
    'B+': {
        grade: 'B+',
        score: '70-79',
        description: 'Very Good',
        color: '#cddc39',
        creditMultiplier: 1.0
    },
    'B': {
        grade: 'B',
        score: '60-69',
        description: 'Good',
        color: '#ffeb3b',
        creditMultiplier: 0.9
    },
    'C': {
        grade: 'C',
        score: '50-59',
        description: 'Satisfactory',
        color: '#ffc107',
        creditMultiplier: 0.8
    },
    'D': {
        grade: 'D',
        score: '40-49',
        description: 'Pass',
        color: '#ff9800',
        creditMultiplier: 0.7
    },
    'F': {
        grade: 'F',
        score: '0-39',
        description: 'Fail',
        color: '#f44336',
        creditMultiplier: 0
    }
};

export const QUALIFICATION_TYPES = {
    'CERTIFICATE': {
        name: 'Certificate',
        code: 'CERT',
        description: 'Short-term skill certification',
        duration: '3-12 months',
        credits: '10-30'
    },
    'DIPLOMA': {
        name: 'Diploma',
        code: 'DIP',
        description: 'Medium-term skill certification',
        duration: '1-2 years',
        credits: '30-60'
    },
    'ADVANCED_DIPLOMA': {
        name: 'Advanced Diploma',
        code: 'ADV_DIP',
        description: 'Advanced skill certification',
        duration: '2-3 years',
        credits: '60-90'
    },
    'POST_GRADUATE_DIPLOMA': {
        name: 'Post Graduate Diploma',
        code: 'PG_DIP',
        description: 'Post-graduate level certification',
        duration: '1-2 years',
        credits: '90-120'
    }
};

// Calculate credit points based on NCVET framework
export const calculateCredits = (qualification, skillLevel, assessmentGrade, trainingHours) => {
    const baseCredits = SKILL_LEVELS[skillLevel]?.minCredits || 20;
    const gradeMultiplier = ASSESSMENT_GRADES[assessmentGrade]?.creditMultiplier || 1.0;
    const hoursMultiplier = Math.min(trainingHours / 100, 1.5); // Max 1.5x for 150+ hours

    return Math.round(baseCredits * gradeMultiplier * hoursMultiplier);
};

// Validate qualification against NCVET framework
export const validateQualification = (qualificationData) => {
    const errors = [];

    // Validate skill sector
    if (!SKILL_SECTORS[qualificationData.skillSector]) {
        errors.push('Invalid skill sector');
    }

    // Validate skill level
    if (!SKILL_LEVELS[qualificationData.skillLevel]) {
        errors.push('Invalid skill level');
    }

    // Validate assessment grade
    if (!ASSESSMENT_GRADES[qualificationData.assessmentGrade]) {
        errors.push('Invalid assessment grade');
    }

    // Validate qualification name against sector
    if (qualificationData.skillSector && qualificationData.qualificationName) {
        const sector = SKILL_SECTORS[qualificationData.skillSector];
        if (sector && !sector.qualifications.includes(qualificationData.qualificationName)) {
            errors.push('Qualification name does not match skill sector');
        }
    }

    // Validate credit points
    const calculatedCredits = calculateCredits(
        qualificationData.qualificationName,
        qualificationData.skillLevel,
        qualificationData.assessmentGrade,
        qualificationData.trainingHours || 100
    );

    if (qualificationData.creditPoints &&
        Math.abs(parseInt(qualificationData.creditPoints) - calculatedCredits) > 5) {
        errors.push(`Credit points mismatch. Expected: ${calculatedCredits}, Got: ${qualificationData.creditPoints}`);
    }

    return {
        isValid: errors.length === 0,
        errors,
        calculatedCredits
    };
};

// Get qualification recommendations based on sector and level
export const getQualificationRecommendations = (sector, level) => {
    const sectorData = SKILL_SECTORS[sector];
    const levelData = SKILL_LEVELS[level];

    if (!sectorData || !levelData) {
        return [];
    }

    return sectorData.qualifications.map(qualification => ({
        name: qualification,
        code: `${sectorData.code}_${qualification.replace(/\s+/g, '_').toUpperCase()}_${levelData.code}`,
        sector: sectorData.name,
        level: levelData.name,
        credits: levelData.minCredits,
        duration: levelData.duration
    }));
};

// Generate NCVET certificate number
export const generateCertificateNumber = (sector, level, year, sequence) => {
    const sectorCode = SKILL_SECTORS[sector]?.code || 'GEN';
    const levelCode = SKILL_LEVELS[level]?.code || 'L1';
    const yearCode = year.toString().slice(-2);
    const sequenceCode = sequence.toString().padStart(6, '0');

    return `NCVET-${sectorCode}-${levelCode}-${yearCode}-${sequenceCode}`;
};

// Get sector statistics
export const getSectorStatistics = () => {
    return Object.entries(SKILL_SECTORS).map(([key, sector]) => ({
        code: key,
        name: sector.name,
        qualificationCount: sector.qualifications.length,
        color: sector.color
    }));
};

// Get level progression path
export const getLevelProgression = (currentLevel) => {
    const levels = Object.keys(SKILL_LEVELS);
    const currentIndex = levels.indexOf(currentLevel);

    if (currentIndex === -1) return [];

    return levels.slice(currentIndex + 1).map(level => ({
        level,
        ...SKILL_LEVELS[level]
    }));
};

// Export all data for external use
export const NCVET_FRAMEWORK = {
    skillSectors: SKILL_SECTORS,
    skillLevels: SKILL_LEVELS,
    assessmentGrades: ASSESSMENT_GRADES,
    qualificationTypes: QUALIFICATION_TYPES,
    calculateCredits,
    validateQualification,
    getQualificationRecommendations,
    generateCertificateNumber,
    getSectorStatistics,
    getLevelProgression
};

export default NCVET_FRAMEWORK;
