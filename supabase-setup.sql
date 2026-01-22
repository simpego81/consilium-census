-- Consilium Census Database Setup Script for Supabase
-- Run this script in your Supabase SQL Editor to create the required table and indexes

-- Create the genomes table
CREATE TABLE IF NOT EXISTS genomes (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  world_id TEXT NOT NULL,
  dna TEXT NOT NULL,
  cagr DOUBLE PRECISION NOT NULL,
  cagr_st_dev DOUBLE PRECISION DEFAULT 0,
  success_rate DOUBLE PRECISION DEFAULT 0,
  results JSONB DEFAULT '[]'::jsonb,
  fitness DOUBLE PRECISION NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_genomes_cagr ON genomes(cagr DESC);
CREATE INDEX IF NOT EXISTS idx_genomes_world_id ON genomes(world_id);
CREATE INDEX IF NOT EXISTS idx_genomes_created_at ON genomes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_genomes_fitness ON genomes(fitness DESC);

-- Add comments to document the schema
COMMENT ON TABLE genomes IS 'Stores the best genomes from distributed Consilium simulation instances';
COMMENT ON COLUMN genomes.id IS 'Unique identifier for each genome record';
COMMENT ON COLUMN genomes.created_at IS 'Timestamp when the genome was saved to Census';
COMMENT ON COLUMN genomes.world_id IS 'Identifier of the Consilium instance that generated this genome';
COMMENT ON COLUMN genomes.dna IS 'JSON string representing the genome DNA (trading strategy)';
COMMENT ON COLUMN genomes.cagr IS 'Compound Annual Growth Rate (%) - primary performance metric';
COMMENT ON COLUMN genomes.cagr_st_dev IS 'Standard deviation of CAGR across multiple simulations';
COMMENT ON COLUMN genomes.success_rate IS 'Percentage of successful simulations (0-1)';
COMMENT ON COLUMN genomes.results IS 'JSONB array of detailed simulation results';
COMMENT ON COLUMN genomes.fitness IS 'Fitness score used by the genetic algorithm';

-- Enable Row Level Security (RLS) for better security
ALTER TABLE genomes ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow public read access (for the web interface)
CREATE POLICY "Allow public read access" ON genomes
  FOR SELECT
  USING (true);

-- Create a policy to allow insert with service role key only
-- (This is handled by the Census server using the service role key)
CREATE POLICY "Allow insert with service role" ON genomes
  FOR INSERT
  WITH CHECK (true);

-- Grant necessary permissions
GRANT SELECT ON genomes TO anon;
GRANT SELECT ON genomes TO authenticated;
GRANT ALL ON genomes TO service_role;

-- Create a view for quick stats (optional but useful)
CREATE OR REPLACE VIEW genomes_stats AS
SELECT 
  COUNT(*) as total_genomes,
  COUNT(DISTINCT world_id) as unique_worlds,
  MAX(cagr) as max_cagr,
  AVG(cagr) as avg_cagr,
  MAX(created_at) as last_update
FROM genomes;

-- Grant access to the view
GRANT SELECT ON genomes_stats TO anon;
GRANT SELECT ON genomes_stats TO authenticated;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Census database setup completed successfully!';
  RAISE NOTICE 'Table "genomes" created with indexes and RLS policies.';
  RAISE NOTICE 'View "genomes_stats" created for quick statistics.';
END $$;
