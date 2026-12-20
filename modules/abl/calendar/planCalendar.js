const Ajv = require("ajv")
const ajv = new Ajv();
const repairCalendarDao = require("../../dao/repairCalendarDao");

const requestSchema = {
    type: "object",
    properties: {
        idRequest: {type: "string"},
        startDate: {type: "string"},
        finishDate: {type: "string"}
    },
    required: ["idRequest", "startDate", "finishDate"]

}
const validate = ajv.compile(requestSchema)

async function planCalendarAbl(req, res) {

     //kontrola, zda jsou data z frontendu ve spravnem formatu
     const valid = validate(req.body);
     if(!valid) {
         return res.status(400).json({error: "Invalid data", details: validate.errors});
     }

    const idVolunteer = req.user.id;
    const idRequest = req.body.idRequest;
    const startDate = req.body.startDate;
    const finishDate = req.body.finishDate;

    
}

module.exports = planCalendarAbl;