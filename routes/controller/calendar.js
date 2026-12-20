const express = require("express");
const router = express.Router();

router.post("/planCalendar", require('../../modules/abl/calendar/planCalendar'));
router.post("/removeFromCalendar", require('../../modules/abl/calendar/removeFromCalendar'));
router.post("/getCalendarData", require('../../modules/abl/calendar/getCalendarData'));

module.exports = router;