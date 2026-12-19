const volunteerProfilesDao = require("../../dao/volunteerProfilesDao");
const db = require("../../db");

async function getProfilesAbl(req, res) {

    const id = req.user.id;

    //kontrola, zda je uzivatel admin
    const [existingAdminUser] = await db.promise().execute(
        "SELECT id, name, role FROM users WHERE id = ?",
        [id]
    );
    const adminUser = existingAdminUser[0];

    if(adminUser.role != 'admin') {
        return res.status(500).json({ message: "You are not admin to perform this command" })
    }
    
    const users = await volunteerProfilesDao.getProfiles();
    res.send(users);
}

module.exports = getProfilesAbl;