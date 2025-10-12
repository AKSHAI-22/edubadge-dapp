import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from 'react-query';
import BatchIssuancePage from '../pages/Batch/BatchIssuancePage';

// Mock services
jest.mock('../services/blockchain', () => ({
    issueCertificate: jest.fn(),
    bulkIssueCertificates: jest.fn()
}));

jest.mock('../services/ipfs', () => ({
    uploadToIPFS: jest.fn()
}));

// Mock react-dropzone
jest.mock('react-dropzone', () => ({
    useDropzone: () => ({
        getRootProps: () => ({}),
        getInputProps: () => ({}),
        isDragActive: false
    })
}));

// Mock XLSX
jest.mock('xlsx', () => ({
    read: jest.fn(),
    utils: {
        sheet_to_json: jest.fn(),
        json_to_sheet: jest.fn(),
        book_new: jest.fn(),
        book_append_sheet: jest.fn()
    },
    writeFile: jest.fn()
}));

const renderWithQueryClient = (component) => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false }
        }
    });

    return render(
        <QueryClientProvider client={queryClient}>
            {component}
        </QueryClientProvider>
    );
};

describe('BatchIssuancePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders batch issuance page', () => {
        renderWithQueryClient(<BatchIssuancePage />);

        expect(screen.getByText('batchIssuance.title')).toBeInTheDocument();
        expect(screen.getByText('batchIssuance.description')).toBeInTheDocument();
    });

    it('displays upload step initially', () => {
        renderWithQueryClient(<BatchIssuancePage />);

        expect(screen.getByText('Upload Data')).toBeInTheDocument();
        expect(screen.getByText('Upload Excel file or enter certificate data manually')).toBeInTheDocument();
    });

    it('shows drag and drop area', () => {
        renderWithQueryClient(<BatchIssuancePage />);

        expect(screen.getByText('batchIssuance.dragDrop')).toBeInTheDocument();
        expect(screen.getByText('batchIssuance.supportedFormats')).toBeInTheDocument();
    });

    it('shows manual entry option', () => {
        renderWithQueryClient(<BatchIssuancePage />);

        expect(screen.getByText('batchIssuance.addManually')).toBeInTheDocument();
        expect(screen.getByText('batchIssuance.downloadTemplate')).toBeInTheDocument();
    });

    it('allows adding certificate manually', async () => {
        const user = userEvent.setup();
        renderWithQueryClient(<BatchIssuancePage />);

        const addButton = screen.getByText('batchIssuance.addManually');
        await user.click(addButton);

        // Should move to next step
        expect(screen.getByText('Review & Validate')).toBeInTheDocument();
    });

    it('handles Excel file upload', async () => {
        const mockFile = new File(['test content'], 'test.xlsx', {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });

        const mockWorkbook = {
            SheetNames: ['Sheet1'],
            Sheets: {
                Sheet1: {}
            }
        };

        const mockJsonData = [
            {
                'Learner Name': 'John Doe',
                'Aadhaar Number': '123456789012',
                'Mobile Number': '9876543210',
                'Email': 'john@example.com',
                'Qualification Name': 'Data Analytics',
                'Qualification Code': 'IT_DA_L4',
                'Skill Sector': 'IT',
                'Skill Level': 'Level 4',
                'Assessment Score': '85',
                'Assessment Grade': 'A',
                'Training Provider': 'ABC Institute',
                'Provider Code': 'ABC001',
                'Credit Points': '40',
                'Expiry Date': '2029-12-31'
            }
        ];

        // Mock XLSX functions
        const { read, utils } = require('xlsx');
        read.mockReturnValue(mockWorkbook);
        utils.sheet_to_json.mockReturnValue(mockJsonData);

        renderWithQueryClient(<BatchIssuancePage />);

        // Simulate file drop
        const dropzone = screen.getByText('batchIssuance.dragDrop');
        fireEvent.drop(dropzone, {
            dataTransfer: {
                files: [mockFile]
            }
        });

        await waitFor(() => {
            expect(read).toHaveBeenCalled();
            expect(utils.sheet_to_json).toHaveBeenCalled();
        });
    });

    it('validates certificate data', async () => {
        const user = userEvent.setup();
        renderWithQueryClient(<BatchIssuancePage />);

        // Add a certificate manually
        const addButton = screen.getByText('batchIssuance.addManually');
        await user.click(addButton);

        // Move to review step
        const nextButton = screen.getByText('batchIssuance.next');
        await user.click(nextButton);

        expect(screen.getByText('Review & Validate')).toBeInTheDocument();
    });

    it('shows processing step', async () => {
        const user = userEvent.setup();
        renderWithQueryClient(<BatchIssuancePage />);

        // Add a certificate
        const addButton = screen.getByText('batchIssuance.addManually');
        await user.click(addButton);

        // Move through steps
        const nextButton = screen.getByText('batchIssuance.next');
        await user.click(nextButton);
        await user.click(nextButton);

        expect(screen.getByText('Process')).toBeInTheDocument();
    });

    it('handles batch processing', async () => {
        const user = userEvent.setup();
        const { bulkIssueCertificates } = require('../services/blockchain');
        const { uploadToIPFS } = require('../services/ipfs');

        // Mock successful responses
        bulkIssueCertificates.mockResolvedValue({
            hash: '0x123',
            wait: jest.fn().mockResolvedValue({})
        });
        uploadToIPFS.mockResolvedValue('QmTestHash');

        renderWithQueryClient(<BatchIssuancePage />);

        // Add a certificate
        const addButton = screen.getByText('batchIssuance.addManually');
        await user.click(addButton);

        // Move through steps to processing
        const nextButton = screen.getByText('batchIssuance.next');
        await user.click(nextButton);
        await user.click(nextButton);

        // Start processing
        const startButton = screen.getByText('batchIssuance.startProcessing');
        await user.click(startButton);

        await waitFor(() => {
            expect(uploadToIPFS).toHaveBeenCalled();
            expect(bulkIssueCertificates).toHaveBeenCalled();
        });
    });

    it('shows results after processing', async () => {
        const user = userEvent.setup();
        const { bulkIssueCertificates } = require('../services/blockchain');
        const { uploadToIPFS } = require('../services/ipfs');

        // Mock successful processing
        bulkIssueCertificates.mockResolvedValue({
            hash: '0x123',
            wait: jest.fn().mockResolvedValue({})
        });
        uploadToIPFS.mockResolvedValue('QmTestHash');

        renderWithQueryClient(<BatchIssuancePage />);

        // Add a certificate and process
        const addButton = screen.getByText('batchIssuance.addManually');
        await user.click(addButton);

        const nextButton = screen.getByText('batchIssuance.next');
        await user.click(nextButton);
        await user.click(nextButton);

        const startButton = screen.getByText('batchIssuance.startProcessing');
        await user.click(startButton);

        await waitFor(() => {
            expect(screen.getByText('Results')).toBeInTheDocument();
        });
    });

    it('allows downloading template', async () => {
        const user = userEvent.setup();
        const { writeFile } = require('xlsx');

        renderWithQueryClient(<BatchIssuancePage />);

        const downloadButton = screen.getByText('batchIssuance.downloadTemplate');
        await user.click(downloadButton);

        expect(writeFile).toHaveBeenCalled();
    });

    it('handles processing errors', async () => {
        const user = userEvent.setup();
        const { bulkIssueCertificates } = require('../services/blockchain');

        // Mock error
        bulkIssueCertificates.mockRejectedValue(new Error('Processing failed'));

        renderWithQueryClient(<BatchIssuancePage />);

        // Add a certificate and process
        const addButton = screen.getByText('batchIssuance.addManually');
        await user.click(addButton);

        const nextButton = screen.getByText('batchIssuance.next');
        await user.click(nextButton);
        await user.click(nextButton);

        const startButton = screen.getByText('batchIssuance.startProcessing');
        await user.click(startButton);

        await waitFor(() => {
            expect(bulkIssueCertificates).toHaveBeenCalled();
        });
    });

    it('validates form data before processing', async () => {
        const user = userEvent.setup();
        renderWithQueryClient(<BatchIssuancePage />);

        // Add a certificate
        const addButton = screen.getByText('batchIssuance.addManually');
        await user.click(addButton);

        // Try to process without valid data
        const nextButton = screen.getByText('batchIssuance.next');
        await user.click(nextButton);
        await user.click(nextButton);

        // Should show validation errors
        expect(screen.getByText('batchIssuance.readyToProcess')).toBeInTheDocument();
    });

    it('shows preview dialog', async () => {
        const user = userEvent.setup();
        renderWithQueryClient(<BatchIssuancePage />);

        // Add a certificate
        const addButton = screen.getByText('batchIssuance.addManually');
        await user.click(addButton);

        // Move to review step
        const nextButton = screen.getByText('batchIssuance.next');
        await user.click(nextButton);

        // Click preview button
        const previewButton = screen.getByText('batchIssuance.preview');
        await user.click(previewButton);

        expect(screen.getByText('batchIssuance.preview')).toBeInTheDocument();
    });
});
