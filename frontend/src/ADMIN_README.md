Admin Profit Projection Dashboard Component:

File: src/components/AdminProfitDashboard.jsx

How to use:
- Import and mount this component in your admin route/page, for example:
  import AdminProfitDashboard from './components/AdminProfitDashboard';
  <AdminProfitDashboard />

Notes:
- The dashboard fetches data from backend endpoint GET /api/admin/projections
- Ensure backend is running and .env is configured with MONGODB_URI and projection env overrides if desired.
