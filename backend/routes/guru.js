const express = require('express');
const router = express.Router();
const { loginGuru } = require('../controllers/gurucontroller/GuruController');
const guruDashboardController = require("../controllers/guruDashboardController");

// Endpoint login guru
router.post('/login', loginGuru);

// ✅ BENAR — panggil function di dalam objek
router.get("/dashboard/:guru", guruDashboardController.getGuruDashboard);

module.exports = router; 