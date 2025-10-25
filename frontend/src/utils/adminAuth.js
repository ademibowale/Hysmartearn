// frontend/src/utils/adminAuth.js
// Simple in-memory admin token store for SPA lifecycle.
let adminToken = null;
export function setAdminToken(t){ adminToken = t; }
export function getAdminToken(){ return adminToken; }
export function clearAdminToken(){ adminToken = null; }
