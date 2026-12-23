//user si vytvori profil volunteera, ktery pak ceka na schvaleni adminem

const Ajv = require("ajv");
const ajv = new Ajv();
const db = require("../../db")
const writeLog = require("../../writeLog");
const volunteerProfilesDao = require("../../dao/volunteerProfilesDao")

const requestSchema = {
    type: "object",
    properties: {
        category: {type: "string"},
        description: {type: "string"}
    },
    required: ["category", "description"]
}

const validate = ajv.compile(requestSchema);

async function createProfileAbl(req, res) {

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
    if(existingVolunteer[0].role === "volunteer" || existingVolunteer[0].role === "admin") {
        return res.status(400).json({message: "Jiz jste volunteer"});
    }

    //kontrola, zda existuje kategorie, do ktere se chci zaradit
    const [existingCategory] = await db.promise().execute(
        "SELECT id, category, description FROM category WHERE category = ?",
        [req.body.category]
    )
    if(existingCategory.length === 0) {
        return res.status(400).json({message: "Category doesn't exist"});
    }

    const requestData = {
        id: req.user.id,
        category: req.body.category,
        description: req.body.description
    }

    const result = await volunteerProfilesDao.createProfile(requestData);
    writeLog(`${req.user.id} ${req.user.name}: created a volunteer profile.`)
    res.json(result);
}

module.exports = createProfileAbl;
