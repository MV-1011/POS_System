const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../../middleware/auth');
const {
    getDailySales,
    getWeeklySales,
    getMonthlySales,
    getYearlySales,
    getDetailedReport,
    getTopItems
} = require('../../controllers/reportController');

router.get('/daily-sales', 
    auth, 
    authorize(['view_reports']), 
    getDailySales
);

router.get('/weekly-sales', 
    auth, 
    authorize(['view_reports']), 
    getWeeklySales
);

router.get('/monthly-sales', 
    auth, 
    authorize(['view_reports']), 
    getMonthlySales
);

router.get('/yearly-sales', 
    auth, 
    authorize(['view_reports']), 
    getYearlySales
);

router.get('/detailed-report', 
    auth, 
    authorize(['view_reports']), 
    getDetailedReport
);

router.get('/top-items', 
    auth, 
    authorize(['view_reports']), 
    getTopItems
);

module.exports = router;