const volunteerProfilesDao = require("../../dao/volunteerProfilesDao")
const db = require("../../db")
const writeLog = require("../../writeLog");

async function deleteProfileAbl(req, res) {

    //kontrola, zda vlastnim profil volunteera
    const [existingVolunteer] = await db.promise().execute(
        "SELECT id FROM volunteer WHERE idVolunteer = ?",
        [req.user.id]
    )
    if(existingVolunteer.length === 0) {
        return res.status(400).json({message: "Nemate profil volunteera"});
    }

    const requestData = {
        id: req.user.id
    }

    const response = await volunteerProfilesDao.deleteProfile(requestData);
    writeLog(`${req.user.id} ${req.user.name}: deleted a volunteer profile.`)
    res.json(response);
}

module.exports = deleteProfileAbl;