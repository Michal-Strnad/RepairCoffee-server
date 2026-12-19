const Ajv = require("ajv");
const ajv = new Ajv();
const repairRequestsDao = require("../../dao/repairRequestsDao");

const requestSchema = {
    type: "object",
    properties: {
        typeOfRequests: {type: "string"}, //myRequests, assignedToMe, public
    },
    required: ["typeOfRequests"]
}

const validate = ajv.compile(requestSchema);

async function getRequestsAbl(req, res) {

    //kontrola, zda jsou data z frontendu ve spravnem formatu
    const valid = validate(req.body);
    if(!valid) {
        return res.status(400).json({error: "Invalid data", details: validate.errors});
    }

    const requestData = {
        typeOfRequests: req.body.typeOfRequests, //myRequests, assignedToMe, public
        idUser: req.user.id
    }

    const response = await repairRequestsDao.getRequests(requestData);
    res.json(response);
}

module.exports = getRequestsAbl;