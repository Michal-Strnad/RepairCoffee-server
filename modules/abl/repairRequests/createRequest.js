const Ajv = require("ajv")
const ajv = new Ajv();
const db = require("../../db")
const writeLog = require("../../writeLog");
const repairRequestsDao = require("../../dao/repairRequestsDao");

const requestSchema = {
    type: "object",
    properties: {
        idUser: {type: "number"}, //od koho
        userName: {type: "string"}, //od koho
        name: {type: "string"}, //nazev pozadavku
        description: {type: "string"}, //popis pozdavku
        picture: {type: "string"}, //odkaz na obrazek > automaticky pridan po nahrani na strane frontendu
        creationDate: {type: "string"} //datum vytvoreni pozadavku
    },
    required: ["idUser", "name", "description", "picture", "creationDate"]

}
const validate = ajv.compile(requestSchema)

async function createRequestAbl(req, res) {

    const idUser = req.user.id;
    const userName = req.user.name;
    const name = req.body.name;
    const category = req.body.category;
    const description = req.body.description;
    const picture = req.body.picture;
    const email = req.body.email;
    const phone = req.body.phone;
    const creationDate = new Date().toLocaleString("cs-CZ", { timeZone: "Europe/Prague" });

    const requestData = {
        idUser: idUser,
        userName: userName,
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