const express = require("express");
const router = express.Router();

router.post("/createCategory", require('../../modules/abl/category/createCategory'));
router.post("/deleteCategory", require('../../modules/abl/category/deleteCategory'));
router.post("/getCategories", require('../../modules/abl/category/getCategories'));

module.exports = router;