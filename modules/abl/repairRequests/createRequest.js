const Ajv = require("ajv")
const ajv = new Ajv();
const db = require("../../db")
const writeLog = require("../../writeLog");
const repairRequestsDao = require("../../dao/repairRequestsDao");

const requestSchema = {
    type: "object",
    properties: {
        name: {type: "string"}, //nazev pozadavku
        category: {type: "string"}, //kategorie pozadavku
        description: {type: "string"}, //popis pozdavku
        picture: {type: "string"}, //odkaz na obrazek > automaticky pridan po nahrani na strane frontendu
        email: {type: "string"},
        phone: {type: "string"}
    },
    required: ["name", "category", "description", "picture", "email", "phone"]

}
const validate = ajv.compile(requestSchema)

async function createRequestAbl(req, res) {

    //kontrola, zda jsou data z frontendu ve spravnem formatu
    const valid = validate(req.body);
    if(!valid) {
        return res.status(400).json({error: "Invalid data", details: validate.errors});
    }

    const idUser = req.user.id;
    const userName = req.user.name;
    const name = req.body.name;
    const category = req.body.category;
    const description = req.body.description;
    const picture = req.body.picture;
    const email = req.body.email;
    const phone = req.body.phone;
    const creationDate = new Date().toLocaleString("cs-CZ", { timeZone: "Europe/Prague" });

    //check if category exists
    const [existingCategory] = await db.promise().execute(
        "SELECT id, category, description FROM category WHERE category = ?",
        [category]
    )
    if(existingCategory.length === 0) {
        return res.status(400).json({message: "Category doesn't exist"});
    }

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

    const result = await repairRequestsDao.createRequest(requestData);
    writeLog(`${req.user.id} ${res.user.name}: created a repair request ${name}`);
    res.json(result);
    
}

module.exports = createRequestAbl;