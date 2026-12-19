const db = require("../db");
const writeLog = require("../writeLog");

//create profile
async function createProfile(requestData) {
    const idVolunteer = requestData.id;
    const enabled = false;
    const category = requestData.category;
    const description = requestData.description;

    await db.promise().execute(
        "INSERT INTO volunteer (idVolunteer, enabled, category, description) VALUES (?, ?, ?, ?)",
        [idVolunteer, enabled, category, description]
    )
    writeLog(`User ${idVolunteer} created a volunteer profile.`)
    return {status: 200, message: `Ucet volunteera byl vytvoren, ceka na schvaleni administratorem`}
}

async function deleteProfile(requestData) {
    const idUser = requestData.id;

    //delete volunteer profile
    db.promise().execute(
        "DELETE FROM volunteer WHERE idVolunteer = ?",
        [idUser]
    );
    //change requests to public
    await db.promise().execute(
        "UPDATE repair_requests SET requestStatus = ?, idVolunteer = ? WHERE requestStatus = ? AND idVolunteer = ?",
        ["public", null, "planned", idUser]
    )
    //set role to user
    await db.promise().execute(
        "UPDATE users SET role = ? WHERE id = ?",
        ["user", idUser]
    );

    writeLog(`User with ID ${idUser} deleted the volunteer profile.`)
    return {status: 200, message: "Volunteer profile was deleted, you're now user"};
}

async function confirmProfile(requestData) {
    const idUser = requestData.idUser;
    const decision = requestData.decision;

    if(decision) {
        //confirm profile
        await db.promise().execute(
            "UPDATE volunteer SET enabled = ? WHERE idVolunteer = ?",
            [true, idUser]
        )
        //set role to volunteer
        await db.promise().execute(
            "UPDATE users SET role = ? WHERE id = ?",
            ["volunteer", idUser]
        );
        writeLog(`User with ID ${idUser} has now confirmed volunteer profile.`)
        return {status: 200, message: "Volunteer profile was confirmed"};
    } else {
        db.promise().execute(
            "DELETE FROM volunteer WHERE idVolunteer = ?",
            [idUser]
        );
        writeLog(`User's ${idUser} volunteer profile was declined.`)
        return {status: 200, message: "Volunteer profile was declined"};
    }
}

//users list
async function getProfiles() {
    const [volunteers] = await db.promise().execute(
        `SELECT 
            v.id AS volunteerId,
            v.enabled,
            v.category,
            v.description,
            u.id AS userId,
            u.name,
            u.email,
            u.role,
            u.picture
        FROM volunteer v
        JOIN users u ON v.idVolunteer = u.id`
    );
    return volunteers;
}

async function updateProfile(requestData) {
    const idUser = requestData.id;
    const category = requestData.category;
    const description = requestData.description;

    await db.promise().execute(
        "UPDATE volunteer SET category = ?, description = ? WHERE idVolunteer = ?",
        [category, description, idUser]
    )
    return {status: 200, message: `Profil volunteera byl upraven`}
}

module.exports = {
    createProfile,
    deleteProfile,
    confirmProfile,
    getProfiles,
    updateProfile
}