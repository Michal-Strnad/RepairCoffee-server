const express = require("express");
const router = express.Router();

router.post("/createRequest", require('../../modules/abl/repairRequests/createRequest'));
router.post("/updateRequest", require('../../modules/abl/repairRequests/updateRequest'));
router.post("/deleteRequest", require('../../modules/abl/repairRequests/deleteRequest'));
router.post("/getRequests", require('../../modules/abl/repairRequests/getRequests'));

module.exports = router;