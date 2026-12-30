const db = require("../../db");
const writeLog = require("../../writeLog");
const calendarDao = require("../../dao/calendarDao");

async function getCalendarAbl(req, res) {

    const[existingVolunteer] = await db.promise().execute(
            "SELECT * FROM volunteer WHERE idVolunteer = ?",
            [req.user.id]
        )
    if (existingVolunteer.length === 0) {
        return res.status(400).json({ message: "Volunteer not found" });
    }
    const idVolunteer = existingVolunteer[0].idVolunteer;

    const requestData = {
        idVolunteer: idVolunteer
    }

    const result = await calendarDao.getCalendarData(requestData);
    res.json(result);
    
}

module.exports = getCalendarAbl;