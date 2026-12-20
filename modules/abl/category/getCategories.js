const categoryDao = require("../../dao/categoryDao");

async function getCategoriesAbl(req, res) {

    const result = await categoryDao.getCategories();
    res.json(result);
}

module.exports = getCategoriesAbl;