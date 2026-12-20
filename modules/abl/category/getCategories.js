const categoryDao = require("../../dao/categoryDao");
const db = require("../../db");

async function getCategoriesAbl(req, res) {

    const result = await categoryDao.getCategories();
    res.json(result);
}

module.exports = getCategoriesAbl;