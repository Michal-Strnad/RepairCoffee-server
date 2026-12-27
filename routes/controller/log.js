const express = require("express");
const router = express.Router();

router.post("/getLog", require('../../modules/abl/log/getLog'));
router.post("/deleteLog", require('../../modules/abl/log/deleteLog'));

module.exports = router;