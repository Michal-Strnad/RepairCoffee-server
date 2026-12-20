const db = require("../db");
const writeLog = require("../writeLog");

async function createRequest(requestData) {
    const requestStatus = "public"; //default status
    const closeDate = "-"; //default closeDate - není uzavřený
    const idVolunteer = null; //default volunteer - není přiřazený
    const [newRequest] = await db.promise().execute(
        "INSERT INTO repair_requests (idUser, userName, idVolunteer, name, category, description, picture, email, phone, creationDate, requestStatus, closeDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [requestData.idUser, requestData.userName, idVolunteer, requestData.name, requestData.category, requestData.description, requestData.picture, requestData.email, requestData.phone, requestData.creationDate, requestStatus, closeDate]
    );
    writeLog(`User ${requestData.idUser} ${requestData.userName} created a repair request ${newRequest.insertId} ${requestData.name} for volunteer ${requestData.idVolunteer}`);
    return {status: 200, message: `Repair request ${requestData.name} has been created`};
}

async function getRequests(requestData) {
    if(requestData.typeOfRequests === "myRequests") {
        const [requests] = await db.promise().execute(
            "SELECT * FROM repair_requests WHERE idUser = ?",
            [requestData.idUser]
        );
        if(requests.length === 0) {
            return {status: 200, message: "You have no repair requests"};
        }
        return requests;
    }
    if(requestData.typeOfRequests === "assignedToMe") {
        const [requests] = await db.promise().execute(
            "SELECT * FROM repair_requests WHERE idVolunteer = ?",
            [requestData.idUser]
        );
        if(requests.length === 0) {
            return {status: 200, message: "You have no assigned repair requests"};
        }
        for(let i = 0; i < requests.length; i++) {
            const [creator] = await db.promise().execute(
                "SELECT id, name, role, email, picture FROM users WHERE id = ?",
                [requests[i].idUser]
            );
            requests[i].creator = creator[0];
        }
        return requests;
    }
    if(requestData.typeOfRequests === "public") {
        const [requests] = await db.promise().execute(
            "SELECT * FROM repair_requests WHERE requestStatus = ?",
            ['public']
        );
        if(requests.length === 0) {
            return {status: 200, message: "No repair requests available."};
        }
        return requests;
    }
}

async function updateRequest(requestData) {
    await db.promise().execute(
        "UPDATE repair_requests SET idVolunteer = ?, requestStatus = ?, closeDate = ? WHERE id = ?",
        [requestData.idVolunteer, requestData.requestStatus, requestData.closeDate, requestData.idRequest]
    );
    //pokud menim na status public, musim vymazat i zaznam z kalendare
    if(requestData.requestStatus === "public") {
        await db.promise().execute(
            "DELETE FROM calendar WHERE idRequest = ?",
            [requestData.idRequest]
        )
    }
    writeLog(`Request ${requestData.idRequest} was updated to ${requestData.requestStatus} by user with ID ${requestData.idVolunteer}`);
    return {status: 200, message: "Request was updated"}
}

async function deleteRequest(requestData) {
    db.promise().execute(
        "DELETE FROM repair_requests WHERE id = ?",
        [requestData.idRequest]
    );
    writeLog(`User ${requestData.idUser} deleted the request ${requestData.idRequest}.`)
    return {status: 200, message: "Request was deleted"};
}

module.exports = {
    createRequest,
    getRequests,
    updateRequest,
    deleteRequest
 };