/**
 * Bible API Service - Integration with helloao.org Bible API
 * Provides access to multiple Bible translations without requiring file uploads
 */

const axios = require('axios');

// Bible API configuration
const BIBLE_API_BASE_URL = 'https://bible.helloao.org/api';

// Available Bible translations mapping (based on actual API available_translations.json)
const AVAILABLE_TRANSLATIONS = {
  'BSB': { id: 'BSB', name: 'Berean Standard Bible', language: 'en' },
  'WEB': { id: 'ENGWEBP', name: 'World English Bible', language: 'en' },
  'GHT': { id: 'GHT', name: 'Garth\'s Hyper-literal Translation', language: 'en' }
};

// Book name to standard abbreviation mapping
const BOOK_ABBREVIATIONS = {
  'Genesis': 'GEN', 'Exodus': 'EXO', 'Leviticus': 'LEV', 'Numbers': 'NUM', 'Deuteronomy': 'DEU',
  'Joshua': 'JOS', 'Judges': 'JDG', 'Ruth': 'RUT', '1 Samuel': '1SA', '2 Samuel': '2SA',
  '1 Kings': '1KI', '2 Kings': '2KI', '1 Chronicles': '1CH', '2 Chronicles': '2CH', 'Ezra': 'EZR',
  'Nehemiah': 'NEH', 'Esther': 'EST', 'Job': 'JOB', 'Psalms': 'PSA', 'Proverbs': 'PRO',
  'Ecclesiastes': 'ECC', 'Song of Solomon': 'SNG', 'Isaiah': 'ISA', 'Jeremiah': 'JER', 'Lamentations': 'LAM',
  'Ezekiel': 'EZK', 'Daniel': 'DAN', 'Hosea': 'HOS', 'Joel': 'JOL', 'Amos': 'AMO',
  'Obadiah': 'OBA', 'Jonah': 'JON', 'Micah': 'MIC', 'Nahum': 'NAM', 'Habakkuk': 'HAB',
  'Zephaniah': 'ZEP', 'Haggai': 'HAG', 'Zechariah': 'ZEC', 'Malachi': 'MAL',
  'Matthew': 'MAT', 'Mark': 'MRK', 'Luke': 'LUK', 'John': 'JHN', 'Acts': 'ACT',
  'Romans': 'ROM', '1 Corinthians': '1CO', '2 Corinthians': '2CO', 'Galatians': 'GAL', 'Ephesians': 'EPH',
  'Philippians': 'PHP', 'Colossians': 'COL', '1 Thessalonians': '1TH', '2 Thessalonians': '2TH', '1 Timothy': '1TI',
  '2 Timothy': '2TI', 'Titus': 'TIT', 'Philemon': 'PHM', 'Hebrews': 'HEB', 'James': 'JAS',
  '1 Peter': '1PE', '2 Peter': '2PE', '1 John': '1JN', '2 John': '2JN', '3 John': '3JN',
  'Jude': 'JUD', 'Revelation': 'REV'
};

class BibleApiService {
  /**
   * Get all available Bible translations
   */
  static getAvailableTranslations() {
    return Object.entries(AVAILABLE_TRANSLATIONS).map(([code, info]) => ({
      code,
      ...info
    }));
  }

  /**
   * Get a specific translation by code
   */
  static getTranslation(code) {
    return AVAILABLE_TRANSLATIONS[code.toUpperCase()] || null;
  }

  /**
   * Fetch a specific passage from the Bible API
   * @param {string} reference - Bible reference (e.g., "John 3:16")
   * @param {string} translation - Translation code (e.g., "KJV")
   */
  static async fetchPassage(reference, translation = 'BSB') {
    try {
      const translationInfo = this.getTranslation(translation);
      if (!translationInfo) {
        throw new Error(`Translation ${translation} not available`);
      }

      const parsedRef = this._parseReference(reference);
      if (!parsedRef) {
        throw new Error(`Invalid reference format: ${reference}`);
      }

      const bookAbbr = BOOK_ABBREVIATIONS[parsedRef.book];
      if (!bookAbbr) {
        throw new Error(`Unknown book: ${parsedRef.book}`);
      }

      const url = `${BIBLE_API_BASE_URL}/${translationInfo.id}/${bookAbbr}/${parsedRef.chapter}.json`;
      console.log('Fetching from:', url);
      const response = await axios.get(url, { timeout: 10000 });

      console.log('API Response structure:', JSON.stringify(response.data, null, 2).substring(0, 500));

      // Parse the actual helloao API response structure
      // Verses are in response.data.chapter.content array with type: "verse"
      let verses = null;
      if (response.data && response.data.chapter && response.data.chapter.content && Array.isArray(response.data.chapter.content)) {
        // Extract verse items from the content array
        // Content can be array of strings and objects with text property
        verses = response.data.chapter.content
          .filter(item => item.type === 'verse')
          .map(item => ({
            number: item.number,
            text: Array.isArray(item.content)
              ? item.content
                  .map(c => {
                    if (typeof c === 'string') return c;
                    if (c && typeof c === 'object' && c.text) return c.text;
                    return '';
                  })
                  .filter(t => t)
                  .join(' ')
              : (typeof item.content === 'string' ? item.content : '')
          }));
      } else if (response.data && response.data.verses && Array.isArray(response.data.verses)) {
        // Fallback for older/simple format
        verses = response.data.verses;
      }

      if (!verses || !Array.isArray(verses) || verses.length === 0) {
        console.error('Unexpected API response:', response.data);
        throw new Error('Invalid response from Bible API - unexpected data structure');
      }
      const startVerse = parsedRef.verseStart || 1;
      const endVerse = parsedRef.verseEnd || startVerse;

      const selectedVerses = verses.filter(v => 
        v.number >= startVerse && v.number <= endVerse
      );

      if (selectedVerses.length === 0) {
        throw new Error(`Verses ${startVerse}-${endVerse} not found in ${reference}`);
      }

      const text = selectedVerses.map(v => v.text).join(' ');

      return {
        reference: `${parsedRef.book} ${parsedRef.chapter}:${startVerse}${endVerse !== startVerse ? `-${endVerse}` : ''}`,
        text: text.trim(),
        version: translation,
        language: translationInfo.language,
        book: parsedRef.book,
        chapter: parsedRef.chapter,
        verseStart: startVerse,
        verseEnd: endVerse,
        translationName: translationInfo.name
      };
    } catch (error) {
      console.error('Bible API fetch error:', error.message);
      throw new Error(`Failed to fetch passage: ${error.message}`);
    }
  }

