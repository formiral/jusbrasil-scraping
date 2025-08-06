const puppeteer = require('puppeteer');
const db = require('../database/init');
require('dotenv').config();

class JusbrassilScraper {
  constructor() {
    this.baseUrl = 'https://www.jusbrasil.com.br';
    this.maxPages = parseInt(process.env.MAX_PAGES) || 5;
    this.delay = parseInt(process.env.DELAY_BETWEEN_REQUESTS) || 2000;
    this.userAgents = process.env.USER_AGENTS.split(',');
  }

  async init() {
    this.browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  }

  getRandomUserAgent() {
    return this.userAgents[Math.floor(Math.random() * this.userAgents.length)];
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async scrapeJurisprudencia(searchTerm, maxPages = 3) {
    const page = await this.browser.newPage();
    await page.setUserAgent(this.getRandomUserAgent());
    
    const results = [];
    
    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      try {
        const url = `${this.baseUrl}/jurisprudencia/busca?q=${encodeURIComponent(searchTerm)}&p=${pageNum}`;
        console.log(`Scraping jurisprudência: ${url}`);
        
        await page.goto(url, { waitUntil: 'networkidle2' });
        await this.delay(this.delay);

        const pageResults = await page.evaluate(() => {
          const items = [];
          const resultElements = document.querySelectorAll('.SearchResult');
          
          resultElements.forEach(element => {
            const titleEl = element.querySelector('h3 a, .SearchResult-title a');
            const contentEl = element.querySelector('.SearchResult-content, .SearchResult-summary');
            const sourceEl = element.querySelector('.SearchResult-source, .SearchResult-court');
            const dateEl = element.querySelector('.SearchResult-date');
            
            if (titleEl) {
              items.push({
                title: titleEl.textContent.trim(),
                content: contentEl ? contentEl.textContent.trim() : '',
                source: sourceEl ? sourceEl.textContent.trim() : '',
                date: dateEl ? dateEl.textContent.trim() : '',
                url: titleEl.href,
                type: 'jurisprudencia'
              });
            }
          });
          
          return items;
        });

        results.push(...pageResults);
        console.log(`Página ${pageNum}: ${pageResults.length} resultados`);
        
      } catch (error) {
        console.error(`Erro na página ${pageNum}:`, error.message);
      }
    }
    
    await page.close();
    return results;
  }

  async scrapeDiarios(searchTerm, maxPages = 3) {
    const page = await this.browser.newPage();
    await page.setUserAgent(this.getRandomUserAgent());
    
    const results = [];
    
    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      try {
        const url = `${this.baseUrl}/diarios/busca?q=${encodeURIComponent(searchTerm)}&p=${pageNum}`;
        console.log(`Scraping diários: ${url}`);
        
        await page.goto(url, { waitUntil: 'networkidle2' });
        await this.delay(this.delay);

        const pageResults = await page.evaluate(() => {
          const items = [];
          const resultElements = document.querySelectorAll('.SearchResult, .DiaryResult');
          
          resultElements.forEach(element => {
            const titleEl = element.querySelector('h3 a, .DiaryResult-title a');
            const contentEl = element.querySelector('.SearchResult-content, .DiaryResult-content');
            const sourceEl = element.querySelector('.SearchResult-source, .DiaryResult-source');
            const dateEl = element.querySelector('.SearchResult-date, .DiaryResult-date');
            
            if (titleEl) {
              items.push({
                title: titleEl.textContent.trim(),
                content: contentEl ? contentEl.textContent.trim() : '',
                source: sourceEl ? sourceEl.textContent.trim() : '',
                date: dateEl ? dateEl.textContent.trim() : '',
                url: titleEl.href,
                type: 'diario'
              });
            }
          });
          
          return items;
        });

        results.push(...pageResults);
        console.log(`Página ${pageNum}: ${pageResults.length} resultados`);
        
      } catch (error) {
        console.error(`Erro na página ${pageNum}:`, error.message);
      }
    }
    
    await page.close();
    return results;
  }

  async scrapeLegislacao(searchTerm, maxPages = 3) {
    const page = await this.browser.newPage();
    await page.setUserAgent(this.getRandomUserAgent());
    
    const results = [];
    
    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      try {
        const url = `${this.baseUrl}/legislacao/busca?q=${encodeURIComponent(searchTerm)}&p=${pageNum}`;
        console.log(`Scraping legislação: ${url}`);
        
        await page.goto(url, { waitUntil: 'networkidle2' });
        await this.delay(this.delay);

        const pageResults = await page.evaluate(() => {
          const items = [];
          const resultElements = document.querySelectorAll('.SearchResult, .LegislationResult');
          
          resultElements.forEach(element => {
            const titleEl = element.querySelector('h3 a, .LegislationResult-title a');
            const contentEl = element.querySelector('.SearchResult-content, .LegislationResult-summary');
            const sourceEl = element.querySelector('.SearchResult-source, .LegislationResult-source');
            const dateEl = element.querySelector('.SearchResult-date, .LegislationResult-date');
            
            if (titleEl) {
              items.push({
                title: titleEl.textContent.trim(),
                content: contentEl ? contentEl.textContent.trim() : '',
                source: sourceEl ? sourceEl.textContent.trim() : '',
                date: dateEl ? dateEl.textContent.trim() : '',
                url: titleEl.href,
                type: 'legislacao'
              });
            }
          });
          
          return items;
        });

        results.push(...pageResults);
        console.log(`Página ${pageNum}: ${pageResults.length} resultados`);
        
      } catch (error) {
        console.error(`Erro na página ${pageNum}:`, error.message);
      }
    }
    
    await page.close();
    return results;
  }

  async saveToDatabase(results) {
    return new Promise((resolve, reject) => {
      const stmt = db.prepare(`
        INSERT INTO documents (title, type, source, content, publication_date, original_url, keywords)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      let saved = 0;
      results.forEach(result => {
        stmt.run([
          result.title,
          result.type,
          result.source,
          result.content,
          result.date,
          result.url,
          result.title + ' ' + result.content
        ], (err) => {
          if (err) {
            console.error('Erro ao salvar:', err);
          } else {
            saved++;
          }
        });
      });

      stmt.finalize((err) => {
        if (err) reject(err);
        else {
          console.log(`${saved} documentos salvos no banco`);
          resolve(saved);
        }
      });
    });
  }

  async scrapeAll(searchTerm) {
    console.log(`Iniciando scraping para: ${searchTerm}`);
    
    const allResults = [];
    
    // Scrape jurisprudência
    const jurisprudencia = await this.scrapeJurisprudencia(searchTerm, 2);
    allResults.push(...jurisprudencia);
    
    await this.delay(this.delay);
    
    // Scrape diários
    const diarios = await this.scrapeDiarios(searchTerm, 2);
    allResults.push(...diarios);
    
    await this.delay(this.delay);
    
    // Scrape legislação
    const legislacao = await this.scrapeLegislacao(searchTerm, 2);
    allResults.push(...legislacao);
    
    // Salvar no banco
    if (allResults.length > 0) {
      await this.saveToDatabase(allResults);
    }
    
    return allResults;
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  (async () => {
    const scraper = new JusbrassilScraper();
    await scraper.init();
    
    const searchTerms = process.env.DEFAULT_SEARCH_TERMS.split(',');
    
    for (const term of searchTerms) {
      try {
        await scraper.scrapeAll(term.trim());
        await scraper.delay(3000); // Delay entre termos
      } catch (error) {
        console.error(`Erro ao processar termo "${term}":`, error);
      }
    }
    
    await scraper.close();
    console.log('Scraping concluído!');
  })();
}

module.exports = JusbrassilScraper;