const db = require("../db")

async function newRecord(message) {
    const timestamp = new Date(); // Aktuální čas
    await db.promise().execute(
        "INSERT INTO log (message, timestamp) VALUES (?, ?)",
        [message, timestamp]
    );
}

async function deleteLog(requestData) {
    await db.promise().execute(
        "DELETE FROM log WHERE timestamp BETWEEN ? AND ?",
        [requestData.startDate, requestData.endDate]
    );
    return {status: 200, message: `Records from ${requestData.startDate} to ${requestData.endDate} were deleted`};
}

async function getLog(requestData) {
    const [records] = await db.promise().execute(
        "SELECT * FROM log WHERE timestamp BETWEEN ? AND ?",
        [requestData.startDate, requestData.endDate]
    );
    return records;
}

module.exports = {
    newRecord,
    deleteLog,
    getLog
}