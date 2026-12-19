const Ajv = require("ajv")
const ajv = new Ajv();
const userSettingsDao = require("../../dao/userSettingsDao");

const requestSchema = {
    type: "object",
    properties: {
        newName: {type: "string"}
    },
    required: ["newName"]
}

const validate = ajv.compile(requestSchema);

async function updateNameAbl(req, res) {
    try {

        //kontrola, zda jsou data z frontendu ve spravnem formatu
        const valid = validate(req.body);
        if(!valid) {
            return res.status(400).json({error: "Invalid data", details: validate.errors});
        }

        //Sestaveni updateData
        const updateData = {};
        updateData.id = req.user.id;
        updateData.name = req.user.name;
        updateData.newName = req.body.newName
    
        //zavolani funkce v userSettingsDao update jmena v databazi a vygenerovani response + noveho JWT tokenu
        const result = await userSettingsDao.updateName(updateData);
        res.send(result);
    
    } catch (error) {
        console.error("Error updating the name", error);
        return res.status(500).json({error: error.message});
    }
}

module.exports = updateNameAbl;