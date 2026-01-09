const { bibleVersions } = require('../config/config');

class BibleParser {
  
  // Parse Bible text and extract passages
  static parseBibleText(text, version = 'ESV', language = 'en') {
    // Normalize the text - remove extra whitespace and standardize line breaks
    const normalizedText = text
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n+/g, '\n')
      .trim();
    
    // Split into potential verses/paragraphs
    const lines = normalizedText.split('\n');
    
    const passages = [];
    let currentPassage = null;
    
    for (const line of lines) {
      if (this._isReferenceLine(line)) {
        // Save previous passage if exists
        if (currentPassage) {
          passages.push(currentPassage);
        }
        
        // Start new passage
        const referenceInfo = this._parseReference(line);
        if (referenceInfo) {
          currentPassage = {
            reference: referenceInfo.fullReference,
            text: '',
            version,
            language,
            book: referenceInfo.book,
            chapter: referenceInfo.chapter,
            verseStart: referenceInfo.verseStart,
            verseEnd: referenceInfo.verseEnd || referenceInfo.verseStart
          };
        }
      } else if (currentPassage) {
        // Add text to current passage
        if (currentPassage.text) {
          currentPassage.text += ' ' + line.trim();
        } else {
          currentPassage.text = line.trim();
        }
      }
    }
    
    // Add the last passage if it exists
    if (currentPassage) {
      passages.push(currentPassage);
    }
    
