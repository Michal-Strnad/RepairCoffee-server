const db = require("../db");

async function planCalendar(requestData) {
    await db.promise().execute(
        "INSERT INTO calendar (idRequest, idVolunteer, startDate, finishDate) VALUES (?, ?, ?, ?)",
        [requestData.idRequest, requestData.idVolunteer, requestData.startDate, requestData.finishDate]
    );
    
    res.status(200).json({ message: "Event added successfully." });
}

async function removeFromCalendar(requestData) {
    await db.promise().execute(
        "DELETE FROM calendar WHERE idRequest = ?",
        [requestData.idRequest]
    );
    return {status: 200, message: "Request was deleted from the Calendar"};
}

async function getCalendarData(requestData) {
    const [calendarData] = await db.promise().execute(
        `SELECT
            c.idRequest,
            c.idVolunteer,
            c.startDate,
            c.finishDate,
            r.name,
            r.category
            FROM calendar AS c
            JOIN repair_requests AS r
            ON c.idRequest = r.id
            WHERE r.idVolunteer = ?`,
        [requestData.idVolunteer]
    );
    return calendarData;
}

module.exports = {
    planCalendar,
    removeFromCalendar,
    getCalendarData
}
