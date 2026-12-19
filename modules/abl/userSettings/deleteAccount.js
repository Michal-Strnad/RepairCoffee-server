const db = require("../../db");
const userSettingsDao = require("../../dao/userSettingsDao");

function deleteAccountAbl(req, res) {
    try {
        const updateData = {};
        updateData.id = req.user.id;
        updateData.name = req.user.name;

        //zavolani funkce v userSettingsDao pro vymazani v databazi a vygenerovani response
        const result = userSettingsDao.deleteAccount(updateData);
        res.send(result);

    } catch (error) {
        console.error("Error deleting account", error);
        return res.status(500).json({error: error.message});
    }
}

module.exports = deleteAccountAbl;