const Ajv = require("ajv")
const ajv = new Ajv();
const db = require("../../db")
const writeLog = require("../../writeLog");
const repairRequestsDao = require("../../dao/repairRequestsDao");

const requestSchema = {
    type: "object",
    properties: {
        idUser: {type: "number"}, //od koho
        idVolunteer: {type: "number"}, //komu
        name: {type: "string"}, //nazev pozadavku
        description: {type: "string"}, //popis pozdavku
        picture: {type: "string"}, //odkaz na obrazek > automaticky pridan po nahrani na strane frontendu
        creationDate: {type: "string"} //datum vytvoreni pozadavku
    },
    required: ["idUser", "idVolunteer", "name", "description", "picture", "creationDate"]

}
const validate = ajv.compile(requestSchema)

async function createRequestAbl(req, res) {

    const idVolunteer = req.body.idVolunteer;
    const idUser = req.user.id;
    const name = req.body.name;
    const category = req.body.category;
    const description = req.body.description;
    const picture = req.body.picture;
    const email = req.body.email;
    const phone = req.body.phone;
    const creationDate = new Date().toLocaleString("cs-CZ", { timeZone: "Europe/Prague" });


    const [existingVolunteer] = await db.promise().execute(
        "SELECT id, name, role, email, picture, google_sub, user_password FROM users WHERE id = ?",
        [idVolunteer]
    );
    const [existingUser] =  await db.promise().execute(
        "SELECT id, name, role, email, picture, google_sub, user_password FROM users WHERE id = ?",
        [idUser]
    );

    const user = existingUser[0];

    //check if volunteer exists
    if (existingVolunteer.length === 0) {
        writeLog(`${user.name} creating request: Volunteer with ID ${idVolunteer} not found`);
        return res.status(400).json({ message: `Volunteer with ID ${idVolunteer} not found` });
    }
    const volunteer = existingVolunteer[0];

    //check if the volunteer is really volunteer
    if(volunteer.role !== "volunteer" && volunteer.role !== "admin") { //admin je vys nez volunteer, takze i admin
        writeLog(`${user.name} creating request: Volunteer ID ${idVolunteer} name ${volunteer.name} is not a volunteer`)
        return res.status(400).json({ message: `Volunteer ID ${idVolunteer} name ${volunteer.name} is not a volunteer`})
    }

    const requestData = {
        idUser: idUser,
        idVolunteer: idVolunteer,
        name: name,
        category: category,
        description: description,
        picture: picture,
        email: email,
        phone: phone,
        creationDate: creationDate
    }

    const valid = validate(requestData);
        if(!valid) {
            return res.status(400).json({error: "Invalid data", details: validate.errors});
        }

    const result = await repairRequestsDao.createRequest(requestData);
    res.json(result);
    
}

module.exports = createRequestAbl;