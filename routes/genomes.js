/**
 * Genomes API Routes
 * 
 * Handles CRUD operations for genomes data.
 */

const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

/**
 * POST /api/genomes
 * Create a new genome record
 * 
 * Body:
 * {
 *   "world_id": "CONSILIUM_RENDER_EU_1",
 *   "dna": "{...}",
 *   "cagr": 185.45,
 *   "cagr_st_dev": 15.5,
 *   "success_rate": 0.88,
 *   "results": "[...]",
 *   "fitness": 0.987
 * }
 */
router.post('/', async (req, res) => {
  try {
    const { world_id, dna, cagr, cagr_st_dev, success_rate, results, fitness } = req.body;

    // Validation
    if (!world_id || !dna || cagr === undefined || fitness === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields: world_id, dna, cagr, fitness' 
      });
    }

    // Validate data types
    if (typeof cagr !== 'number' || typeof fitness !== 'number') {
      return res.status(400).json({ 
        error: 'cagr and fitness must be numbers' 
      });
    }

    // Insert into Supabase
    const { data, error } = await supabase
      .from('genomes')
      .insert([{
        world_id,
        dna,
        cagr,
        cagr_st_dev: cagr_st_dev || 0,
        success_rate: success_rate || 0,
        results: results || '[]',
        fitness
      }])
      .select();

    if (error) {
      console.error('Supabase insert error:', error);
      return res.status(500).json({ 
        error: 'Failed to save genome',
        details: error.message 
      });
    }

    console.log(`✓ Genome saved from ${world_id} with CAGR: ${cagr}`);
    res.status(201).json({ 
      success: true, 
      data: data[0] 
    });

  } catch (error) {
    console.error('Error in POST /api/genomes:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

/**
 * GET /api/genomes
 * Get genomes with optional filtering and pagination
 * 
 * Query parameters:
 * - limit: number of records (default: 50, max: 100)
 * - offset: pagination offset (default: 0)
 * - world_id: filter by world_id
 * - min_cagr: minimum CAGR value
 */
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = parseInt(req.query.offset) || 0;
    const world_id = req.query.world_id;
    const min_cagr = parseFloat(req.query.min_cagr);

    let query = supabase
      .from('genomes')
      .select('*', { count: 'exact' })
      .order('cagr', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply filters
    if (world_id) {
      query = query.eq('world_id', world_id);
    }

    if (!isNaN(min_cagr)) {
      query = query.gte('cagr', min_cagr);
    }

    const { data, error, count } = await query;

    if (error) {
      console.error('Supabase select error:', error);
      return res.status(500).json({ 
        error: 'Failed to fetch genomes',
        details: error.message 
      });
    }

    res.json({
      success: true,
      data,
      pagination: {
        total: count,
        limit,
        offset,
        hasMore: offset + limit < count
      }
    });

  } catch (error) {
    console.error('Error in GET /api/genomes:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

/**
 * GET /api/genomes/stats
 * Get statistics about genomes
 */
router.get('/stats', async (req, res) => {
  try {
    // Get total count
    const { count: totalCount } = await supabase
      .from('genomes')
      .select('*', { count: 'exact', head: true });

    // Get count by world_id
    const { data: worldCounts } = await supabase
      .from('genomes')
      .select('world_id')
      .order('world_id');

    // Count genomes per world
    const worldStats = {};
    if (worldCounts) {
      worldCounts.forEach(row => {
        worldStats[row.world_id] = (worldStats[row.world_id] || 0) + 1;
      });
    }

    // Get best genome
    const { data: bestGenome } = await supabase
      .from('genomes')
      .select('*')
      .order('cagr', { ascending: false })
      .limit(1);

    res.json({
      success: true,
      stats: {
        total_genomes: totalCount,
        worlds: worldStats,
        best_genome: bestGenome ? bestGenome[0] : null
      }
    });

  } catch (error) {
    console.error('Error in GET /api/genomes/stats:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

module.exports = router;