  /**
   * Fetch a chapter from the Bible API
   * @param {string} book - Book name
   * @param {number} chapter - Chapter number
   * @param {string} translation - Translation code
   */
  static async fetchChapter(book, chapter, translation = 'BSB') {
    try {
      const translationInfo = this.getTranslation(translation);
      if (!translationInfo) {
        throw new Error(`Translation ${translation} not available`);
      }

      const bookAbbr = BOOK_ABBREVIATIONS[book];
      if (!bookAbbr) {
        throw new Error(`Unknown book: ${book}`);
      }

      const url = `${BIBLE_API_BASE_URL}/${translationInfo.id}/${bookAbbr}/${chapter}.json`;
      console.log('Fetching chapter from:', url);
      const response = await axios.get(url, { timeout: 10000 });

      // Parse the actual helloao API response structure
      // Verses are in response.data.chapter.content array with type: "verse"
      let verses = null;
      if (response.data && response.data.chapter && response.data.chapter.content && Array.isArray(response.data.chapter.content)) {
        // Extract verse items from the content array
        // Content can be array of strings and objects with text property
        verses = response.data.chapter.content
          .filter(item => item.type === 'verse')
          .map(item => ({
            number: item.number,
            text: Array.isArray(item.content)
              ? item.content
                  .map(c => {
                    if (typeof c === 'string') return c;
                    if (c && typeof c === 'object' && c.text) return c.text;
                    return '';
                  })
                  .filter(t => t)
                  .join(' ')
              : (typeof item.content === 'string' ? item.content : '')
          }));
      } else if (response.data && response.data.verses && Array.isArray(response.data.verses)) {
        // Fallback for older/simple format
        verses = response.data.verses;
      }

      if (!verses || !Array.isArray(verses) || verses.length === 0) {
        console.error('Unexpected API response:', response.data);
        throw new Error('Invalid response from Bible API - unexpected data structure');
      }
      const text = verses.map(v => `${v.number}. ${v.text}`).join(' ');

      return {
        reference: `${book} ${chapter}`,
        text: text.trim(),
        version: translation,
        language: translationInfo.language,
        book,
        chapter,
        verseStart: 1,
        verseEnd: verses.length,
        translationName: translationInfo.name,
        verses: verses.map(v => ({ number: v.number, text: v.text }))
      };
    } catch (error) {
      console.error('Bible API fetch error:', error.message);
      throw new Error(`Failed to fetch chapter: ${error.message}`);
    }
  }

  /**
   * Parse a Bible reference string
   * Supports formats like:
   * - "John 3:16"
   * - "Genesis 1:1-3"
   * - "Psalms 23"
   */
  static _parseReference(reference) {
    const trimmedRef = reference.trim();

    // Format: Book Chapter:Verse-Verse
    let match = trimmedRef.match(/^(\d?\s*[A-Za-z\s]+)\s+(\d+):(\d+)\s*-\s*(\d+)$/);
    if (match) {
      return {
        book: match[1].trim(),
        chapter: parseInt(match[2]),
        verseStart: parseInt(match[3]),
        verseEnd: parseInt(match[4])
      };
    }

    // Format: Book Chapter:Verse
    match = trimmedRef.match(/^(\d?\s*[A-Za-z\s]+)\s+(\d+):(\d+)$/);
    if (match) {
      return {
        book: match[1].trim(),
        chapter: parseInt(match[2]),
        verseStart: parseInt(match[3]),
        verseEnd: null
      };
    }

    // Format: Book Chapter
    match = trimmedRef.match(/^(\d?\s*[A-Za-z\s]+)\s+(\d+)$/);
    if (match) {
      return {
        book: match[1].trim(),
        chapter: parseInt(match[2]),
        verseStart: null,
        verseEnd: null
      };
    }

    return null;
  }

  /**
   * Search for passages by keyword
   * Note: The helloao API doesn't have a search endpoint, so this is a placeholder
   * for future integration with a search-enabled Bible API
   */
  static async searchPassages(query, translation = 'BSB') {
    // This would require a Bible API with search functionality
    // For now, return an empty array
    console.warn('Search functionality not available with helloao API');
    return [];
  }
}

module.exports = BibleApiService;
