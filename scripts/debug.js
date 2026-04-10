import puppeteer from 'puppeteer';

async function test() {
  const browser = await puppeteer.launch({
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    const url = 'https://mkwlounge.gg/ladder/?ladder_type=rt&hide_unranked=0&full=1';
    
    console.log('Opening:', url);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 120000 });

    // Check what tables exist
    const tables = await page.evaluate(() => {
      const t = document.querySelectorAll('table');
      return `Found ${t.length} tables`;
    });
    console.log(tables);

    // Check table structure
    const html = await page.evaluate(() => {
      const table = document.querySelector('table');
      if (!table) return 'No table found';
      
      const rows = table.querySelectorAll('tr');
      let result = `Table has ${rows.length} rows\n\n`;
      
      // Show first 5 rows
      for (let i = 0; i < Math.min(5, rows.length); i++) {
        const cells = rows[i].querySelectorAll('td, th');
        result += `Row ${i}: ${cells.length} cells\n`;
        for (let j = 0; j < cells.length; j++) {
          result += `  Cell ${j}: "${cells[j].textContent?.trim().substring(0, 50)}"\n`;
        }
      }
      
      return result;
    });

    console.log(html);

    // Wait for user input
    console.log('\nPress Enter to close browser...');
    await new Promise(resolve => {
      process.stdin.once('data', resolve);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
  }
}

test();