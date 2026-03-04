
const puppeteer = require('puppeteer');

async function testBrowser() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  try {
    // Navigate to login page
    console.log('Navigating to login page...');
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2', timeout: 30000 });

    // Wait for login form to load
    await page.waitForSelector('form');

    // Fill in login form
    console.log('Filling login form...');
    await page.type('input[type="email"]', 'testuser@example.com');
    await page.type('input[type="password"]', 'testpassword');

    // Click login button
    console.log('Clicking login button...');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click('button[type="submit"]')
    ]);

    // Check if login was successful (should be on dashboard)
    console.log('Checking login success...');
    const url = await page.url();
    console.log('Current URL:', url);

    if (url.includes('/dashboard')) {
      console.log('✅ Login successful');

      // Check for user info on dashboard
      const userInfo = await page.evaluate(() => {
        const userElements = document.querySelectorAll('[data-user-info]');
        if (userElements.length > 0) {
          return userElements[0].textContent.trim();
        }
        return null;
      });

      if (userInfo) {
        console.log('User info on dashboard:', userInfo);
      }

    } else {
      console.log('❌ Login failed. Current URL:', url);

      // Check for error messages
      const errors = await page.evaluate(() => {
        const errorElements = document.querySelectorAll('.error, .alert-danger');
        return Array.from(errorElements).map(el => el.textContent.trim());
      });

      if (errors.length > 0) {
        console.log('Errors on page:', errors);
      }
    }

    // Take a screenshot
    await page.screenshot({ path: 'login-result.png' });
    console.log('Screenshot taken: login-result.png');

  } catch (error) {
    console.error('❌ Error:', error.message);

    if (error.response) {
      console.error('Response status:', error.response.status());
      console.error('Response text:', await error.response.text());
    }
  } finally {
    await browser.close();
  }
}

// Run the test
testBrowser();
