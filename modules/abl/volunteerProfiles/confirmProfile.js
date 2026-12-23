const Ajv = require("ajv");
const ajv = new Ajv();
const db = require("../../db")
const writeLog = require("../../writeLog");
const volunteerProfilesDao = require("../../dao/volunteerProfilesDao")

const requestSchema = {
    type: "object",
    properties: {
        idUser: {type: "string"},
        decision: {type: "boolean"}
    },
    required: ["idUser", "decision"]
}

const validate = ajv.compile(requestSchema);

async function confirmProfileAbl(req, res) {

     //kontrola, zda jsou data z frontendu ve spravnem formatu
     const valid = validate(req.body);
     if(!valid) {
         return res.status(400).json({error: "Invalid data", details: validate.errors});
     }

    //kontrola, zda je uzivatel admin
    const [existingAdminUser] = await db.promise().execute(
        "SELECT id, name, role FROM users WHERE id = ?",
        [req.user.id]
    );
    const adminUser = existingAdminUser[0];

    if(adminUser.role != 'admin') {
        return res.status(500).json({ message: "You are not admin to perform this command" })
    }

    //kontrola, zda existuje volunteer profile
    const [existingVolunteer] = await db.promise().execute(
        "SELECT enabled FROM volunteer WHERE idVolunteer = ?",
        [req.body.idUser]
    )
    if(existingVolunteer.length === 0) {
        return res.status(400).json({message: "Nemate profil volunteera"});
    }
    //kontrola, zda je ve vypnutem stavu - enabled = false
    const volunteer = existingVolunteer[0];
    if(volunteer.enabled === true) {
        return res.status(400).json({message: "Ucet byl jiz drive schvalen"});
    }

    const requestData = {
        idUser: req.body.idUser, //zadajici uzivatel
        decision: req.body.decision //true or false
    }

    const result = await volunteerProfilesDao.confirmProfile(requestData);
    writeLog(`${req.user.id} ${req.user.name}: user's ${req.body.idUser} volunteer profile set to ${req.body.decision}.`)
    res.json(result);
}

module.exports = confirmProfileAbl;