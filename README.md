# Consilium Census Server

Census server for collecting and displaying the best genomes from distributed Consilium simulation instances.

## Features

- **REST API** for receiving genome data from Consilium instances
- **Web Interface** for visualizing top 50 genomes by CAGR
- **Statistics Dashboard** showing total genomes, active worlds, and best performers
- **Supabase Integration** for PostgreSQL database with automatic API generation
- **High Availability** designed to run on multiple cloud providers simultaneously

## Architecture

The Census server acts as a central collection point for genetic algorithm results from multiple distributed Consilium instances. It provides:

1. **Data Collection**: REST API endpoint for Consilium instances to report their best genomes
2. **Data Storage**: PostgreSQL database via Supabase
3. **Data Visualization**: Web interface showing top performers across all instances

## Quick Start

### Prerequisites

- Node.js 18 or higher
- Supabase account and project
- Environment variables configured

### Installation

```bash
npm install
```

### Configuration

1. Copy `.env.template` to `.env`
2. Fill in your Supabase credentials:
   ```
   SUPABASE_URL=https://xxxxx.supabase.co
   SUPABASE_SERVICE_KEY=your-service-role-key
   ```

### Database Setup

1. Go to your Supabase project SQL Editor
2. Run the `supabase-setup.sql` script to create the `genomes` table

### Running Locally

```bash
npm start
```

The server will start on `http://localhost:3000`

### Running in Development Mode

```bash
npm run dev
```

This uses nodemon for auto-reloading on file changes.

## API Endpoints

### POST /api/genomes

Create a new genome record.

**Request Body:**
```json
{
  "world_id": "CONSILIUM_RENDER_EU_1",
  "dna": "{\"buy_rules\":[...]}",
  "cagr": 185.45,
  "cagr_st_dev": 15.5,
  "success_rate": 0.88,
  "results": "[180.1, 190.8, 185.5]",
  "fitness": 0.987
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 123,
    "created_at": "2026-01-21T10:30:00Z",
    ...
  }
}
```

### GET /api/genomes

Get genomes with optional filtering and pagination.

**Query Parameters:**
- `limit`: Number of records (default: 50, max: 100)
- `offset`: Pagination offset (default: 0)
- `world_id`: Filter by world_id
- `min_cagr`: Minimum CAGR value

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 1000,
    "limit": 50,
    "offset": 0,
    "hasMore": true
  }
}
```

### GET /api/genomes/stats

Get statistics about genomes.

**Response:**
```json
{
  "success": true,
  "stats": {
    "total_genomes": 1000,
    "worlds": {
      "CONSILIUM_RENDER_EU_1": 350,
      "CONSILIUM_RENDER_US_1": 400,
      "CONSILIUM_RENDER_ASIA_1": 250
    },
    "best_genome": {...}
  }
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-21T10:30:00Z",
  "service": "consilium-census-server"
}
```

## Deployment

### Zeabur

1. Connect your repository to Zeabur
2. Set environment variables in Zeabur dashboard
3. Deploy automatically on push

### Koyeb

1. Create new app from Git repository
2. Configure environment variables
3. Deploy

### Google Cloud Run

```bash
gcloud run deploy census-server \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "SUPABASE_URL=xxx,SUPABASE_SERVICE_KEY=xxx"
```

See `DEPLOYMENT_GUIDE.md` for detailed instructions.

## Database Schema

```sql
CREATE TABLE genomes (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  world_id TEXT NOT NULL,
  dna TEXT NOT NULL,
  cagr DOUBLE PRECISION NOT NULL,
  cagr_st_dev DOUBLE PRECISION DEFAULT 0,
  success_rate DOUBLE PRECISION DEFAULT 0,
  results JSONB DEFAULT '[]'::jsonb,
  fitness DOUBLE PRECISION NOT NULL
);
```

## Security

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configurable via `ALLOWED_ORIGINS` environment variable
- **Helmet**: Security headers enabled
- **Row Level Security**: Enabled on Supabase with appropriate policies

## Monitoring

- Check `/health` endpoint for service status
- Monitor logs for errors and performance
- Supabase dashboard for database metrics

## License

MIT
