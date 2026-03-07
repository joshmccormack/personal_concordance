/**
 * Bible API Test Script - Diagnose helloao.org API response structure
 * Run with: node test-bible-api.js
 */

const axios = require('axios');

const BIBLE_API_BASE_URL = 'https://bible.helloao.org/api';

async function testApiResponse() {
  const translation = 'BSB';
  const book = 'GEN';
  const chapter = 1;

  const url = `${BIBLE_API_BASE_URL}/${translation}/${book}/${chapter}.json`;

  console.log('='.repeat(80));
  console.log('BIBLE API RESPONSE DIAGNOSTIC');
  console.log('='.repeat(80));
  console.log(`\nRequest URL: ${url}`);
  console.log('\n' + '-'.repeat(80));

  try {
    const response = await axios.get(url, { timeout: 10000 });

    console.log('\n✅ API Request Successful!\n');

    console.log('RESPONSE STRUCTURE ANALYSIS:');
    console.log('-'.repeat(80));

    // Full response structure
    console.log('\n1. FULL RESPONSE DATA (JSON):');
    console.log(JSON.stringify(response.data, null, 2));

    console.log('\n' + '-'.repeat(80));

    // Check for different possible structures
    console.log('\n2. STRUCTURE CHECKS:');
    console.log('-'.repeat(80));

    // Check if response.data exists
    console.log(`\n   response.data exists: ${response.data !== undefined}`);
    console.log(`   typeof response.data: ${typeof response.data}`);
    console.log(`   Is Array.isArray(response.data): ${Array.isArray(response.data)}`);

    // Check for verses directly
    if (response.data && response.data.verses !== undefined) {
      console.log(`\n   ✅ response.data.verses EXISTS`);
      console.log(`   Is Array: ${Array.isArray(response.data.verses)}`);
      if (Array.isArray(response.data.verses)) {
        console.log(`   Length: ${response.data.verses.length}`);
        console.log(`   First verse sample: ${JSON.stringify(response.data.verses[0], null, 2)}`);
      }
    } else {
      console.log(`\n   ❌ response.data.verses NOT FOUND`);
    }

    // Check for chapter.verses
    if (response.data && response.data.chapter) {
      console.log(`\n   ✅ response.data.chapter EXISTS`);
      console.log(`   typeof response.data.chapter: ${typeof response.data.chapter}`);
      if (response.data.chapter.verses !== undefined) {
        console.log(`   ✅ response.data.chapter.verses EXISTS`);
        console.log(`   Is Array: ${Array.isArray(response.data.chapter.verses)}`);
        if (Array.isArray(response.data.chapter.verses)) {
          console.log(`   Length: ${response.data.chapter.verses.length}`);
          console.log(`   First verse sample: ${JSON.stringify(response.data.chapter.verses[0], null, 2)}`);
        }
      } else {
        console.log(`\n   ❌ response.data.chapter.verses NOT FOUND`);
        console.log(`   Keys in response.data.chapter: ${Object.keys(response.data.chapter)}`);
      }
    } else {
      console.log(`\n   ❌ response.data.chapter NOT FOUND`);
    }

    // Check all keys at top level
    if (response.data && typeof response.data === 'object') {
      console.log(`\n   Top-level keys in response.data: ${Object.keys(response.data)}`);
    }

    console.log('\n' + '-'.repeat(80));

    // Look for nested verse arrays
    console.log('\n3. DEEP STRUCTURE EXPLORATION:');
    console.log('-'.repeat(80));

    function exploreObject(obj, path = '', maxDepth = 5, currentDepth = 0) {
      if (currentDepth > maxDepth) return;
      if (obj === null || typeof obj !== 'object') return;

      if (Array.isArray(obj)) {
        console.log(`\n   ${path}: ARRAY with ${obj.length} items`);
        if (obj.length > 0) {
          console.log(`   First item keys: ${Object.keys(obj[0])}`);
          console.log(`   First item sample: ${JSON.stringify(obj[0]).substring(0, 200)}...`);
        }
        return;
      }

      for (const key of Object.keys(obj)) {
        const currentPath = path ? `${path}.${key}` : key;
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          if (Array.isArray(obj[key])) {
            console.log(`\n   ${currentPath}: ARRAY with ${obj[key].length} items`);
            if (obj[key].length > 0) {
              console.log(`   First item keys: ${Object.keys(obj[key][0])}`);
            }
          } else {
            exploreObject(obj[key], currentPath, maxDepth, currentDepth + 1);
          }
        }
      }
    }

    exploreObject(response.data);

    console.log('\n' + '-'.repeat(80));
    console.log('\n4. TESTING NEW PARSING LOGIC:');
    console.log('-'.repeat(80));

    // Test the new parsing logic
    if (response.data && response.data.chapter && response.data.chapter.content && Array.isArray(response.data.chapter.content)) {
      const verses = response.data.chapter.content
        .filter(item => item.type === 'verse')
        .map(item => ({
          number: item.number,
          text: Array.isArray(item.content)
            ? item.content.filter(c => typeof c === 'string').join(' ')
            : (typeof item.content === 'string' ? item.content : '')
        }));

      console.log(`\n   ✅ Parsed ${verses.length} verses from chapter.content`);
      if (verses.length > 0) {
        console.log(`\n   First 3 verses (clean):`);
        verses.slice(0, 3).forEach(v => {
          console.log(`   Verse ${v.number}: ${v.text.substring(0, 80)}...`);
        });
      }
    } else {
      console.log(`\n   ❌ Could not parse verses from chapter.content`);
    }

    console.log('\n' + '='.repeat(80));
    console.log('END OF DIAGNOSTIC');
    console.log('='.repeat(80));

  } catch (error) {
    console.log('\n❌ API Request Failed!\n');
    console.log('Error:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Response data:', error.response.data);
    }
  }
}

testApiResponse();
