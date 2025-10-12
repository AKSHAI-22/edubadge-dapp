import React, { useState, useCallback } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    LinearProgress,
    Alert,
    Stepper,
    Step,
    StepLabel,
    StepContent,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid,
    Divider
} from '@mui/material';
import {
    CloudUpload,
    CheckCircle,
    Error,
    Delete,
    Preview,
    Download,
    Refresh
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery } from 'react-query';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import { useForm, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// Services
import { issueCertificate, bulkIssueCertificates } from '../../services/blockchain';
import { uploadToIPFS } from '../../services/ipfs';

// Validation schema
const certificateSchema = yup.object({
    learnerName: yup.string().required('Learner name is required'),
    learnerAadhaar: yup.string().matches(/^[0-9]{12}$/, 'Invalid Aadhaar number').required('Aadhaar is required'),
    learnerMobile: yup.string().matches(/^[6-9][0-9]{9}$/, 'Invalid mobile number').required('Mobile is required'),
    learnerEmail: yup.string().email('Invalid email').required('Email is required'),
    qualificationName: yup.string().required('Qualification name is required'),
    qualificationCode: yup.string().required('Qualification code is required'),
    skillSector: yup.string().required('Skill sector is required'),
    skillLevel: yup.string().required('Skill level is required'),
    assessmentScore: yup.string().required('Assessment score is required'),
    assessmentGrade: yup.string().required('Assessment grade is required'),
    trainingProvider: yup.string().required('Training provider is required'),
    trainingProviderCode: yup.string().required('Provider code is required'),
    creditPoints: yup.string().required('Credit points is required'),
    expiryDate: yup.date().min(new Date(), 'Expiry date must be in the future').required('Expiry date is required')
});

const batchSchema = yup.object({
    certificates: yup.array().of(certificateSchema).min(1, 'At least one certificate is required')
});

const BatchIssuancePage = () => {
    const { t } = useTranslation();
    const [activeStep, setActiveStep] = useState(0);
    const [certificates, setCertificates] = useState([]);
    const [processing, setProcessing] = useState(false);
    const [results, setResults] = useState([]);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [selectedCertificate, setSelectedCertificate] = useState(null);

    const { control, handleSubmit, formState: { errors }, reset, watch } = useForm({
        resolver: yupResolver(batchSchema),
        defaultValues: {
            certificates: []
        }
    });

    const { fields, append, remove, update } = useFieldArray({
        control,
        name: 'certificates'
    });

    // Dropzone for Excel file upload
    const onDrop = useCallback((acceptedFiles) => {
        const file = acceptedFiles[0];
        if (file) {
            parseExcelFile(file);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
            'application/vnd.ms-excel': ['.xls'],
            'text/csv': ['.csv']
        },
        multiple: false
    });

    // Parse Excel file
    const parseExcelFile = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet);

                // Map Excel columns to certificate fields
                const mappedData = jsonData.map((row, index) => ({
                    id: index,
                    learnerName: row['Learner Name'] || row['learner_name'] || '',
                    learnerAadhaar: row['Aadhaar Number'] || row['aadhaar_number'] || '',
                    learnerMobile: row['Mobile Number'] || row['mobile_number'] || '',
                    learnerEmail: row['Email'] || row['email'] || '',
                    qualificationName: row['Qualification Name'] || row['qualification_name'] || '',
                    qualificationCode: row['Qualification Code'] || row['qualification_code'] || '',
                    skillSector: row['Skill Sector'] || row['skill_sector'] || '',
                    skillLevel: row['Skill Level'] || row['skill_level'] || '',
                    assessmentScore: row['Assessment Score'] || row['assessment_score'] || '',
                    assessmentGrade: row['Assessment Grade'] || row['assessment_grade'] || '',
                    trainingProvider: row['Training Provider'] || row['training_provider'] || '',
                    trainingProviderCode: row['Provider Code'] || row['provider_code'] || '',
                    creditPoints: row['Credit Points'] || row['credit_points'] || '',
                    expiryDate: row['Expiry Date'] || row['expiry_date'] || ''
                }));

                setCertificates(mappedData);
                mappedData.forEach(cert => append(cert));
                toast.success(`Successfully imported ${mappedData.length} certificates`);
            } catch (error) {
                console.error('Error parsing Excel file:', error);
                toast.error('Error parsing Excel file. Please check the format.');
            }
        };
        reader.readAsArrayBuffer(file);
    };

    // Bulk issuance mutation
    const bulkIssuanceMutation = useMutation(
        async (certificateData) => {
            setProcessing(true);
            const results = [];

            // Process certificates in batches of 10
            const batchSize = 10;
            for (let i = 0; i < certificateData.length; i += batchSize) {
                const batch = certificateData.slice(i, i + batchSize);

                try {
                    // Upload metadata to IPFS for each certificate
                    const ipfsHashes = await Promise.all(
                        batch.map(async (cert) => {
                            const metadata = {
                                certificateNumber: `NCVET-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                                ...cert,
                                issueDate: new Date().toISOString(),
                                blockchainVerified: true
                            };
                            return await uploadToIPFS(JSON.stringify(metadata));
                        })
                    );

                    // Prepare batch data for smart contract
                    const batchData = {
                        recipients: batch.map(() => '0x0000000000000000000000000000000000000000'), // Placeholder addresses
                        ipfsHashes,
                        certificateNumbers: batch.map((_, index) => `NCVET-${Date.now()}-${index}`),
                        qualificationNames: batch.map(cert => cert.qualificationName),
                        qualificationCodes: batch.map(cert => cert.qualificationCode),
                        learnerNames: batch.map(cert => cert.learnerName),
                        learnerAadhaars: batch.map(cert => cert.learnerAadhaar),
                        learnerMobiles: batch.map(cert => cert.learnerMobile),
                        learnerEmails: batch.map(cert => cert.learnerEmail),
                        trainingProviders: batch.map(cert => cert.trainingProvider),
                        trainingProviderCodes: batch.map(cert => cert.trainingProviderCode),
                        skillSectors: batch.map(cert => cert.skillSector),
                        skillLevels: batch.map(cert => cert.skillLevel),
                        assessmentDates: batch.map(() => new Date().toISOString().split('T')[0]),
                        assessmentScores: batch.map(cert => cert.assessmentScore),
                        assessmentGrades: batch.map(cert => cert.assessmentGrade),
                        creditPoints: batch.map(cert => cert.creditPoints),
                        expiryDates: batch.map(cert => Math.floor(new Date(cert.expiryDate).getTime() / 1000)),
                        digilockerIds: batch.map(() => ''),
                        skillIndiaDigitalIds: batch.map(() => '')
                    };

                    // Call smart contract bulk issuance
                    const tx = await bulkIssueCertificates(batchData);
                    await tx.wait();

                    // Add success results
                    batch.forEach((cert, index) => {
                        results.push({
                            ...cert,
                            status: 'success',
                            transactionHash: tx.hash,
                            certificateNumber: batchData.certificateNumbers[index],
                            ipfsHash: ipfsHashes[index]
                        });
                    });

                } catch (error) {
                    console.error('Error processing batch:', error);

                    // Add error results
                    batch.forEach(cert => {
                        results.push({
                            ...cert,
                            status: 'error',
                            error: error.message
                        });
                    });
                }
            }

            return results;
        },
        {
            onSuccess: (results) => {
                setResults(results);
                setActiveStep(2);
                setProcessing(false);

                const successCount = results.filter(r => r.status === 'success').length;
                const errorCount = results.filter(r => r.status === 'error').length;

                toast.success(`Batch processing completed: ${successCount} successful, ${errorCount} errors`);
            },
            onError: (error) => {
                setProcessing(false);
                toast.error(`Batch processing failed: ${error.message}`);
            }
        }
    );

    // Handle form submission
    const onSubmit = (data) => {
        bulkIssuanceMutation.mutate(data.certificates);
    };

    // Download template
    const downloadTemplate = () => {
        const template = [
            {
                'Learner Name': 'John Doe',
                'Aadhaar Number': '123456789012',
                'Mobile Number': '9876543210',
                'Email': 'john.doe@example.com',
                'Qualification Name': 'Data Analytics',
                'Qualification Code': 'IT_DA_L4',
                'Skill Sector': 'IT',
                'Skill Level': 'Level 4',
                'Assessment Score': '85',
                'Assessment Grade': 'A',
                'Training Provider': 'ABC Training Institute',
                'Provider Code': 'ABC001',
                'Credit Points': '40',
                'Expiry Date': '2029-12-31'
            }
        ];

        const ws = XLSX.utils.json_to_sheet(template);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Template');
        XLSX.writeFile(wb, 'NCVET_Certificate_Template.xlsx');
    };

    // Download results
    const downloadResults = () => {
        const ws = XLSX.utils.json_to_sheet(results);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Results');
        XLSX.writeFile(wb, `NCVET_Batch_Results_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const steps = [
        {
            label: 'Upload Data',
            description: 'Upload Excel file or enter certificate data manually'
        },
        {
            label: 'Review & Validate',
            description: 'Review certificate data and validate information'
        },
        {
            label: 'Process',
            description: 'Issue certificates on blockchain'
        },
        {
            label: 'Results',
            description: 'View processing results and download reports'
        }
    ];

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                {t('batchIssuance.title')}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
                {t('batchIssuance.description')}
            </Typography>

            <Card sx={{ mt: 3 }}>
                <CardContent>
                    <Stepper activeStep={activeStep} orientation="vertical">
                        {steps.map((step, index) => (
                            <Step key={step.label}>
                                <StepLabel>{step.label}</StepLabel>
                                <StepContent>
                                    <Typography variant="body2" color="text.secondary" paragraph>
                                        {step.description}
                                    </Typography>

                                    {/* Step 0: Upload Data */}
                                    {index === 0 && (
                                        <Box>
                                            <Grid container spacing={3}>
                                                <Grid item xs={12} md={6}>
                                                    <Card
                                                        {...getRootProps()}
                                                        sx={{
                                                            border: '2px dashed',
                                                            borderColor: isDragActive ? 'primary.main' : 'grey.300',
                                                            bgcolor: isDragActive ? 'action.hover' : 'background.paper',
                                                            cursor: 'pointer',
                                                            p: 3,
                                                            textAlign: 'center',
                                                            transition: 'all 0.3s ease'
                                                        }}
                                                    >
                                                        <input {...getInputProps()} />
                                                        <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                                                        <Typography variant="h6" gutterBottom>
                                                            {isDragActive ? t('batchIssuance.dropFiles') : t('batchIssuance.dragDrop')}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            {t('batchIssuance.supportedFormats')}
                                                        </Typography>
                                                    </Card>
                                                </Grid>
                                                <Grid item xs={12} md={6}>
                                                    <Box sx={{ textAlign: 'center', p: 3 }}>
                                                        <Typography variant="h6" gutterBottom>
                                                            {t('batchIssuance.or')}
                                                        </Typography>
                                                        <Button
                                                            variant="outlined"
                                                            onClick={() => {
                                                                const newCert = {
                                                                    learnerName: '',
                                                                    learnerAadhaar: '',
                                                                    learnerMobile: '',
                                                                    learnerEmail: '',
                                                                    qualificationName: '',
                                                                    qualificationCode: '',
                                                                    skillSector: '',
                                                                    skillLevel: '',
                                                                    assessmentScore: '',
                                                                    assessmentGrade: '',
                                                                    trainingProvider: '',
                                                                    trainingProviderCode: '',
                                                                    creditPoints: '',
                                                                    expiryDate: ''
                                                                };
                                                                append(newCert);
                                                            }}
                                                            sx={{ mb: 2 }}
                                                        >
                                                            {t('batchIssuance.addManually')}
                                                        </Button>
                                                        <br />
                                                        <Button
                                                            variant="text"
                                                            onClick={downloadTemplate}
                                                            startIcon={<Download />}
                                                        >
                                                            {t('batchIssuance.downloadTemplate')}
                                                        </Button>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    )}

                                    {/* Step 1: Review & Validate */}
                                    {index === 1 && (
                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                <Typography variant="h6">
                                                    {t('batchIssuance.certificates')} ({fields.length})
                                                </Typography>
                                                <Box>
                                                    <Button
                                                        variant="outlined"
                                                        onClick={() => setPreviewOpen(true)}
                                                        startIcon={<Preview />}
                                                        sx={{ mr: 1 }}
                                                    >
                                                        {t('batchIssuance.preview')}
                                                    </Button>
                                                </Box>
                                            </Box>

                                            <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
                                                <Table stickyHeader>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell>{t('batchIssuance.learnerName')}</TableCell>
                                                            <TableCell>{t('batchIssuance.qualification')}</TableCell>
                                                            <TableCell>{t('batchIssuance.skillSector')}</TableCell>
                                                            <TableCell>{t('batchIssuance.status')}</TableCell>
                                                            <TableCell>{t('batchIssuance.actions')}</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {fields.map((field, index) => (
                                                            <TableRow key={field.id}>
                                                                <TableCell>
                                                                    {watch(`certificates.${index}.learnerName`) || 'N/A'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {watch(`certificates.${index}.qualificationName`) || 'N/A'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {watch(`certificates.${index}.skillSector`) || 'N/A'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Chip
                                                                        label={errors.certificates?.[index] ? 'Invalid' : 'Valid'}
                                                                        color={errors.certificates?.[index] ? 'error' : 'success'}
                                                                        size="small"
                                                                    />
                                                                </TableCell>
                                                                <TableCell>
                                                                    <IconButton
                                                                        onClick={() => remove(index)}
                                                                        color="error"
                                                                        size="small"
                                                                    >
                                                                        <Delete />
                                                                    </IconButton>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Box>
                                    )}

                                    {/* Step 2: Process */}
                                    {index === 2 && (
                                        <Box>
                                            {processing ? (
                                                <Box>
                                                    <Typography variant="h6" gutterBottom>
                                                        {t('batchIssuance.processing')}
                                                    </Typography>
                                                    <LinearProgress sx={{ mb: 2 }} />
                                                    <Typography variant="body2" color="text.secondary">
                                                        {t('batchIssuance.processingDescription')}
                                                    </Typography>
                                                </Box>
                                            ) : (
                                                <Box sx={{ textAlign: 'center', p: 4 }}>
                                                    <Typography variant="h6" gutterBottom>
                                                        {t('batchIssuance.readyToProcess')}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" paragraph>
                                                        {t('batchIssuance.readyDescription')}
                                                    </Typography>
                                                    <Button
                                                        variant="contained"
                                                        size="large"
                                                        onClick={handleSubmit(onSubmit)}
                                                        disabled={fields.length === 0}
                                                    >
                                                        {t('batchIssuance.startProcessing')}
                                                    </Button>
                                                </Box>
                                            )}
                                        </Box>
                                    )}

                                    {/* Step 3: Results */}
                                    {index === 3 && (
                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                <Typography variant="h6">
                                                    {t('batchIssuance.results')}
                                                </Typography>
                                                <Button
                                                    variant="outlined"
                                                    onClick={downloadResults}
                                                    startIcon={<Download />}
                                                >
                                                    {t('batchIssuance.downloadResults')}
                                                </Button>
                                            </Box>

                                            <Grid container spacing={2} sx={{ mb: 3 }}>
                                                <Grid item xs={12} sm={4}>
                                                    <Card sx={{ p: 2, textAlign: 'center', bgcolor: 'success.light' }}>
                                                        <Typography variant="h4" color="success.contrastText">
                                                            {results.filter(r => r.status === 'success').length}
                                                        </Typography>
                                                        <Typography variant="body2" color="success.contrastText">
                                                            {t('batchIssuance.successful')}
                                                        </Typography>
                                                    </Card>
                                                </Grid>
                                                <Grid item xs={12} sm={4}>
                                                    <Card sx={{ p: 2, textAlign: 'center', bgcolor: 'error.light' }}>
                                                        <Typography variant="h4" color="error.contrastText">
                                                            {results.filter(r => r.status === 'error').length}
                                                        </Typography>
                                                        <Typography variant="body2" color="error.contrastText">
                                                            {t('batchIssuance.failed')}
                                                        </Typography>
                                                    </Card>
                                                </Grid>
                                                <Grid item xs={12} sm={4}>
                                                    <Card sx={{ p: 2, textAlign: 'center', bgcolor: 'info.light' }}>
                                                        <Typography variant="h4" color="info.contrastText">
                                                            {results.length}
                                                        </Typography>
                                                        <Typography variant="body2" color="info.contrastText">
                                                            {t('batchIssuance.total')}
                                                        </Typography>
                                                    </Card>
                                                </Grid>
                                            </Grid>

                                            <TableContainer component={Paper}>
                                                <Table>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell>{t('batchIssuance.learnerName')}</TableCell>
                                                            <TableCell>{t('batchIssuance.certificateNumber')}</TableCell>
                                                            <TableCell>{t('batchIssuance.status')}</TableCell>
                                                            <TableCell>{t('batchIssuance.transactionHash')}</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {results.map((result, index) => (
                                                            <TableRow key={index}>
                                                                <TableCell>{result.learnerName}</TableCell>
                                                                <TableCell>{result.certificateNumber || 'N/A'}</TableCell>
                                                                <TableCell>
                                                                    <Chip
                                                                        icon={result.status === 'success' ? <CheckCircle /> : <Error />}
                                                                        label={result.status}
                                                                        color={result.status === 'success' ? 'success' : 'error'}
                                                                        size="small"
                                                                    />
                                                                </TableCell>
                                                                <TableCell>
                                                                    {result.transactionHash ? (
                                                                        <Button
                                                                            size="small"
                                                                            onClick={() => window.open(`https://etherscan.io/tx/${result.transactionHash}`, '_blank')}
                                                                        >
                                                                            View
                                                                        </Button>
                                                                    ) : (
                                                                        result.error || 'N/A'
                                                                    )}
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Box>
                                    )}

                                    <Box sx={{ mt: 2 }}>
                                        <Button
                                            variant="contained"
                                            onClick={() => setActiveStep(activeStep + 1)}
                                            disabled={index === 0 && fields.length === 0}
                                            sx={{ mr: 1 }}
                                        >
                                            {index === steps.length - 1 ? t('batchIssuance.finish') : t('batchIssuance.next')}
                                        </Button>
                                        <Button
                                            onClick={() => setActiveStep(activeStep - 1)}
                                            disabled={index === 0}
                                        >
                                            {t('batchIssuance.back')}
                                        </Button>
                                    </Box>
                                </StepContent>
                            </Step>
                        ))}
                    </Stepper>
                </CardContent>
            </Card>

            {/* Preview Dialog */}
            <Dialog
                open={previewOpen}
                onClose={() => setPreviewOpen(false)}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>{t('batchIssuance.preview')}</DialogTitle>
                <DialogContent>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>{t('batchIssuance.learnerName')}</TableCell>
                                    <TableCell>{t('batchIssuance.qualification')}</TableCell>
                                    <TableCell>{t('batchIssuance.skillSector')}</TableCell>
                                    <TableCell>{t('batchIssuance.skillLevel')}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {fields.map((field, index) => (
                                    <TableRow key={field.id}>
                                        <TableCell>{watch(`certificates.${index}.learnerName`) || 'N/A'}</TableCell>
                                        <TableCell>{watch(`certificates.${index}.qualificationName`) || 'N/A'}</TableCell>
                                        <TableCell>{watch(`certificates.${index}.skillSector`) || 'N/A'}</TableCell>
                                        <TableCell>{watch(`certificates.${index}.skillLevel`) || 'N/A'}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPreviewOpen(false)}>
                        {t('batchIssuance.close')}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default BatchIssuancePage;
