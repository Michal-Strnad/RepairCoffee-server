const Ajv = require("ajv")
const ajv = new Ajv();
const db = require("../../db")
const writeLog = require("../../writeLog");
const repairRequestsDao = require("../../dao/repairRequestsDao");

const requestSchema = {
    type: "object",
    properties: {
        idRequest: {type: "string"},
        requestStatus: {type: "string"},
        repairStatusDescription: {type: "string"}
    },
    required: ["idRequest", "requestStatus", "repairStatusDescription"]

}
const validate = ajv.compile(requestSchema)

async function updateRequestAbl(req, res) {

    //kontrola, zda jsou data z frontendu ve spravnem formatu
    const valid = validate(req.body);
    if(!valid) {
        return res.status(400).json({error: "Invalid data", details: validate.errors});
    }

    const idUser = req.user.id;
    const nameUser = req.user.name;
    const idRequest = req.body.idRequest;
    const requestStatus = req.body.requestStatus;
    let idVolunteer = null
    let nameVolunteer = null;
    let closeDate = '-';
    let repairStatusDescription = '-';

    if(requestStatus !== "public") {
        idVolunteer = idUser
        nameVolunteer = nameUser
        repairStatusDescription = req.body.repairStatusDescription;
    }

    const [existingVolunteer] = await db.promise().execute(
        "SELECT id, name, role, email, picture, google_sub, user_password FROM users WHERE id = ?",
        [idUser]
    );
    const volunteer = existingVolunteer[0];
    //zjistit, zda je uzivatel volunteer nebo admin (admin je vys nez volunteer)
    if((volunteer.role !== 'volunteer') && (volunteer.role !== 'admin')) {
        return res.status(400).json({ message: "You must be volunteer to perform this command!" })
    }


    const [existingRequest] = await db.promise().execute(
        "SELECT id, idUser, idVolunteer, name, category, description, picture, email, phone, creationDate, requestStatus, closeDate FROM repair_requests WHERE id = ?",
        [idRequest]
    );
    //kontrola existence requestu
    if(existingRequest.length === 0) {
        return res.status(400).json({message: `Request with ID ${idRequest} not found`});
    }
    const request = existingRequest[0];

    //konstrola, zda je request public nebo mnou prevzaty
    if((request.requestStatus !== 'public') && (request.idVolunteer !== idUser)) {
        return res.status(400).json({message: `Request is not public, you cannot claim already claimed requests.`});
    }

    //kontrola, zda je zadan akceptovatelny status
    if(requestStatus !== 'public' && requestStatus !== 'planned' && requestStatus !== 'closed') {
        return res.status(400).json({message: "Invalid status. Can be just public, planned or closed"});
    }

    //pokud je pozadavek uzavreny, pridej closing datum
    if(requestStatus === 'closed') {
        closeDate = new Date().toLocaleString("cs-CZ", { timeZone: "Europe/Prague" });
    }


    const requestData = {
        idRequest: idRequest,
        idVolunteer: idVolunteer,
        nameVolunteer: nameVolunteer,
        requestStatus: requestStatus,
        closeDate: closeDate,
        repairStatusDescription: repairStatusDescription
    }

    const result = await repairRequestsDao.updateRequest(requestData);
    writeLog(`${req.user.id} ${req.user.name}: Request ${idRequest} was updated to ${requestStatus}`);
    res.json(result);

}

module.exports = updateRequestAbl;