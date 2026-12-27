const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const ajv = new Ajv();
addFormats(ajv)
const db = require("../../db");
const logDao = require("../../dao/logDao")

const requestSchema = {
    type: "object",
    properties: {
        startDate: {type: "string", format: "date-time"},
        endDate: {type: "string", format: "date-time"}
    },
    required: ["startDate", "endDate"]

}
const validate = ajv.compile(requestSchema)

async function deleteLogAbl(req, res) {
    const valid = validate(req.body);
    if(!valid) {
        return res.status(400).json({error: "Invalid data", details: validate.errors});
    }

    const[existingAdmin] = await db.promise().execute(
        "SELECT * FROM users WHERE id = ?",
        [req.user.id]
    )
    const admin = existingAdmin[0];
    if(admin.role !== "admin") {
        return res.status(400).json({message: "You are not admin to perform this command"})
    }

    const requestData = {
        startDate: req.body.startDate,
        endDate: req.body.endDate
    }

    const result = await logDao.deleteLog(requestData);
    res.json(result);

}

module.exports = deleteLogAbl;