    return passages;
  }
  
  // Check if a line contains a Bible reference
  static _isReferenceLine(line) {
    const trimmedLine = line.trim();
    
    // Common Bible reference patterns
    const referencePatterns = [
      /^\d?\s*[A-Za-z]+\s+\d+:\d+/, // Book Chapter:Verse (e.g., Genesis 1:1)
      /^\d?\s*[A-Za-z]+\s+\d+:\d+-\d+/, // Book Chapter:Verse-Verse (e.g., Genesis 1:1-3)
      /^\d?\s*[A-Za-z]+\s+\d+$/, // Book Chapter (e.g., Genesis 1)
      /^\d?\s*[A-Za-z]+\s+\d+-\d+$/, // Book Chapter-Chapter (e.g., Genesis 1-2)
      /^\d?\s*[A-Za-z]+\s+\d+:\d+-\d+:\d+/, // Book Chapter:Verse-Chapter:Verse
      /^Psalm\s+\d+$/, // Psalm reference
      /^Ps\.?\s+\d+$/, // Ps. reference
      /^\d?\s*[A-Za-z]+\s+\d+[a-z]?$/, // Book Chapter with letter (e.g., 1 Corinthians 1a)
    ];
    
    return referencePatterns.some(pattern => pattern.test(trimmedLine));
  }
  
  // Parse reference line into components
  static _parseReference(line) {
    const trimmedLine = line.trim();
    
    // Try different reference formats
    const formats = [
      // Format: Book Chapter:Verse-Verse (e.g., Genesis 1:1-3)
      { 
        regex: /^(\d?\s*[A-Za-z]+)\s+(\d+):(\d+)-(\d+)$/,
        parse: (match) => ({
          book: match[1].trim(),
          chapter: parseInt(match[2]),
          verseStart: parseInt(match[3]),
          verseEnd: parseInt(match[4]),
          fullReference: trimmedLine
        })
      },
      // Format: Book Chapter:Verse (e.g., Genesis 1:1)
      { 
        regex: /^(\d?\s*[A-Za-z]+)\s+(\d+):(\d+)$/,
        parse: (match) => ({
          book: match[1].trim(),
          chapter: parseInt(match[2]),
          verseStart: parseInt(match[3]),
          verseEnd: null,
          fullReference: trimmedLine
        })
      },
      // Format: Book Chapter (e.g., Genesis 1)
      { 
        regex: /^(\d?\s*[A-Za-z]+)\s+(\d+)$/,
        parse: (match) => ({
          book: match[1].trim(),
          chapter: parseInt(match[2]),
          verseStart: 1,
          verseEnd: null,
          fullReference: trimmedLine
        })
      },
      // Format: Book Chapter-Chapter (e.g., Genesis 1-2)
      { 
        regex: /^(\d?\s*[A-Za-z]+)\s+(\d+)-(\d+)$/,
        parse: (match) => ({
          book: match[1].trim(),
          chapter: parseInt(match[2]),
          verseStart: 1,
          verseEnd: null,
          fullReference: trimmedLine
        })
      },
      // Format: Book Chapter:Verse-Chapter:Verse
      { 
        regex: /^(\d?\s*[A-Za-z]+)\s+(\d+):(\d+)-(\d+):(\d+)$/,
        parse: (match) => ({
          book: match[1].trim(),
          chapter: parseInt(match[2]),
          verseStart: parseInt(match[3]),
          verseEnd: parseInt(match[5]),
          fullReference: trimmedLine
        })
      }
    ];
    
    for (const format of formats) {
      const match = trimmedLine.match(format.regex);
      if (match) {
        return format.parse(match);
      }
    }
    
    return null;
  }
  
  // Validate Bible version
  static isValidVersion(version) {
    return bibleVersions.includes(version);
  }
  
  // Validate language code
  static isValidLanguage(language) {
    const validLanguages = ['en', 'es', 'fr', 'de', 'pt', 'it', 'ru', 'zh', 'ja', 'ko'];
    return validLanguages.includes(language);
  }
  
  // Standardize book names
  static standardizeBookName(bookName) {
    const bookMappings = {
      'Gen': 'Genesis', 'Exod': 'Exodus', 'Ex': 'Exodus',
      'Lev': 'Leviticus', 'Num': 'Numbers', 'Deut': 'Deuteronomy',
      'Josh': 'Joshua', 'Judg': 'Judges', 'Ruth': 'Ruth',
      '1 Sam': '1 Samuel', '2 Sam': '2 Samuel', '1 Kgs': '1 Kings',
      '2 Kgs': '2 Kings', '1 Chr': '1 Chronicles', '2 Chr': '2 Chronicles',
      'Ezra': 'Ezra', 'Neh': 'Nehemiah', 'Esth': 'Esther',
      'Job': 'Job', 'Ps': 'Psalms', 'Psalm': 'Psalms',
      'Prov': 'Proverbs', 'Eccl': 'Ecclesiastes', 'Song': 'Song of Solomon',
      'Isa': 'Isaiah', 'Jer': 'Jeremiah', 'Lam': 'Lamentations',
      'Ezek': 'Ezekiel', 'Dan': 'Daniel', 'Hos': 'Hosea',
      'Joel': 'Joel', 'Amos': 'Amos', 'Obad': 'Obadiah',
      'Jonah': 'Jonah', 'Mic': 'Micah', 'Nah': 'Nahum',
      'Hab': 'Habakkuk', 'Zeph': 'Zephaniah', 'Hag': 'Haggai',
      'Zech': 'Zechariah', 'Mal': 'Malachi',
      'Matt': 'Matthew', 'Mk': 'Mark', 'Lk': 'Luke', 'Jn': 'John',
      'Acts': 'Acts', 'Rom': 'Romans', '1 Cor': '1 Corinthians',
      '2 Cor': '2 Corinthians', 'Gal': 'Galatians', 'Eph': 'Ephesians',
      'Phil': 'Philippians', 'Col': 'Colossians', '1 Thess': '1 Thessalonians',
      '2 Thess': '2 Thessalonians', '1 Tim': '1 Timothy', '2 Tim': '2 Timothy',
      'Titus': 'Titus', 'Phlm': 'Philemon', 'Heb': 'Hebrews',
      'Jas': 'James', '1 Pet': '1 Peter', '2 Pet': '2 Peter',
      '1 Jn': '1 John', '2 Jn': '2 John', '3 Jn': '3 John',
      'Jude': 'Jude', 'Rev': 'Revelation'
    };
    
    return bookMappings[bookName] || bookName;
  }
}

module.exports = BibleParser;