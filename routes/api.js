const express = require('express');
const db = require('../database/init');
const JusbrassilScraper = require('../scraper/index');
const JuridicalAnalyzer = require('../utils/analyzer');
const router = express.Router();

// Buscar documentos
router.get('/search', (req, res) => {
  const { q, type, limit = 50, offset = 0 } = req.query;
  
  let query = `
    SELECT id, title, type, source, content, publication_date, original_url, created_at
    FROM documents
    WHERE 1=1
  `;
  const params = [];
  
  if (q) {
    query += ` AND (title LIKE ? OR content LIKE ?)`;
    params.push(`%${q}%`, `%${q}%`);
  }
  
  if (type && type !== 'all') {
    query += ` AND type = ?`;
    params.push(type);
  }
  
  query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    // Contar total
    let countQuery = `SELECT COUNT(*) as total FROM documents WHERE 1=1`;
    const countParams = [];
    
    if (q) {
      countQuery += ` AND (title LIKE ? OR content LIKE ?)`;
      countParams.push(`%${q}%`, `%${q}%`);
    }
    
    if (type && type !== 'all') {
      countQuery += ` AND type = ?`;
      countParams.push(type);
    }
    
    db.get(countQuery, countParams, (err, countRow) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      res.json({
        results: rows,
        total: countRow.total,
        page: Math.floor(offset / limit) + 1,
        totalPages: Math.ceil(countRow.total / limit)
      });
    });
  });
});

// Obter documento por ID
router.get('/document/:id', (req, res) => {
  const { id } = req.params;
  
  db.get(
    'SELECT * FROM documents WHERE id = ?',
    [id],
    (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (!row) {
        res.status(404).json({ error: 'Documento não encontrado' });
        return;
      }
      
      res.json(row);
    }
  );
});

// Executar scraping
router.post('/scrape', async (req, res) => {
  const { searchTerm, types = ['jurisprudencia', 'diario', 'legislacao'] } = req.body;
  
  if (!searchTerm) {
    return res.status(400).json({ error: 'Termo de busca é obrigatório' });
  }
  
  try {
    const scraper = new JusbrassilScraper();
    await scraper.init();
    
    const results = await scraper.scrapeAll(searchTerm);
    await scraper.close();
    
    res.json({
      message: 'Scraping concluído',
      results: results.length,
      searchTerm
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Estatísticas
router.get('/stats', (req, res) => {
  const queries = [
    'SELECT COUNT(*) as total FROM documents',
    'SELECT type, COUNT(*) as count FROM documents GROUP BY type',
    'SELECT DATE(created_at) as date, COUNT(*) as count FROM documents GROUP BY DATE(created_at) ORDER BY date DESC LIMIT 7'
  ];
  
  Promise.all(queries.map(query => 
    new Promise((resolve, reject) => {
      db.all(query, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    })
  )).then(([total, byType, byDate]) => {
    res.json({
      total: total[0].total,
      byType,
      byDate
    });
  }).catch(err => {
    res.status(500).json({ error: err.message });
  });
});

// Analisar documento
router.get('/analyze/:id', async (req, res) => {
  const { id } = req.params;
  
  db.get(
    'SELECT * FROM documents WHERE id = ?',
    [id],
    async (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (!row) {
        res.status(404).json({ error: 'Documento não encontrado' });
        return;
      }
      
      try {
        const analyzer = new JuridicalAnalyzer();
        const analysis = await analyzer.analyzeDocument(row);
        res.json(analysis);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    }
  );
});

// Exportar resultados
router.get('/export', (req, res) => {
  const { format = 'json', q, type } = req.query;
  
  let query = 'SELECT * FROM documents WHERE 1=1';
  const params = [];
  
  if (q) {
    query += ' AND (title LIKE ? OR content LIKE ?)';
    params.push(`%${q}%`, `%${q}%`);
  }
  
  if (type && type !== 'all') {
    query += ' AND type = ?';
    params.push(type);
  }
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (format === 'csv') {
      const csv = [
        'ID,Título,Tipo,Fonte,Data,URL',
        ...rows.map(row => 
          `${row.id},"${row.title}","${row.type}","${row.source}","${row.publication_date}","${row.original_url}"`
        )
      ].join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=jusbrasil_export.csv');
      res.send(csv);
    } else {
      res.json(rows);
    }
  });
});

module.exports = router;