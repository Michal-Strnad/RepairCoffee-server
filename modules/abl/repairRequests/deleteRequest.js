const Ajv = require("ajv")
const ajv = new Ajv();
const db = require("../../db")
const writeLog = require("../../writeLog");
const repairRequestsDao = require("../../dao/repairRequestsDao");

const requestSchema = {
    type: "object",
    properties: {
        idRequest: {type: "string"}
    },
    required: ["idRequest"]

}
const validate = ajv.compile(requestSchema)

async function deleteRequestAbl(req, res) {

    //kontrola, zda jsou data z frontendu ve spravnem formatu
    const valid = validate(req.body);
    if(!valid) {
        return res.status(400).json({error: "Invalid data", details: validate.errors});
    }

    const idRequest = req.body.idRequest;
    const idUser = req.user.id;

    const [existingRequest] = await db.promise().execute(
        "SELECT id, idUser, idVolunteer, name, category, description, picture, email, phone, creationDate, requestStatus, closeDate FROM repair_requests WHERE id = ?",
        [idRequest]
    );
    if(existingRequest.length === 0) {
        writeLog(`User ${idUser}: Request with ID ${idRequest} not found`);
        return res.status(400).json({message: `Request with ID ${idRequest} not found`});
    }
    const request = existingRequest[0];



    const [existingUser] = await db.promise().execute(
        "SELECT id, name, role, email, picture, google_sub, user_password FROM users WHERE id = ?",
        [idUser]
    );
    const user = existingUser[0];



    //Zkontroluj, zda jsi vlastnik requestu nebo admin
    if((request.idUser !== idUser) && (user.role !== "admin")) {
        return res.status(400).json({ message: "You are not owner or admin" })
    }
    //Zkontroluj, pokud nejsi admin, zda je prispevek ve stavu "public" - nereseny volunteerem
    if((user.role !== "admin") && (request.requestStatus !== "public")) {
        return res.status(400).json({ message: "Your request has been claimed. You cannot delete claimed requests." })
    }

    const requestData = {
        idRequest: idRequest,
        idUser: idUser
    }
        
    const result = await repairRequestsDao.deleteRequest(requestData);
    writeLog(`${req.user.id} ${req.user.name}: deleted the request ${idRequest}.`)
    res.json(result);

}

module.exports = deleteRequestAbl;