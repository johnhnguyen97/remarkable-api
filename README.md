# reMarkable API

HTTP REST API for accessing reMarkable Cloud.

## Quick Start
npm install
npm run dev

Server: http://localhost:3200

## Endpoints
GET /health - Health check
GET /api/documents - List documents
GET /api/documents/:id/pdf - Download PDF
GET /api/folders - List folders
POST /api/folders - Create folder
