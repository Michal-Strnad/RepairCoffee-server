const db = require("../db");
const writeLog = require("../writeLog");

async function createRequest(requestData) {
    const requestStatus = "pending"; //default status
    const closeDate = "-"; //default closeDate - není uzavřený
    const [newRequest] = await db.promise().execute(
        "INSERT INTO repair_requests (idUser, idVolunteer, name, category, description, picture, email, phone, creationDate, requestStatus, closeDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [requestData.idUser, requestData.idVolunteer, requestData.name, requestData.category, requestData.description, requestData.picture, requestData.email, requestData.phone, requestData.creationDate, requestStatus, closeDate]
    );
    writeLog(`User ${requestData.idUser} created a repair request ${newRequest.insertId} ${requestData.name} for volunteer ${requestData.idVolunteer}`);
    return {status: 200, message: `Repair request ${requestData.name} has been created`};
}

module.exports = { createRequest };