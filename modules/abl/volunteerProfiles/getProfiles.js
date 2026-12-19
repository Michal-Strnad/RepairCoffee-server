const volunteerProfilesDao = require("../../dao/volunteerProfilesDao");
const db = require("../../db");

async function getProfilesAbl(req, res) {
    
    const users = await volunteerProfilesDao.getProfiles();
    res.send(users);
}

module.exports = getProfilesAbl;