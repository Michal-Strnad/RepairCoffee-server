//user si vytvori profil volunteera, ktery pak ceka na schvaleni adminem

const Ajv = require("ajv");
const ajv = new Ajv();
const volunteerProfilesDao = require("../../dao/volunteerProfilesDao")
const db = require("../../db")
const writeLog = require("../../writeLog");

const requestSchema = {
    type: "object",
    properties: {
        category: {type: "string"},
        description: {type: "string"}
    },
    required: ["category", "description"]
}

const validate = ajv.compile(requestSchema);

async function updateProfileAbl(req, res) {

    //kontrola, zda jsou data z frontendu ve spravnem formatu
    const valid = validate(req.body);
    if(!valid) {
        return res.status(400).json({error: "Invalid data", details: validate.errors});
    }


    //kontrola, zda jiz jsem volunteer
    const [existingVolunteer] = await db.promise().execute(
        "SELECT role FROM users WHERE id = ?",
        [req.user.id]
    )
    if(existingVolunteer.length === 0) {
        return res.status(400).json({message: "Nejste volunteerem"});
    }

    const requestData = {
        id: req.user.id,
        category: req.body.category,
        description: req.body.description
    }

    const result = await volunteerProfilesDao.updateProfile(requestData);
    writeLog(`${req.user.id} ${req.user.name}: updated a volunteer profile.`)
    res.json(result);
}

module.exports = updateProfileAbl;
