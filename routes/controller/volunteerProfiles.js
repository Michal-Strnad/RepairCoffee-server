const express = require("express");
const router = express.Router();

router.post("/createProfile", require('../../modules/abl/volunteerProfiles/createProfile'));
router.post("/deleteProfile", require('../../modules/abl/volunteerProfiles/deleteProfile'));
//router.post("/confirmProfile", require('../../modules/abl/volunteerProfiles/confirmProfile'));
router.post("/getProfiles", require('../../modules/abl/volunteerProfiles/getProfiles'));
//router.post("/updateProfile", require('../../modules/abl/volunteerProfiles/updateProfile'));

module.exports = router;