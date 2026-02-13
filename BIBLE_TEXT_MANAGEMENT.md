# Bible Text Management Guide

Comprehensive guide for managing Bible texts in various formats and versions within the Personal Concordance application.

## Table of Contents

- [Bible Text Input Methods](#bible-text-input-methods)
- [Supported Formats](#supported-formats)
- [Supported Versions](#supported-versions)
- [Upload Process](#upload-process)
- [Text Parsing](#text-parsing)
- [Data Structure](#data-structure)
- [Version Management](#version-management)
- [Language Support](#language-support)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## Bible Text Input Methods

The system supports multiple methods for inputting Bible texts:

### 1. File Upload

**Supported File Types:**
- Plain text files (`.txt`)
- JSON files (`.json`)
- XML files (`.xml`)
- CSV files (`.csv`)
- USFM files (`.usfm`) - Unified Standard Format Markers
- OSIS files (`.osis`) - Open Scripture Information Standard

**Upload Process:**
1. Navigate to the Bible Upload page
2. Select file format
3. Choose file from your device
4. Specify Bible version and language
5. Upload and process the file

### 2. Manual Entry

For individual passages or small sections:
1. Navigate to Passage Entry interface
2. Enter reference (e.g., "John 3:16")
3. Enter text content
4. Select version and language
5. Save the passage

### 3. API Integration

For programmatic input:
```bash
POST /api/passages/upload
Content-Type: multipart/form-data

Form data:
- file: Bible text file
- version: string (e.g., "ESV", "NIV")
- language: string (e.g., "en", "es")
- format: string (e.g., "usfm", "plaintext")
```

### 4. Web Scraping (Admin Only)

Authorized administrators can import texts from:
- Bible Gateway
- YouVersion
- Other approved online sources

## Supported Formats

### 1. Plain Text Format

**Structure:**
```
Book Chapter:Verse Text
Genesis 1:1 In the beginning God created the heavens and the earth.
Genesis 1:2 The earth was without form and void...
```

**Requirements:**
- One verse per line
- Reference followed by text
- Consistent delimiter (space or tab)

### 2. JSON Format

**Structure:**
```json
{
  "version": "ESV",
  "language": "en",
  "books": [
    {
      "name": "Genesis",
      "chapters": [
        {
          "number": 1,
          "verses": [
            {
              "number": 1,
              "text": "In the beginning God created the heavens and the earth."
            }
          ]
        }
      ]
    }
  ]
}
```

### 3. USFM (Unified Standard Format Markers)

**Structure:**
```usfm
\id GEN
\c 1
\v 1 In the beginning God created the heavens and the earth.
\v 2 The earth was without form and void...
```

**Supported Markers:**
- `\id` - Book identifier
- `\c` - Chapter number
- `\v` - Verse number
- `\p` - Paragraph
- `\s` - Section heading
- `\q` - Poetry/quote
- `\f` - Footnote

### 4. OSIS (Open Scripture Information Standard)

**Structure:**
```xml
<osis xmlns="http://www.bibletechnologies.net/2003/OSIS/namespace">
  <osisText osisIDWork="Bible.ESV" osisRefWork="defaultReferenceScheme">
    <div type="book" canonical="true">
      <title>Genesis</title>
      <chapter osisID="Gen.1">
        <verse osisID="Gen.1.1">In the beginning God created the heavens and the earth.</verse>
        <verse osisID="Gen.1.2">The earth was without form and void...</verse>
      </chapter>
    </div>
  </osisText>
</osis>
```

### 5. CSV Format

**Structure:**
```csv
Book,Chapter,Verse,Text
Genesis,1,1,"In the beginning God created the heavens and the earth."
Genesis,1,2,"The earth was without form and void..."
```

## Supported Versions

The system supports all major Bible versions. Here are some pre-configured versions:

### English Versions
- **ESV** - English Standard Version
- **NIV** - New International Version
- **KJV** - King James Version
- **NKJV** - New King James Version
- **NLT** - New Living Translation
- **NASB** - New American Standard Bible
- **AMP** - Amplified Bible
- **MSG** - The Message
- **NET** - New English Translation
- **HCSB** - Holman Christian Standard Bible

### Spanish Versions
- **RVR60** - Reina-Valera 1960
- **NVI** - Nueva Versión Internacional
- **LBLA** - La Biblia de las Américas
- **TLA** - Traducción en Lenguaje Actual

### Other Languages
- **LUT** - Luther Bible (German)
- **LSG** - Louis Segond (French)
- **ARV** - Almeida Revista e Atualizada (Portuguese)
- **CUV** - Chinese Union Version (Simplified)
- **CUVT** - Chinese Union Version (Traditional)

### Adding New Versions

Administrators can add new versions through:
1. Admin dashboard
2. API endpoint:
```bash
POST /api/versions
{
  "name": "Version Name",
  "language": "language_code",
  "abbreviation": "3-5_letters",
  "description": "Optional description",
  "copyright": "Copyright information"
}
```

## Upload Process

### Step-by-Step Guide

1. **Prepare Your File**
   - Ensure proper format
   - Verify text encoding (UTF-8 recommended)
   - Check for consistency

2. **Navigate to Upload Page**
   - Login to your account
   - Go to "Bible Texts" > "Upload"

3. **Select Upload Method**
   - Choose file upload or manual entry
   - For file upload, select format type

4. **Provide Metadata**
   - Bible version (select from list or add new)
   - Language
   - Source information (optional)
   - Copyright information (if applicable)

5. **Upload and Process**
   - Click "Upload" button
   - System validates file format
   - Text is parsed and stored
   - Progress is displayed

6. **Review and Confirm**
   - Review parsed results
   - Confirm or make corrections
   - Finalize upload

### File Size Limits

- Maximum file size: 50MB
- Recommended: 10MB or less for optimal processing
- For large files, consider splitting into books

### Processing Time

- Plain text: ~1,000 verses per second
- USFM/OSIS: ~500 verses per second
- JSON/XML: ~300 verses per second

## Text Parsing

### Parsing Pipeline

1. **File Validation**
   - Check file type and extension
   - Verify file size
   - Validate encoding

2. **Format Detection**
   - Auto-detect format if not specified
   - Validate format structure

3. **Text Extraction**
   - Extract raw text content
   - Normalize line endings
   - Clean special characters

4. **Reference Parsing**
   - Extract book, chapter, verse references
   - Validate reference format
   - Handle range references (e.g., "John 3:16-18")

5. **Content Processing**
   - Remove formatting markers (for USFM/OSIS)
   - Preserve meaningful structure
   - Handle footnotes and cross-references

6. **Database Storage**
   - Store in MongoDB
   - Create indexes for fast search
   - Establish relationships

### Example Parsing Flow

**Input (USFM):**
```usfm
\id GEN
\c 1
\v 1 In the beginning God created the heavens and the earth.
\v 2 The earth was without form and void...
```

**Parsed Output:**
```json
{
  "book": "Genesis",
  "chapter": 1,
  "verses": [
    {
      "number": 1,
      "text": "In the beginning God created the heavens and the earth.",
      "reference": "Genesis 1:1"
    },
    {
      "number": 2,
      "text": "The earth was without form and void...",
      "reference": "Genesis 1:2"
    }
  ],
  "version": "ESV",
  "language": "en"
}
```

## Data Structure

### Passage Document Structure

```javascript
{
  _id: ObjectId,
  reference: String,      // e.g., "John 3:16"
  book: String,           // e.g., "John"
  chapter: Number,        // e.g., 3
  verse: Number,          // e.g., 16
  text: String,           // Verse text
  version: String,        // e.g., "ESV"
  language: String,       // e.g., "en"
  formattedText: String,  // HTML formatted text
  footnotes: [
    {
      marker: String,
      content: String
    }
  ],
  crossReferences: [
    {
      reference: String,
      description: String
    }
  ],
  metadata: {
    source: String,
    copyright: String,
    license: String
  },
  createdAt: Date,
  updatedAt: Date,
  searchIndex: [String]   // For full-text search
}
```

### Version Document Structure

```javascript
{
  _id: ObjectId,
  name: String,           // e.g., "English Standard Version"
  abbreviation: String,   // e.g., "ESV"
  language: String,       // e.g., "en"
  description: String,    // Optional description
  copyright: String,      // Copyright information
  year: Number,           // Publication year
  publisher: String,      // Publisher name
  isPublic: Boolean,      // Available to all users
  createdBy: ObjectId,    // User who added version
  createdAt: Date,
  updatedAt: Date
}
```

## Version Management

### Adding New Versions

**Admin Interface:**
1. Navigate to Admin Dashboard
2. Select "Bible Versions"
3. Click "Add New Version"
4. Fill in version details
5. Save the version

**API Method:**
```bash
POST /api/versions
Authorization: Bearer <admin_token>

{
  "name": "New International Version",
  "abbreviation": "NIV",
  "language": "en",
  "description": "Modern English translation",
  "copyright": "Copyright © 2011 by Biblica, Inc.™",
  "year": 2011,
  "publisher": "Biblica"
}
```

### Version Visibility

- **Public Versions**: Available to all users
- **Private Versions**: Only available to specific users/groups
- **User-Uploaded Versions**: Only available to the uploading user (unless shared)

### Version Updates

When updating existing versions:
1. Create a new version document
2. Mark old version as "archived"
3. Provide migration path for user data
4. Notify users of changes

## Language Support

### Supported Languages

The system supports any language with proper Unicode encoding. Common languages include:

- English (en)
- Spanish (es)
- French (fr)
- German (de)
- Portuguese (pt)
- Chinese (zh)
- Russian (ru)
- Arabic (ar)
- Hebrew (he)
- Greek (el)

### Adding Language Support

1. **Add Language Code**
```bash
POST /api/languages
{
  "code": "he",
  "name": "Hebrew",
  "nativeName": "עברית",
  "direction": "rtl"
}
```

2. **Configure Text Processing**
- Add language-specific parsing rules
- Configure right-to-left support if needed
- Add language-specific search indexing

3. **Update UI**
- Add language to interface options
- Configure localization if needed

### Right-to-Left Languages

Special handling for RTL languages:
- CSS direction settings
- Text alignment
- Interface mirroring
- Cursor behavior

## Best Practices

### File Preparation

1. **Use Standard Formats**: USFM or OSIS preferred for accuracy
2. **Validate Content**: Check for missing verses or errors
3. **Consistent Encoding**: Use UTF-8 encoding
4. **Proper Structure**: Ensure consistent verse numbering
5. **Metadata**: Include version and copyright information

### Upload Process

1. **Start Small**: Test with a single book first
2. **Verify Parsing**: Check parsed results before finalizing
3. **Monitor Progress**: Watch for errors during upload
4. **Backup Data**: Keep original files for reference
5. **Document Sources**: Record where texts came from

### Version Management

1. **Use Standard Abbreviations**: Follow common conventions
2. **Include Copyright**: Respect intellectual property
3. **Document Changes**: Keep version history
4. **Test Thoroughly**: Verify new versions work correctly
5. **Communicate Updates**: Notify users of new versions

### Performance Optimization

1. **Batch Processing**: Upload books separately for large files
2. **Off-Peak Uploads**: Schedule large uploads during low traffic
3. **Compress Files**: Use ZIP for multiple files
4. **Validate First**: Check files before uploading
5. **Monitor Resources**: Watch server load during processing

## Troubleshooting

### Common Issues

**Issue: File Upload Fails**
- Check file size limits
- Verify file format
- Ensure proper encoding
- Check server logs

**Solution:**
```bash
# Check server logs
npm logs

# Test with smaller file
# Verify format matches expected structure
```

**Issue: Parsing Errors**
- Invalid reference format
- Missing verses
- Malformed markers
- Encoding issues

**Solution:**
```bash
# Validate file before upload
npm run validate <file>

# Check specific errors in UI
# Correct file and re-upload
```

**Issue: Slow Processing**
- Large file size
- Complex format
- Server load
- Network issues

**Solution:**
```bash
# Split file into smaller chunks
# Upload during off-peak hours
# Check server resources
# Optimize file format
```

**Issue: Missing Verses**
- Incorrect reference format
- Parsing failure
- Database error
- Validation issues

**Solution:**
```bash
# Check upload logs
# Verify source file integrity
# Re-upload with validation
# Contact support if persistent
```

### Debugging Tools

**Server-Side:**
```bash
# Enable verbose logging
DEBUG=parsing* npm start

# Check MongoDB logs
mongod --logpath /var/log/mongodb.log

# Test parsing locally
node scripts/testParser.js <file>
```

**Client-Side:**
```javascript
// Check upload progress
const onUploadProgress = (progressEvent) => {
  console.log(`Upload progress: ${Math.round((progressEvent.loaded / progressEvent.total) * 100)}%`);
};

// Validate before upload
const isValid = validateBibleFile(file);
```

## Advanced Features

### Bulk Import

For importing multiple versions:
```bash
POST /api/passages/bulk-import
Content-Type: multipart/form-data

Form data:
- files: Array of files
- versions: Array of version info
- language: string
```

### Version Comparison

Compare different versions of the same passage:
```bash
GET /api/passages/compare?reference=John+3:16&versions=ESV,NIV,KJV
```

### Text Analysis

Analyze uploaded texts:
```bash
GET /api/passages/:passageId/analysis
```

Returns:
- Word frequency
- Reading level
- Thematic analysis
- Cross-references

## Security Considerations

### File Upload Security

1. **Virus Scanning**: All uploaded files are scanned
2. **File Type Validation**: Strict format checking
3. **Size Limits**: Prevent resource exhaustion
4. **Content Validation**: Verify Bible text content
5. **Isolation**: Process in separate environment

### Copyright Compliance

1. **Respect Copyrights**: Only upload texts you have rights to
2. **Proper Attribution**: Include copyright information
3. **License Compliance**: Follow version licenses
4. **User Agreements**: Accept terms before upload
5. **DMCA Compliance**: Process takedown requests

## Integration with External Sources

### Approved Sources

The system can integrate with:
- Bible Gateway API
- YouVersion API
- Open Bible API
- Other approved sources

### Integration Process

1. **Obtain API Keys**: Register with source provider
2. **Configure Integration**: Add keys to admin settings
3. **Set Permissions**: Control who can use integration
4. **Monitor Usage**: Track API calls and limits
5. **Cache Results**: Store frequently accessed passages

## Future Enhancements

### Planned Features

1. **Automatic Version Updates**: Keep versions current
2. **Community Contributions**: User-submitted texts
3. **AI-Assisted Parsing**: Improved accuracy
4. **Audio Bible Support**: Text-to-speech integration
5. **Parallel Bible View**: Side-by-side version comparison

### Roadmap

**v1.1.0**
- Enhanced parsing accuracy
- Additional format support
- Improved error handling

**v1.2.0**
- Version comparison tools
- Bulk import improvements
- Community contribution system

**v1.3.0**
- AI-powered text analysis
- Audio Bible integration
- Advanced search operators

## Support

For Bible text management issues:
- Check documentation
- Review error messages
- Contact support with file samples
- Provide detailed error logs

## Contact

For questions about Bible text management:
- Email: bible-text@personal-concordance.com
- Support: support.personal-concordance.com
- Documentation: docs.personal-concordance.com/bible-text