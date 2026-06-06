# Certificate File Upload Guide

## Supported File Formats

The fraud detection system now supports uploading certificates in three formats:

### 1. **PDF Files** (.pdf)
- **Purpose**: Digital certificate documents, PDF-based certificates
- **Max Size**: 10 MB
- **Preview**: Shows PDF icon in the upload interface
- **Use Case**: Scanned certificates, digital certificate exports

### 2. **PNG Images** (.png)
- **Purpose**: Screenshot or image capture of certificates
- **Max Size**: 10 MB
- **Preview**: Shows a thumbnail preview of the certificate image
- **Use Case**: Mobile captures, photo-based verification

### 3. **SVG Images** (.svg)
- **Purpose**: Vector-based certificate graphics, digital badges
- **Max Size**: 10 MB
- **Preview**: Displays the SVG vector graphic with full quality
- **Use Case**: Digital security badges, vector certificates

## File Upload Features

### 1. **File Validation**
- Automatic file type checking on selection
- File size validation (max 10 MB)
- Clear error messages for invalid files
- Format-specific error feedback

### 2. **File Preview**
- Inline preview for image files (PNG, SVG)
- PDF document indicator for PDF files
- File name and size display
- Quick clear/remove button to change files

### 3. **File Type Icons**
- **Red icon**: PDF documents
- **Blue icon**: PNG/SVG images
- **Gray icon**: Unknown file types

## How to Upload a Certificate

1. **Navigate** to the "Upload & Analyze" tab in the fraud detection dashboard
2. **Click** the upload area or drag-and-drop a certificate file
3. **Select** a file in PDF, PNG, or SVG format
4. **View** the file preview to confirm it's correct
5. **Enter** certificate details:
   - Issuer (e.g., "DigiCert Inc")
   - Subject (e.g., "example.com")
   - Serial Number (e.g., "123ABC456DEF")
   - Validity dates (Not Before / Not After)
   - Country of origin
6. **Click** "Analyze Certificate" to start fraud detection
7. **Review** the risk score and flagged issues

## Error Handling

### Invalid File Format
```
Error: Invalid file format. Allowed formats: PDF, PNG, SVG. 
You selected: DOCX
```
**Solution**: Convert your file to one of the supported formats and try again.

### File Too Large
```
Error: File size exceeds 10MB limit
```
**Solution**: Compress your file or use a smaller certificate image and retry.

### Missing Certificate Details
```
Error: Please fill in all required fields
```
**Solution**: Ensure Issuer, Subject, and validity dates are provided before submitting.

## Technical Implementation

### Frontend Validation
- Real-time file type checking
- MIME type validation
- File size checking before upload
- User-friendly error messages

### Supported MIME Types
- `application/pdf` for PDF files
- `image/png` for PNG images
- `image/svg+xml` for SVG files

### Backend Processing
The backend server receives:
```json
{
  "certificateData": {
    "fileName": "certificate.pdf",
    "fileSize": 125460,
    "fileType": "application/pdf",
    "uploadTime": "2024-01-15T10:30:00Z"
  }
}
```

This metadata is used for:
- Duplicate detection (comparing fingerprints)
- Upload pattern analysis
- Fraud risk scoring
- Audit trail logging

## Best Practices

1. **Use High-Quality Images**
   - Ensure certificate details are clearly visible
   - Avoid blurry or partially cut-off images
   - PNG format recommended for best quality

2. **Provide Complete Information**
   - Enter accurate issuer and subject information
   - Use correct certificate serial numbers
   - Set precise validity dates

3. **Upload Frequency**
   - System flags rapid repeated uploads as suspicious
   - Unusual upload patterns trigger anomaly detection
   - Wait reasonable time between uploads

4. **File Organization**
   - Keep file names descriptive
   - Use standard certificate naming conventions
   - Archive analyzed certificates for audit purposes

## FAQ

**Q: Can I upload a .pfx or .p12 file?**
A: These formats are not currently supported. Please convert to PDF or PNG and retry.

**Q: What happens to my uploaded file?**
A: Files are analyzed for fraud indicators but not stored permanently. Only metadata is retained for pattern analysis.

**Q: Can I upload multiple files at once?**
A: Currently, you need to upload one file at a time. Multiple uploads will be tracked for pattern detection.

**Q: What if my certificate is password-protected?**
A: Export the certificate as an unprotected PDF or PNG before uploading.

**Q: Why is my PNG showing as invalid?**
A: Ensure the file extension is `.png` (lowercase) and it's a valid PNG image file.
