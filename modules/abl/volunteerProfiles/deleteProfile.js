const volunteerProfilesDao = require("../../dao/volunteerProfilesDao")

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
    res.json(response);
}

module.exports = deleteProfileAbl;