const Ajv = require("ajv");
const ajv = new Ajv();
const repairRequestsDao = require("../../dao/repairRequestsDao");

const requestSchema = {
    type: "object",
    properties: {
        typeOfRequests: {type: "string"}, //myRequests, assignedToMe
        idUser: {type: "number"}
    },
    required: ["typeOfRequests", "idUser"]
}

const validate = ajv.compile(requestSchema);

async function getRequestsAbl(req, res) {

    const requestData = {
        typeOfRequests: req.body.typeOfRequests, //myRequests, assignedToMe,
        idUser: req.user.id
    }

    const valid = validate(requestData);
        if(!valid) {
            return res.status(400).json({error: "Invalid data", details: validate.errors});
    }

    const response = await repairRequestsDao.getRequests(requestData);
    res.json(response);
}

module.exports = getRequestsAbl;