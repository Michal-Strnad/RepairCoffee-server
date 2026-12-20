const volunteerProfilesDao = require("../../dao/volunteerProfilesDao");

async function getProfilesAbl(req, res) {
    
    const users = await volunteerProfilesDao.getProfiles();
    res.send(users);
}

module.exports = getProfilesAbl;